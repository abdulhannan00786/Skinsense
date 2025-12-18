import {z} from 'genkit';

export const AnalyzeSkinAndGenerateRoutineInputSchema = z.object({
  photoDataUri: z
    .string()
    .describe(
      "A facial photo of the user, as a data URI that must include a MIME type and use Base64 encoding. Expected format: 'data:<mimetype>;base64,<encoded_data>'."
    ),
});
export type AnalyzeSkinAndGenerateRoutineInput = z.infer<typeof AnalyzeSkinAndGenerateRoutineInputSchema>;

const ProductRecommendationSchema = z.object({
  name: z.string().describe('The name of the recommended product.'),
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

export const SkinAnalysisSchema = z.object({
  skinType: z.string().describe('The identified skin type of the user (e.g., Oily, Dry, Combination, Normal, Sensitive).'),
  mainConcerns: z.array(z.string()).describe('A list of the primary skin concerns identified (e.g., Acne, Redness, Aging).'),
  severityLevels: SeverityLevelsSchema.describe('An object indicating the severity (low, medium, high) of key skin concerns.'),
  skinHealthScore: z.number().min(0).max(100).describe('An overall skin health score from 0 to 100, where 100 is perfectly healthy.'),
  recommendedIngredients: z.array(z.string()).describe('A list of ingredients that are beneficial for the user\'s skin.'),
  ingredientsToAvoid: z.array(z.string()).describe('A list of ingredients that the user should avoid.'),
  hasBeard: z.boolean().describe('Whether the user has a beard.'),
  skinMetrics: SkinMetricsSchema.describe('A detailed breakdown of various skin metrics, each scored from 0 to 100.'),
});

export const RoutineGenerationSchema = z.object({
  skincareRoutine: z.object({
    morning: z.array(z.string()).describe('A list of steps for the personalized morning skincare routine.'),
    night: z.array(z.string()).describe('A list of steps for the personalized night skincare routine.'),
  }).describe('Personalized skincare routine for morning and night.'),
  productRecommendations: z.array(ProductRecommendationSchema).describe('A wide variety of recommended skincare products for the user based on their skin type and concerns.'),
  beardRoutine: z.array(z.string()).optional().describe('A list of steps for a personalized beard care routine. Only provide if a beard is detected.'),
  beardProductRecommendations: z.array(ProductRecommendationSchema).optional().describe('A wide variety of recommended beard care products (e.g., beard oil, balm, wash). Only provide if a beard is detected.'),
});

export const AnalyzeSkinAndGenerateRoutineOutputSchema = SkinAnalysisSchema.merge(RoutineGenerationSchema);
export type AnalyzeSkinAndGenerateRoutineOutput = z.infer<typeof AnalyzeSkinAndGenerateRoutineOutputSchema>;
