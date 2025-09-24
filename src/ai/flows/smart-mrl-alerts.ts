'use server';

/**
 * @fileOverview Analyzes antimicrobial usage patterns and generates alerts for dosages exceeding safe limits or repeated antibiotic usage.
 *
 * - smartMRLAlerts - A function that analyzes AMU patterns and generates alerts.
 * - SmartMRLAlertsInput - The input type for the smartMRLAlerts function.
 * - SmartMRLAlertsOutput - The return type for the smartMRLAlerts function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const SmartMRLAlertsInputSchema = z.object({
  animalId: z.string().describe('The ID of the animal.'),
  drugName: z.string().describe('The name of the drug used.'),
  dosage: z.number().describe('The dosage of the drug administered.'),
  date: z.string().describe('The date the drug was administered.'),
  vetName: z.string().describe('The name of the veterinarian who prescribed the drug.'),
  purpose: z.string().describe('The purpose of the drug administration.'),
  breed: z.string().describe('The breed of the animal.'),
});
export type SmartMRLAlertsInput = z.infer<typeof SmartMRLAlertsInputSchema>;

const SmartMRLAlertsOutputSchema = z.object({
  alerts: z.array(
    z.string().describe('A list of alerts based on the AMU patterns.')
  ),
});
export type SmartMRLAlertsOutput = z.infer<typeof SmartMRLAlertsOutputSchema>;

export async function smartMRLAlerts(input: SmartMRLAlertsInput): Promise<SmartMRLAlertsOutput> {
  return smartMRLAlertsFlow(input);
}

const smartMRLAlertsPrompt = ai.definePrompt({
  name: 'smartMRLAlertsPrompt',
  input: {schema: SmartMRLAlertsInputSchema},
  output: {schema: SmartMRLAlertsOutputSchema},
  prompt: `You are an expert veterinarian specializing in monitoring antimicrobial usage in livestock.

  You will analyze the provided drug usage data for an animal and generate alerts if the dosage exceeds safe limits for the animal's breed or if there is repeated use of the same antibiotic.

  Animal ID: {{{animalId}}}
  Drug Name: {{{drugName}}}
  Dosage: {{{dosage}}}
  Date: {{{date}}}
  Veterinarian Name: {{{vetName}}}
  Purpose: {{{purpose}}}
  Breed: {{{breed}}}

  Consider the following factors when generating alerts:
  - Safe dosage limits for the given drug and breed.
  - Frequency of antibiotic usage.
  - Potential for antibiotic resistance with repeated use.

  Return a list of alerts, if any, based on your analysis. If there are no alerts, return an empty list.
  `,
});

const smartMRLAlertsFlow = ai.defineFlow(
  {
    name: 'smartMRLAlertsFlow',
    inputSchema: SmartMRLAlertsInputSchema,
    outputSchema: SmartMRLAlertsOutputSchema,
  },
  async input => {
    const {output} = await smartMRLAlertsPrompt(input);
    return output!;
  }
);
