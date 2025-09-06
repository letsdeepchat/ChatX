'use server';
/**
 * @fileOverview A flow to get a human-readable address from geographic coordinates.
 *
 * - getAddressFromCoords - A function that returns a formatted address string.
 * - GetAddressFromCoordsInput - The input type for the getAddressFromCoords function.
 * - GetAddressFromCoordsOutput - The return type for the getAddressFromCoords function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const GetAddressFromCoordsInputSchema = z.object({
  latitude: z.number().describe('The latitude of the location.'),
  longitude: z.number().describe('The longitude of the location.'),
});
export type GetAddressFromCoordsInput = z.infer<typeof GetAddressFromCoordsInputSchema>;

const GetAddressFromCoordsOutputSchema = z.object({
    address: z.string().describe('The full, formatted street address for the given coordinates.'),
});
export type GetAddressFromCoordsOutput = z.infer<typeof GetAddressFromCoordsOutputSchema>;

export async function getAddressFromCoords(input: GetAddressFromCoordsInput): Promise<GetAddressFromCoordsOutput> {
  return getAddressFromCoordsFlow(input);
}

const getAddressFromCoordsPrompt = ai.definePrompt({
    name: 'getAddressFromCoordsPrompt',
    input: {schema: GetAddressFromCoordsInputSchema},
    output: {schema: GetAddressFromCoordsOutputSchema},
    prompt: `You are a helpful reverse geocoding assistant. Given the following latitude and longitude, provide the corresponding full street address.

Latitude: {{{latitude}}}
Longitude: {{{longitude}}}

Return only the formatted address.`,
});

const getAddressFromCoordsFlow = ai.defineFlow(
  {
    name: 'getAddressFromCoordsFlow',
    inputSchema: GetAddressFromCoordsInputSchema,
    outputSchema: GetAddressFromCoordsOutputSchema,
  },
  async (input) => {
    const {output} = await getAddressFromCoordsPrompt(input);
    return output!;
  }
);
