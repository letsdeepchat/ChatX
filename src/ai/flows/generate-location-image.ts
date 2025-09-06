'use server';
/**
 * @fileOverview A flow to generate a map image from coordinates.
 *
 * - generateLocationImage - A function that returns a map image URL.
 * - GenerateLocationImageInput - The input type for the generateLocationImage function.
 * - GenerateLocationImageOutput - The return type for the generateLocationImage function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';
import {googleAI} from '@genkit-ai/googleai';

const GenerateLocationImageInputSchema = z.object({
  latitude: z.number().describe('The latitude of the location.'),
  longitude: z.number().describe('The longitude of the location.'),
});
export type GenerateLocationImageInput = z.infer<typeof GenerateLocationImageInputSchema>;

const GenerateLocationImageOutputSchema = z.object({
    imageUrl: z.string().describe('The data URI of the generated map image.'),
});
export type GenerateLocationImageOutput = z.infer<typeof GenerateLocationImageOutputSchema>;

export async function generateLocationImage(input: GenerateLocationImageInput): Promise<GenerateLocationImageOutput> {
  return generateLocationImageFlow(input);
}

const generateLocationImageFlow = ai.defineFlow(
  {
    name: 'generateLocationImageFlow',
    inputSchema: GenerateLocationImageInputSchema,
    outputSchema: GenerateLocationImageOutputSchema,
  },
  async ({ latitude, longitude }) => {
    const prompt = `A high-resolution satellite map image centered on latitude ${latitude} and longitude ${longitude}. The map should be detailed, showing streets, buildings, and natural features clearly. It should look like a modern digital map view.`;
    
    const { media } = await ai.generate({
        model: googleAI.model('imagen-4.0-fast-generate-001'),
        prompt,
    });
    
    if (!media.url) {
        throw new Error('Failed to generate image.');
    }
    
    return { imageUrl: media.url };
  }
);
