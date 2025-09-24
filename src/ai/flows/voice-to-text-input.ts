'use server';
/**
 * @fileOverview This file defines a Genkit flow for converting voice input in Hindi or Marathi to text for drug usage logging.
 *
 * - voiceToTextInput - A function that takes audio data as input and returns structured text.
 * - VoiceToTextInputInput - The input type for the voiceToTextInput function.
 * - VoiceToTextInputOutput - The return type for the voiceToTextInput function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const VoiceToTextInputInputSchema = z.object({
  audioDataUri: z
    .string()
    .describe(
      "Audio data in a data URI format (e.g., 'data:audio/wav;base64,...') containing the farmer's spoken input in Hindi or Marathi."
    ),
});
export type VoiceToTextInputInput = z.infer<typeof VoiceToTextInputInputSchema>;

const VoiceToTextInputOutputSchema = z.object({
  structuredText: z
    .string()
    .describe(
      'The cleaned and structured text extracted from the audio input, ready to populate the drug log form.'
    ),
});
export type VoiceToTextInputOutput = z.infer<typeof VoiceToTextInputOutputSchema>;

export async function voiceToTextInput(input: VoiceToTextInputInput): Promise<VoiceToTextInputOutput> {
  return voiceToTextInputFlow(input);
}

const voiceToTextInputPrompt = ai.definePrompt({
  name: 'voiceToTextInputPrompt',
  input: {schema: VoiceToTextInputInputSchema},
  output: {schema: VoiceToTextInputOutputSchema},
  prompt: `You are an AI assistant that transcribes and structures spoken input from farmers in India, who will be speaking in either Hindi or Marathi.\n
  Your task is to convert the audio data into clean, structured text suitable for automatically filling a drug log form. Focus on accurately extracting key information such as drug name, dosage, date of usage, veterinarian's name, and the purpose of the drug usage.\n
  Audio Data: {{media url=audioDataUri}}\n
  Provide the output as a well-structured string, ready to be parsed and used to pre-fill form fields.\n  If the audio is not in Hindi or Marathi, translate it to English first before extracting the information.\n  If there is PII (Personally Identifiable Information such as names and addresses), redact them.\n  If a field cannot be determined, mark it as \"UNKNOWN\".
  Make sure the output is UTF-8.\n  Example:\n  Drug Name: [Drug Name]\n  Dosage: [Dosage]\n  Date of Usage: [Date]\n  Veterinarian's Name: [Veterinarian's Name]\n  Purpose: [Purpose]\n  `,
});

const voiceToTextInputFlow = ai.defineFlow(
  {
    name: 'voiceToTextInputFlow',
    inputSchema: VoiceToTextInputInputSchema,
    outputSchema: VoiceToTextInputOutputSchema,
  },
  async input => {
    const {output} = await voiceToTextInputPrompt(input);
    return output!;
  }
);
