'use server';
/**
 * @fileOverview Analyzes skin from a photo and generates a personalized routine.
 *
 * - analyzeSkinAndGenerateRoutine - A function that handles the analysis and routine generation process.
 */

import {ai} from '@/ai/genkit';
import {
    AnalyzeSkinAndGenerateRoutineInputSchema, 
    type AnalyzeSkinAndGenerateRoutineInput,
    AnalyzeSkinAndGenerateRoutineOutputSchema, 
    type AnalyzeSkinAndGenerateRoutineOutput
} from '@/ai/schemas/skin-analysis';


export async function analyzeSkinAndGenerateRoutine(input: AnalyzeSkinAndGenerateRoutineInput): Promise<AnalyzeSkinAndGenerateRoutineOutput> {
  return analyzeSkinAndGenerateRoutineFlow(input);
}

const analyzeAndGeneratePrompt = ai.definePrompt({
  name: 'analyzeAndGeneratePrompt',
  input: {schema: AnalyzeSkinAndGenerateRoutineInputSchema},
  output: {schema: AnalyzeSkinAndGenerateRoutineOutputSchema},
  model: 'googleai/gemini-pro-vision',
  prompt: `You are an AI dermatology expert. Analyze the uploaded facial image in detail and generate a personalized skincare routine.

Facial Photo: {{media url=photoDataUri}}

1. **Skin Analysis**: 
    - Identify the user's skin type (oily, dry, combination, sensitive, normal).
    - Detect the main concerns: acne presence, dark spots, pigmentation, redness, oiliness, dryness levels, pore visibility, fine lines, or wrinkles.
    - Determine the severity (low, medium, high) for acne, redness, and pigmentation.
    - Calculate an overall skin health score from 0-100 (where 100 is best).
    - Provide a detailed breakdown of various skin metrics (acne, redness, oiliness, dryness, pigmentation, wrinkles), each scored from 0 to 100.
    - Based on the analysis, list recommended ingredients and ingredients to avoid.

2.  **Beard Analysis**: Check if the user has a beard. Set 'hasBeard' to true or false.

3. **Routine Generation**: Based on the skin analysis, generate a complete skincare routine.
    - **Skincare Routine**: Generate a personalized morning and night skincare routine with specific steps.
    - **Skincare Products**: Suggest a wide variety of skincare products beneficial for their skin type and concerns. For each product, provide its name and a direct purchase URL.
    - **Beard Care (if applicable)**: If 'hasBeard' is true, provide a simple daily beard care routine and recommend a variety of relevant products like beard oil, balm, or wash. For each product, provide its name and a direct purchase URL. If no beard is present, leave 'beardRoutine' and 'beardProductRecommendations' empty.

Ensure the analysis, routines, and recommendations are realistic, safe, and dermatology-friendly. Output the results in the specified JSON format. Ensure all fields in the schema are populated correctly.`,
});


const analyzeSkinAndGenerateRoutineFlow = ai.defineFlow(
  {
    name: 'analyzeSkinAndGenerateRoutineFlow',
    inputSchema: AnalyzeSkinAndGenerateRoutineInputSchema,
    outputSchema: AnalyzeSkinAndGenerateRoutineOutputSchema,
  },
  async input => {
    const { output } = await analyzeAndGeneratePrompt(input);
    if (!output) {
      throw new Error('Failed to analyze skin and generate routine.');
    }
    return output;
  }
);
