'use server';

import { analyzeSkinAndGenerateRoutine, type AnalyzeSkinAndGenerateRoutineInput } from '@/ai/flows/analyze-skin-and-generate-routine';

export async function generateSkinCareRoutine(input: AnalyzeSkinAndGenerateRoutineInput) {
  try {
    const result = await analyzeSkinAndGenerateRoutine(input);
    return { success: true, data: result };
  } catch (e) {
    console.error(e);
    // It's better to return a generic error message to the user
    return { success: false, error: 'An unexpected error occurred while analyzing your skin. The AI model may have had an issue with the provided image. Please try again with a different photo.' };
  }
}
