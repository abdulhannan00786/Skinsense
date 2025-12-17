'use server';
/**
 * @fileOverview Recommends skincare products based on skin type and concerns.
 *
 * - recommendProductsForSkinType - A function that recommends skincare products.
 * - RecommendProductsInput - The input type for the recommendProductsForSkinType function.
 * - RecommendProductsOutput - The return type for the recommendProductsForSkinType function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const RecommendProductsInputSchema = z.object({
  skinType: z.string().describe('The user\'s skin type (e.g., oily, dry, combination).'),
  skinConcerns: z
    .array(z.string())
    .describe('A list of skin concerns (e.g., acne, dryness, aging, pigmentation).'),
});

export type RecommendProductsInput = z.infer<typeof RecommendProductsInputSchema>;

const RecommendProductsOutputSchema = z.object({
  productRecommendations: z
    .array(z.string())
    .describe('A list of skincare product recommendations tailored to the user\'s skin type and concerns.'),
});

export type RecommendProductsOutput = z.infer<typeof RecommendProductsOutputSchema>;

export async function recommendProductsForSkinType(input: RecommendProductsInput): Promise<RecommendProductsOutput> {
  return recommendProductsFlow(input);
}

const prompt = ai.definePrompt({
  name: 'recommendProductsPrompt',
  input: {schema: RecommendProductsInputSchema},
  output: {schema: RecommendProductsOutputSchema},
  prompt: `You are a skincare expert. Based on the user\'s skin type and concerns, recommend skincare products.

Skin Type: {{{skinType}}}
Skin Concerns: {{#each skinConcerns}}{{{this}}}{{#unless @last}}, {{/unless}}{{/each}}

Provide a list of product recommendations that address these concerns and are suitable for the specified skin type.`,
});

const recommendProductsFlow = ai.defineFlow(
  {
    name: 'recommendProductsFlow',
    inputSchema: RecommendProductsInputSchema,
    outputSchema: RecommendProductsOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
