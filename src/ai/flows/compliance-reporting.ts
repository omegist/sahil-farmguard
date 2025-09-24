'use server';

/**
 * @fileOverview Generates PDF reports summarizing antimicrobial usage and maximum residue limit compliance,
 * including AI-written summaries of usage levels and potential issues.
 *
 * - generateComplianceReport - A function that generates the compliance report.
 * - ComplianceReportInput - The input type for the generateComplianceReport function.
 * - ComplianceReportOutput - The return type for the generateComplianceReport function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';
import { jsPDF } from 'jspdf';
import "jspdf-autotable";
import { amuLogsData } from '@/lib/data';
import { format, parseISO } from 'date-fns';

const ComplianceReportInputSchema = z.object({
  farmId: z.string().describe('The ID of the farm to generate the report for.'),
  dateRangeStart: z.string().describe('The start date for the report (YYYY-MM-DD).'),
  dateRangeEnd: z.string().describe('The end date for the report (YYYY-MM-DD).'),
});
export type ComplianceReportInput = z.infer<typeof ComplianceReportInputSchema>;

const ComplianceReportOutputSchema = z.object({
  report: z.string().describe('The generated PDF report as a base64 encoded string.'),
  summary: z.string().describe('A summary of the compliance report, including any potential issues.'),
});
export type ComplianceReportOutput = z.infer<typeof ComplianceReportOutputSchema>;

export async function generateComplianceReport(input: ComplianceReportInput): Promise<ComplianceReportOutput> {
  return complianceReportFlow(input);
}

const complianceReportPrompt = ai.definePrompt({
  name: 'complianceReportPrompt',
  input: {schema: ComplianceReportInputSchema},
  output: {schema: z.object({ summary: ComplianceReportOutputSchema.shape.summary })},
  prompt: `You are an AI assistant specialized in generating compliance reports for farms, specifically focusing on antimicrobial usage (AMU) and maximum residue limits (MRL).  Given the farm ID, start date, and end date, your task is to create an AI-written summary of the report, highlighting key AMU/MRL compliance findings and any potential issues detected.

Farm ID: {{{farmId}}}
Date Range Start: {{{dateRangeStart}}}
Date Range End: {{{dateRangeEnd}}}

Summary should mention overall compliance, any anomalies, and suggestions for improvements.
`,
});

const complianceReportFlow = ai.defineFlow(
  {
    name: 'complianceReportFlow',
    inputSchema: ComplianceReportInputSchema,
    outputSchema: ComplianceReportOutputSchema,
  },
  async input => {
    
    const {output} = await complianceReportPrompt(input);
    
    // PDF Generation
    const doc = new jsPDF();
    let currentY = 22;

    doc.setFontSize(18);
    doc.text('Compliance Report', 14, currentY);
    currentY += 8;
    doc.setFontSize(11);
    doc.text(`Farm ID: ${input.farmId}`, 14, currentY);
    currentY += 6;
    doc.text(`Date Range: ${input.dateRangeStart} to ${input.dateRangeEnd}`, 14, currentY);
    currentY += 14;

    doc.setFontSize(14);
    doc.text('AI Summary', 14, currentY);
    currentY += 6;
    doc.setFontSize(11);
    const splitSummary = doc.splitTextToSize(output!.summary, 180);
    doc.text(splitSummary, 14, currentY);
    currentY += (splitSummary.length * 5) + 10;
    
    doc.setFontSize(14);
    doc.text('AMU Log Data', 14, currentY);
    
    const reportLogs = amuLogsData.filter(log => {
        const logDate = new Date(log.date);
        return logDate >= new Date(input.dateRangeStart) && logDate <= new Date(input.dateRangeEnd);
    });

    (doc as any).autoTable({
        startY: currentY + 6,
        head: [['Date', 'Animal ID', 'Drug', 'Dosage (ml)', 'Vet', 'Purpose']],
        body: reportLogs.map(log => [
            format(parseISO(log.date), 'yyyy-MM-dd'),
            log.animalId,
            log.drugName,
            log.dosage,
            log.vetName,
            log.purpose
        ]),
        didDrawPage: (data: any) => {
          currentY = data.cursor.y;
        }
    });

    const pdfBase64 = doc.output('datauristring').split(',')[1];
    
    return {
      report: pdfBase64,
      summary: output!.summary,
    };
  }
);
