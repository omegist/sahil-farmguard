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
import autoTable from 'jspdf-autotable';
import { amuLogsData } from '@/lib/data';
import { format, parseISO } from 'date-fns';

const ComplianceReportInputSchema = z.object({
  farmId: z.string().describe('The ID of the farm to generate the report for.'),
  dateRangeStart: z.string().describe('The start date for the report (YYYY-MM-DD).'),
  dateRangeEnd: z.string().describe('The end date for the report (YYYY-MM-DD).'),
});
export type ComplianceReportInput = z.infer<typeof ComplianceReportInputSchema>;

const ComplianceReportOutputSchema = z.object({
  summary: z.string().describe('A summary of the compliance report, including any potential issues.'),
  pdfData: z
    .string()
    .describe(
      'A base64 encoded string of the generated PDF report.'
    ),
});
export type ComplianceReportOutput = z.infer<typeof ComplianceReportOutputSchema>;

export async function generateComplianceReport(input: ComplianceReportInput): Promise<ComplianceReportOutput> {
  return complianceReportFlow(input);
}

const complianceReportPrompt = ai.definePrompt({
  name: 'complianceReportPrompt',
  input: {schema: ComplianceReportInputSchema},
  output: {schema: z.object({
    summary: z.string().describe('A summary of the compliance report, including any potential issues.'),
  })},
  prompt: `You are an AI assistant specialized in generating compliance reports for farms, specifically focusing on antimicrobial usage (AMU) and maximum residue limits (MRL). Given the farm ID, start date, and end date, your task is to:
Create an AI-written summary of the report, highlighting key AMU/MRL compliance findings and any potential issues detected.

Farm ID: {{{farmId}}}
Date Range Start: {{{dateRangeStart}}}
Date Range End: {{{dateRangeEnd}}}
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

    const doc = new jsPDF();
    
    doc.setFontSize(18);
    doc.text('Compliance Report', 14, 22);
    doc.setFontSize(11);
    doc.text(`Farm ID: ${input.farmId}`, 14, 30);
    doc.text(`Date Range: ${input.dateRangeStart} to ${input.dateRangeEnd}`, 14, 36);

    doc.setFontSize(14);
    doc.text('AI Compliance Summary', 14, 50);
    const splitSummary = doc.splitTextToSize(output!.summary, 180);
    doc.setFontSize(11);
    doc.text(splitSummary, 14, 58);

    const summaryHeight = (splitSummary.length * 5) + 10;
    let finalY = 58 + summaryHeight;

    const filteredLogs = amuLogsData.filter(log => {
        const logDate = new Date(log.date);
        const startDate = new Date(input.dateRangeStart);
        const endDate = new Date(input.dateRangeEnd);
        return logDate >= startDate && logDate <= endDate;
    });

    if (filteredLogs.length > 0) {
        doc.setFontSize(14);
        doc.text('AMU Log Details', 14, finalY);
        finalY += 8;

        const tableColumn = ["Animal ID", "Drug", "Dosage (ml)", "Date", "Purpose"];
        const tableRows: (string | number)[][] = [];

        filteredLogs.forEach(log => {
            const logData = [
                log.animalId,
                log.drugName,
                log.dosage,
                format(parseISO(log.date), 'yyyy-MM-dd'),
                log.purpose
            ];
            tableRows.push(logData);
        });

        autoTable(doc, {
            head: [tableColumn],
            body: tableRows,
            startY: finalY,
        });
    }


    const pdfData = doc.output('datauristring');
    
    return {
      summary: output!.summary,
      pdfData: pdfData,
    };
  }
);
