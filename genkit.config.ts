
import { gemini } from 'genkitx-gemini';
import { configureGenkit } from '@genkit-ai/core';
import { defineFlow, startFlows } from '@genkit-ai/flow';
import { z } from 'zod';
import { skinAnalysisSchema } from '@/ai/schemas/skin-analysis';
import { analyzeSkinAndGenerateRoutine } from '@/ai/flows/analyze-skin-and-generate-routine';

export default configureGenkit({
  plugins: [
    gemini({
      apiKey: process.env.GEMINI_API_KEY,
    }),
  ],
  logLevel: 'debug',
  enableTracingAndMetrics: true,
});
