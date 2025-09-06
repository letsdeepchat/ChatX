'use server';
/**
 * @fileOverview A flow to explain why a hashtag is trending.
 *
 * - explainHashtag - A function that returns an explanation for a hashtag.
 * - ExplainHashtagInput - The input type for the explainHashtag function.
 * - ExplainHashtagOutput - The return type for the explainHashtag function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const ExplainHashtagInputSchema = z.object({
  hashtag: z.string().describe('The hashtag to explain, including the # symbol.'),
});
export type ExplainHashtagInput = z.infer<typeof ExplainHashtagInputSchema>;

const ExplainHashtagOutputSchema = z.object({
  explanation: z.string().describe('A 50-word explanation of why the hashtag is trending, including mentions of top posts.'),
  topPosts: z.array(z.object({
    author: z.string().describe('The author of the post (e.g., @username).'),
    text: z.string().describe('The text of the post, under 20 words.'),
  })).length(3),
});
export type ExplainHashtagOutput = z.infer<typeof ExplainHashtagOutputSchema>;

export async function explainHashtag(input: ExplainHashtagInput): Promise<ExplainHashtagOutput> {
  return explainHashtagFlow(input);
}

const explainHashtagPrompt = ai.definePrompt({
  name: 'explainHashtagPrompt',
  input: {schema: ExplainHashtagInputSchema},
  output: {schema: ExplainHashtagOutputSchema},
  prompt: `You are a social media analyst. Explain why the hashtag {{{hashtag}}} is currently trending on X/Twitter.

Your explanation should be approximately 50 words.

Also, provide 3 realistic-sounding example posts from influential accounts that are contributing to the trend. Each post must be under 20 words.`,
});

const explainHashtagFlow = ai.defineFlow(
  {
    name: 'explainHashtagFlow',
    inputSchema: ExplainHashtagInputSchema,
    outputSchema: ExplainHashtagOutputSchema,
  },
  async input => {
    const {output} = await explainHashtagPrompt(input);
    return output!;
  }
);
