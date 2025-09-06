'use server';
/**
 * @fileOverview A flow to get trending hashtags.
 *
 * - getTrendingHashtags - A function that returns a list of trending hashtags.
 * - TrendingHashtag - The type for a single trending hashtag.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const TrendingHashtagSchema = z.object({
  tag: z.string().describe('The hashtag, including the # symbol.'),
  posts: z.string().describe('The number of posts in a human-readable format (e.g., "15.2K posts").'),
});
export type TrendingHashtag = z.infer<typeof TrendingHashtagSchema>;

const GetTrendingHashtagsOutputSchema = z.object({
  hashtags: z.array(TrendingHashtagSchema).length(10),
});
export type GetTrendingHashtagsOutput = z.infer<typeof GetTrendingHashtagsOutputSchema>;

export async function getTrendingHashtags(): Promise<GetTrendingHashtagsOutput> {
  return getTrendingHashtagsFlow();
}

const getTrendingHashtagsPrompt = ai.definePrompt({
  name: 'getTrendingHashtagsPrompt',
  output: {schema: GetTrendingHashtagsOutputSchema},
  prompt: `Generate a list of 10 currently trending, realistic-sounding tech-related hashtags, similar to what you would find on X/Twitter. Include a post count for each.`,
});

const getTrendingHashtagsFlow = ai.defineFlow(
  {
    name: 'getTrendingHashtagsFlow',
    outputSchema: GetTrendingHashtagsOutputSchema,
  },
  async () => {
    const {output} = await getTrendingHashtagsPrompt();
    return output!;
  }
);
