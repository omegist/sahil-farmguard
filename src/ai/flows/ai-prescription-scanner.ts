'use server';

/**
 * @fileOverview This file defines a Genkit flow for scanning handwritten prescriptions using OCR and AI.
 *
 * - `scanPrescription` -  A function that handles the prescription scanning process.
 * - `ScanPrescriptionInput` - The input type for the scanPrescription function.
 * - `ScanPrescriptionOutput` - The return type for the scanPrescription function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const ScanPrescriptionInputSchema = z.object({
  prescriptionImage: z
    .string()
    .describe(
      "A photo of a handwritten prescription, as a data URI that must include a MIME type and use Base64 encoding. Expected format: 'data:<mimetype>;base64,<encoded_data>'."
    ),
});
export type ScanPrescriptionInput = z.infer<typeof ScanPrescriptionInputSchema>;

const ScanPrescriptionOutputSchema = z.object({
  drugName: z.string().describe('The name of the prescribed drug.'),
  dosage: z.string().describe('The dosage of the prescribed drug.'),
  vetInfo: z.string().describe('Information about the prescribing veterinarian.'),
});
export type ScanPrescriptionOutput = z.infer<typeof ScanPrescriptionOutputSchema>;

export async function scanPrescription(input: ScanPrescriptionInput): Promise<ScanPrescriptionOutput> {
  return scanPrescriptionFlow(input);
}

const prompt = ai.definePrompt({
  name: 'scanPrescriptionPrompt',
  input: {schema: ScanPrescriptionInputSchema},
  output: {schema: ScanPrescriptionOutputSchema},
  prompt: `You are an AI assistant that helps farmers extract information from handwritten prescriptions.

  Analyze the image of the prescription and extract the following information:
  - Drug Name
  - Dosage
  - Veterinarian Information

  Here is the prescription image: {{media url=prescriptionImage}}

  Provide the extracted information in a structured format.
  `,
});

const scanPrescriptionFlow = ai.defineFlow(
  {
    name: 'scanPrescriptionFlow',
    inputSchema: ScanPrescriptionInputSchema,
    outputSchema: ScanPrescriptionOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
