
export const runtime = "nodejs";

"use server";

import { analyzeSkinAndGenerateRoutine } from "@/ai/flows/analyze-skin-and-generate-routine";
import type { AnalyzeSkinAndGenerateRoutineOutput } from "@/ai/schemas/skin-analysis";

export async function getSkinAnalysis(formData: FormData): Promise<{ success: boolean; data?: AnalyzeSkinAndGenerateRoutineOutput; error?: string; }> {
    try {
        const imageFile = formData.get("image") as File | null;
        if (!imageFile) {
            throw new Error("No image provided.");
        }

        const imageBuffer = Buffer.from(await imageFile.arrayBuffer());
        const photoDataUri = `data:${imageFile.type};base64,${imageBuffer.toString("base64")}`;

        const result = await analyzeSkinAndGenerateRoutine({ photoDataUri });

        return { success: true, data: result };

    } catch (error: any) {
        console.error("Error generating skincare routine:", error);
        return { success: false, error: error.message || "An unexpected error occurred." };
    }
}
