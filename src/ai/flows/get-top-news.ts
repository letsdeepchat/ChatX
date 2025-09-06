'use server';
/**
 * @fileOverview A flow to get top news headlines.
 *
 * - getTopNews - A function that returns a list of news headlines.
 * - NewsArticle - The type for a single news article.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const NewsArticleSchema = z.object({
  id: z.number().describe('A unique ID for the article.'),
  title: z.string().describe('The headline of the news article.'),
  source: z.string().describe('The source of the news (e.g., "TechChronicle").'),
  time: z.string().describe('A human-readable time since publication (e.g., "2h ago").'),
});
export type NewsArticle = z.infer<typeof NewsArticleSchema>;

const GetTopNewsOutputSchema = z.object({
  articles: z.array(NewsArticleSchema).length(10),
});
export type GetTopNewsOutput = z.infer<typeof GetTopNewsOutputSchema>;

export async function getTopNews(): Promise<GetTopNewsOutput> {
  return getTopNewsFlow();
}

const getTopNewsPrompt = ai.definePrompt({
  name: 'getTopNewsPrompt',
  output: {schema: GetTopNewsOutputSchema},
  prompt: `Generate a list of 10 currently trending, realistic-sounding tech news headlines. For each, provide a plausible source and a relative timestamp (e.g., "2h ago").`,
});

const getTopNewsFlow = ai.defineFlow(
  {
    name: 'getTopNewsFlow',
    outputSchema: GetTopNewsOutputSchema,
  },
  async () => {
    const {output} = await getTopNewsPrompt();
    return output!;
  }
);
