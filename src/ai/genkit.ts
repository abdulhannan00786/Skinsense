import {genkit} from 'genkit';
import {googleAI} from '@genkit-ai/google-genai';

export const ai = genkit({
  plugins: [googleAI({apiKey: "AIzaSyB5kC0aISWJiC2hKfjEMD_8B7C90w8CN9s"})],
  model: 'googleai/gemini-pro-vision',
});
