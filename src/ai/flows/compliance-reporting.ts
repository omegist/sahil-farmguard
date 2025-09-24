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
  output: {schema: ComplianceReportOutputSchema},
  prompt: `You are an AI assistant specialized in generating compliance reports for farms, specifically focusing on antimicrobial usage (AMU) and maximum residue limits (MRL).  Given the farm ID, start date, and end date, your task is to generate a comprehensive PDF report (represented as a base64 encoded string for now).  Also, create an AI-written summary of the report, highlighting key AMU/MRL compliance findings and any potential issues detected. The PDF report generation is not implemented yet, so return a placeholder base64 string. Focus on providing a detailed and insightful summary based on the provided data.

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
    // In a real implementation, here you would generate the PDF report.
    // For now, we return a placeholder.
    const placeholderPdf = 'PLACEHOLDER_BASE64_PDF_CONTENT';

    const {output} = await complianceReportPrompt(input);
    return {
      report: placeholderPdf,
      summary: output!.summary,
    };
  }
);
