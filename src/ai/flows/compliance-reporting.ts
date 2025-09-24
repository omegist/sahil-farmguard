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
  summary: z.string().describe('A summary of the compliance report, including any potential issues.'),
  flowchart: z
    .string()
    .describe(
      'A Mermaid syntax flowchart visualizing the compliance data. Start with "graph TD;"'
    ),
});
export type ComplianceReportOutput = z.infer<typeof ComplianceReportOutputSchema>;

export async function generateComplianceReport(input: ComplianceReportInput): Promise<ComplianceReportOutput> {
  return complianceReportFlow(input);
}

const complianceReportPrompt = ai.definePrompt({
  name: 'complianceReportPrompt',
  input: {schema: ComplianceReportInputSchema},
  output: {schema: ComplianceReportOutputSchema},
  prompt: `You are an AI assistant specialized in generating compliance reports for farms, specifically focusing on antimicrobial usage (AMU) and maximum residue limits (MRL). Given the farm ID, start date, and end date, your task is to:
1. Create an AI-written summary of the report, highlighting key AMU/MRL compliance findings and any potential issues detected.
2. Generate a flowchart using Mermaid syntax that visualizes the compliance data and findings. The chart should start with the Farm ID, branch into AMU and MRL checks, show key data points, and end with a compliance status.

Farm ID: {{{farmId}}}
Date Range Start: {{{dateRangeStart}}}
Date Range End: {{{dateRangeEnd}}}

Example Mermaid flowchart structure:
graph TD
    A[Farm: FARM-001] --> B{Compliance Check};
    B --> C[AMU Analysis];
    C --> D[Total Dosage: 40ml];
    C --> E[High-Risk Alerts: 2];
    B --> F[MRL Status];
    F --> G[No Violations];
    B --> H((Compliance: OK));

Start the Mermaid code with "graph TD;".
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
    
    return {
      summary: output!.summary,
      flowchart: output!.flowchart,
    };
  }
);
