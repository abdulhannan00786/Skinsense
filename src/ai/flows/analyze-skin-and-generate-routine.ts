'use server';
/**
 * @fileOverview Analyzes skin type and concerns based on uploaded photo and questionnaire data, and generates personalized skincare routine recommendations.
 *
 * - analyzeSkinAndGenerateRoutine - A function that handles the skin analysis and routine generation process.
 * - AnalyzeSkinAndGenerateRoutineInput - The input type for the analyzeSkinAndGenerateRoutine function.
 * - AnalyzeSkinAndGenerateRoutineOutput - The return type for the analyzeSkinAndGenerateRoutine function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const AnalyzeSkinAndGenerateRoutineInputSchema = z.object({
  photoDataUri: z
    .string()
    .describe(
      "A facial photo of the user, as a data URI that must include a MIME type and use Base64 encoding. Expected format: 'data:<mimetype>;base64,<encoded_data>'."
    ),
  questionnaireData: z.string().describe('The questionnaire data provided by the user.'),
});
export type AnalyzeSkinAndGenerateRoutineInput = z.infer<typeof AnalyzeSkinAndGenerateRoutineInputSchema>;

const AnalyzeSkinAndGenerateRoutineOutputSchema = z.object({
  skinType: z.string().describe('The identified skin type of the user.'),
  skinConcerns: z.array(z.string()).describe('The identified skin concerns of the user, such as acne, dryness, oiliness, pigmentation, and aging.'),
  morningRoutine: z.array(z.string()).describe('A list of steps for the personalized morning skincare routine.'),
  nightRoutine: z.array(z.string()).describe('A list of steps for the personalized night skincare routine.'),
  productRecommendations: z.array(z.string()).describe('Recommended skincare products for the user based on their skin type and concerns.'),
});
export type AnalyzeSkinAndGenerateRoutineOutput = z.infer<typeof AnalyzeSkinAndGenerateRoutineOutputSchema>;

export async function analyzeSkinAndGenerateRoutine(input: AnalyzeSkinAndGenerateRoutineInput): Promise<AnalyzeSkinAndGenerateRoutineOutput> {
  return analyzeSkinAndGenerateRoutineFlow(input);
}

const prompt = ai.definePrompt({
  name: 'analyzeSkinAndGenerateRoutinePrompt',
  input: {schema: AnalyzeSkinAndGenerateRoutineInputSchema},
  output: {schema: AnalyzeSkinAndGenerateRoutineOutputSchema},
  prompt: `You are an AI skincare expert. Analyze the user's skin type and concerns based on the provided facial photo and questionnaire data. Generate personalized morning and night skincare routines and suggest relevant product recommendations.

Facial Photo: {{media url=photoDataUri}}
Questionnaire Data: {{{questionnaireData}}}

Based on the photo and questionnaire, determine the user's skin type and any skin concerns such as acne, dryness, oiliness, pigmentation, and aging. Then, generate a personalized morning and night skincare routine with specific steps and suggest skincare products that would be beneficial for their skin type and concerns.

Output the skin type, skin concerns, morning routine, night routine, and product recommendations in the specified JSON format.`,
});

const analyzeSkinAndGenerateRoutineFlow = ai.defineFlow(
  {
    name: 'analyzeSkinAndGenerateRoutineFlow',
    inputSchema: AnalyzeSkinAndGenerateRoutineInputSchema,
    outputSchema: AnalyzeSkinAndGenerateRoutineOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
