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
  purchaseUrl: z.string().url().describe('A direct URL to purchase the product.'),
});

const SkinMetricsSchema = z.object({
    acne: z.number().min(0).max(100).describe('A score from 0 to 100 indicating the severity of acne.'),
    redness: z.number().min(0).max(100).describe('A score from 0 to 100 indicating the level of skin redness.'),
    oiliness: z.number().min(0).max(100).describe('A score from 0 to 100 indicating the level of oiliness.'),
    dryness: z.number().min(0).max(100).describe('A score from 0 to 100 indicating the level of dryness.'),
    pigmentation: z.number().min(0).max(100).describe('A score from 0 to 100 indicating the severity of pigmentation or dark spots.'),
    wrinkles: z.number().min(0).max(100).describe('A score from 0 to 100 indicating the severity of wrinkles and aging signs.'),
});

const SeverityLevelsSchema = z.object({
    acne: z.enum(['low', 'medium', 'high']).describe('The severity level of acne.'),
    redness: z.enum(['low', 'medium', 'high']).describe('The severity level of redness.'),
    pigmentation: z.enum(['low', 'medium', 'high']).describe('The severity level of pigmentation.'),
});

const AnalyzeSkinAndGenerateRoutineOutputSchema = z.object({
  skinType: z.string().describe('The identified skin type of the user (e.g., Oily, Dry, Combination, Normal, Sensitive).'),
  mainConcerns: z.array(z.string()).describe('A list of the primary skin concerns identified (e.g., Acne, Redness, Aging).'),
  severityLevels: SeverityLevelsSchema.describe('An object indicating the severity (low, medium, high) of key skin concerns.'),
  skinHealthScore: z.number().min(0).max(100).describe('An overall skin health score from 0 to 100, where 100 is perfectly healthy.'),
  recommendedIngredients: z.array(z.string()).describe('A list of ingredients that are beneficial for the user\'s skin.'),
  ingredientsToAvoid: z.array(z.string()).describe('A list of ingredients that the user should avoid.'),
  morningRoutine: z.array(z.string()).describe('A list of steps for the personalized morning skincare routine.'),
  nightRoutine: z.array(z.string()).describe('A list of steps for the personalized night skincare routine.'),
  productRecommendations: z.array(ProductRecommendationSchema).describe('A wide variety of recommended skincare products for the user based on their skin type and concerns.'),
  hasBeard: z.boolean().describe('Whether the user has a beard.'),
  beardRoutine: z.array(z.string()).optional().describe('A list of steps for a personalized beard care routine. Only provide if a beard is detected.'),
  beardProductRecommendations: z.array(ProductRecommendationSchema).optional().describe('A wide variety of recommended beard care products (e.g., beard oil, balm, wash). Only provide if a beard is detected.'),
  skinMetrics: SkinMetricsSchema.describe('A detailed breakdown of various skin metrics, each scored from 0 to 100.'),
});
export type AnalyzeSkinAndGenerateRoutineOutput = z.infer<typeof AnalyzeSkinAndGenerateRoutineOutputSchema>;

export async function analyzeSkinAndGenerateRoutine(input: AnalyzeSkinAndGenerateRoutineInput): Promise<AnalyzeSkinAndGenerateRoutineOutput> {
  return analyzeSkinAndGenerateRoutineFlow(input);
}

const prompt = ai.definePrompt({
  name: 'analyzeSkinAndGenerateRoutinePrompt',
  input: {schema: AnalyzeSkinAndGenerateRoutineInputSchema},
  output: {schema: AnalyzeSkinAndGenerateRoutineOutputSchema},
  prompt: `You are an AI dermatology expert. Analyze the uploaded facial image in detail.

Facial Photo: {{media url=photoDataUri}}

1. **Skin Analysis**: 
    - Identify the user's skin type (oily, dry, combination, sensitive, normal).
    - Detect the main concerns: acne presence, dark spots, pigmentation, redness, oiliness, dryness levels, pore visibility, fine lines, or wrinkles.
    - Determine the severity (low, medium, high) for acne, redness, and pigmentation.
    - Calculate an overall skin health score from 0-100 (where 100 is best).
    - Based on the analysis, list recommended ingredients and ingredients to avoid.

2.  **Skincare Routine**: Generate a personalized morning and night skincare routine with specific steps.

3.  **Skincare Products**: Suggest a wide variety of skincare products beneficial for their skin type and concerns. For each product, provide its name and a direct purchase URL.

4.  **Beard Analysis**: Check if the user has a beard. Set 'hasBeard' to true or false.

5.  **Beard Care (if applicable)**: If a beard is detected, provide a simple daily beard care routine and recommend a variety of relevant products like beard oil, balm, or wash. For each product, provide its name and a direct purchase URL. If no beard is present, leave 'beardRoutine' and 'beardProductRecommendations' empty.

Ensure the analysis is realistic, safe, and dermatology-friendly. Output the results in the specified JSON format. Ensure all fields in the schema are populated correctly.`,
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
