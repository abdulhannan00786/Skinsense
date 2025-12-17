'use server';
/**
 * @fileOverview Analyzes skin and beard from a photo and generates personalized routine recommendations.
 *
 * - analyzeSkinAndGenerateRoutine - A function that handles the analysis and routine generation process.
 */

import {ai} from '@/ai/genkit';
import {
    AnalyzeSkinAndGenerateRoutineInputSchema, 
    type AnalyzeSkinAndGenerateRoutineInput,
    SkinAnalysisSchema, 
    RoutineGenerationSchema, 
    AnalyzeSkinAndGenerateRoutineOutputSchema, 
    type AnalyzeSkinAndGenerateRoutineOutput
} from '@/ai/schemas/skin-analysis';


export async function analyzeSkinAndGenerateRoutine(input: AnalyzeSkinAndGenerateRoutineInput): Promise<AnalyzeSkinAndGenerateRoutineOutput> {
  return analyzeSkinAndGenerateRoutineFlow(input);
}

const analyzeSkinPrompt = ai.definePrompt({
  name: 'analyzeSkinPrompt',
  input: {schema: AnalyzeSkinAndGenerateRoutineInputSchema},
  output: {schema: SkinAnalysisSchema},
  prompt: `You are an AI dermatology expert. Analyze the uploaded facial image in detail.

Facial Photo: {{media url=photoDataUri}}

1. **Skin Analysis**: 
    - Identify the user's skin type (oily, dry, combination, sensitive, normal).
    - Detect the main concerns: acne presence, dark spots, pigmentation, redness, oiliness, dryness levels, pore visibility, fine lines, or wrinkles.
    - Determine the severity (low, medium, high) for acne, redness, and pigmentation.
    - Calculate an overall skin health score from 0-100 (where 100 is best).
    - Based on the analysis, list recommended ingredients and ingredients to avoid.

2.  **Beard Analysis**: Check if the user has a beard. Set 'hasBeard' to true or false.

Ensure the analysis is realistic, safe, and dermatology-friendly. Output the results in the specified JSON format. Ensure all fields in the schema are populated correctly.`,
});


const generateRoutinePrompt = ai.definePrompt({
  name: 'generateRoutinePrompt',
  input: {schema: SkinAnalysisSchema},
  output: {schema: RoutineGenerationSchema},
  prompt: `Based on the provided skin analysis, generate a complete skincare routine.

Skin Analysis:
- Skin Type: {{{skinType}}}
- Main Concerns: {{#each mainConcerns}}{{{this}}}{{#unless @last}}, {{/unless}}{{/each}}
- Severity Levels: Acne: {{{severityLevels.acne}}}, Redness: {{{severityLevels.redness}}}, Pigmentation: {{{severityLevels.pigmentation}}}
- Recommended Ingredients: {{#each recommendedIngredients}}{{{this}}}{{#unless @last}}, {{/unless}}{{/each}}
- Ingredients to Avoid: {{#each ingredientsToAvoid}}{{{this}}}{{#unless @last}}, {{/unless}}{{/each}}
- Has Beard: {{{hasBeard}}}

Tasks:
1. **Skincare Routine**: Generate a personalized morning and night skincare routine with specific steps.
2. **Skincare Products**: Suggest a wide variety of skincare products beneficial for their skin type and concerns. For each product, provide its name and a direct purchase URL.
3. **Beard Care (if applicable)**: If 'hasBeard' is true, provide a simple daily beard care routine and recommend a variety of relevant products like beard oil, balm, or wash. For each product, provide its name and a direct purchase URL. If no beard is present, leave 'beardRoutine' and 'beardProductRecommendations' empty.

Ensure the routines and recommendations are safe and dermatology-friendly. Output the results in the specified JSON format.`,
});

const analyzeSkinAndGenerateRoutineFlow = ai.defineFlow(
  {
    name: 'analyzeSkinAndGenerateRoutineFlow',
    inputSchema: AnalyzeSkinAndGenerateRoutineInputSchema,
    outputSchema: AnalyzeSkinAndGenerateRoutineOutputSchema,
  },
  async input => {
    // Step 1: Analyze the skin from the photo
    const { output: skinAnalysis } = await analyzeSkinPrompt(input);
    if (!skinAnalysis) {
      throw new Error('Failed to analyze skin.');
    }

    // Step 2: Generate routine based on the analysis
    const { output: routine } = await generateRoutinePrompt(skinAnalysis);
     if (!routine) {
      throw new Error('Failed to generate routine.');
    }
    
    // Step 3: Combine results
    return {
      ...skinAnalysis,
      ...routine,
    };
  }
);
