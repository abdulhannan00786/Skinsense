'use server';

import { analyzeSkinAndGenerateRoutine } from '@/ai/flows/analyze-skin-and-generate-routine';
import type { AnalyzeSkinAndGenerateRoutineInput } from '@/ai/schemas/skin-analysis';

export async function generateSkinCareRoutine(input: AnalyzeSkinAndGenerateRoutineInput) {
  try {
    const result = await analyzeSkinAndGenerateRoutine(input);
    if (!result) {
        return { success: false, error: 'The AI model returned an empty response. Please try a different photo.' };
    }
    return { success: true, data: result };
  } catch (e: any) {
    console.error('Error in generateSkinCareRoutine:', e);
    return { success: false, error: 'An unexpected error occurred during the analysis. The AI model may have had an issue with the provided image. Please try again with a different photo.' };
  }
}
