'use server';
/**
 * @fileOverview Analyzes skin and beard from a photo and generates personalized routine recommendations.
 *
 * - analyzeSkinAndGenerateRoutine - A function that handles the analysis and routine generation process.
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
});
export type AnalyzeSkinAndGenerateRoutineInput = z.infer<typeof AnalyzeSkinAndGenerateRoutineInputSchema>;

const ProductRecommendationSchema = z.object({
  name: z.string().describe('The name of the recommended product.'),
  url: z.string().describe('A URL where the user can purchase the product.'),
});

const AnalyzeSkinAndGenerateRoutineOutputSchema = z.object({
  skinType: z.string().describe('The identified skin type of the user.'),
  skinConcerns: z.array(z.string()).describe('The identified skin concerns of the user, such as acne, dryness, oiliness, pigmentation, and aging.'),
  morningRoutine: z.array(z.string()).describe('A list of steps for the personalized morning skincare routine.'),
  nightRoutine: z.array(z.string()).describe('A list of steps for the personalized night skincare routine.'),
  productRecommendations: z.array(ProductRecommendationSchema).describe('A wide variety of recommended skincare products for the user based on their skin type and concerns, including a purchase URL for each.'),
  hasBeard: z.boolean().describe('Whether the user has a beard.'),
  beardRoutine: z.array(z.string()).optional().describe('A list of steps for a personalized beard care routine. Only provide if a beard is detected.'),
  beardProductRecommendations: z.array(ProductRecommendationSchema).optional().describe('A wide variety of recommended beard care products (e.g., beard oil, balm, wash), including a purchase URL for each. Only provide if a beard is detected.'),
});
export type AnalyzeSkinAndGenerateRoutineOutput = z.infer<typeof AnalyzeSkinAndGenerateRoutineOutputSchema>;

export async function analyzeSkinAndGenerateRoutine(input: AnalyzeSkinAndGenerateRoutineInput): Promise<AnalyzeSkinAndGenerateRoutineOutput> {
  return analyzeSkinAndGenerateRoutineFlow(input);
}

const prompt = ai.definePrompt({
  name: 'analyzeSkinAndGenerateRoutinePrompt',
  input: {schema: AnalyzeSkinAndGenerateRoutineInputSchema},
  output: {schema: AnalyzeSkinAndGenerateRoutineOutputSchema},
  prompt: `You are an AI skincare and grooming expert. Analyze the user's skin type and concerns based on the provided facial photo. Also, determine if the user has a beard.

Facial Photo: {{media url=photoDataUri}}

1.  **Skin Analysis**: Determine the user's skin type and any skin concerns such as acne, dryness, oiliness, pigmentation, and aging.
2.  **Skincare Routine**: Generate a personalized morning and night skincare routine with specific steps.
3.  **Skincare Products**: Suggest a wide variety of skincare products beneficial for their skin type and concerns. For each product, provide its name and a URL where it can be purchased.
4.  **Beard Analysis**: Check if the user has a beard. Set 'hasBeard' to true or false.
5.  **Beard Care (if applicable)**: If a beard is detected, provide a simple daily beard care routine and recommend a variety of relevant products like beard oil, balm, or wash. For each product, provide its name and a URL where it can be purchased. If no beard is present, leave 'beardRoutine' and 'beardProductRecommendations' empty.

Output the results in the specified JSON format.`,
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
