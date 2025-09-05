'use server';

/**
 * @fileOverview Extracts metadata from a URL to generate a link preview.
 *
 * - unfurlLink - A function that takes a URL and returns its metadata.
 * - UnfurlLinkInput - The input type for the unfurlLink function.
 * - UnfurlLinkOutput - The return type for the unfurlLink function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const UnfurlLinkInputSchema = z.object({
  url: z.string().url().describe('The URL to unfurl.'),
});
export type UnfurlLinkInput = z.infer<typeof UnfurlLinkInputSchema>;

const UnfurlLinkOutputSchema = z.object({
  title: z.string().describe('The title of the page.'),
  description: z.string().describe('A brief description of the page content.'),
  imageUrl: z.string().url().optional().describe('The URL of a preview image for the page.'),
});
export type UnfurlLinkOutput = z.infer<typeof UnfurlLinkOutputSchema>;

export async function unfurlLink(input: UnfurlLinkInput): Promise<UnfurlLinkOutput | null> {
  // First, try to get metadata using a HEAD request and then a GET request to parse OG tags.
  // This is faster and cheaper than using an LLM.
  try {
    const response = await fetch(input.url, {
        headers: {
            'User-Agent': 'Mozilla/5.0 (compatible; Googlebot/2.1; +http://www.google.com/bot.html)'
        }
    });

    if (!response.ok) {
      console.warn(`Failed to fetch URL for preview: ${input.url}, status: ${response.status}`);
      return null;
    }

    const html = await response.text();
    const titleMatch = html.match(/<title>([^<]*)<\/title>/);
    const descriptionMatch = html.match(/<meta\s+name="description"\s+content="([^"]*)"/);
    const ogTitleMatch = html.match(/<meta\s+property="og:title"\s+content="([^"]*)"/);
    const ogDescriptionMatch = html.match(/<meta\s+property="og:description"\s+content="([^"]*)"/);
    const ogImageMatch = html.match(/<meta\s+property="og:image"\s+content="([^"]*)"/);

    const title = ogTitleMatch?.[1] || titleMatch?.[1] || 'No title found';
    const description = ogDescriptionMatch?.[1] || descriptionMatch?.[1] || 'No description found.';
    const imageUrl = ogImageMatch?.[1];
    
    if (title !== 'No title found') {
        return {
            title,
            description,
            imageUrl
        };
    }
  } catch (error) {
    console.error(`Error fetching or parsing URL for preview: ${input.url}`, error);
  }

  // If manual parsing fails, fall back to the LLM-based flow.
  console.log(`Falling back to LLM for URL: ${input.url}`);
  return unfurlLinkFlow(input);
}

const unfurlPrompt = ai.definePrompt({
    name: 'unfurlPrompt',
    input: {schema: UnfurlLinkInputSchema},
    output: {schema: UnfurlLinkOutputSchema},
    prompt: `You are an expert at extracting metadata from web pages. Given the content of the URL below, extract the title, a concise description, and an image URL suitable for a link preview.

URL: {{{url}}}

Extract the information and provide it in the specified JSON format.
`,
});

const unfurlLinkFlow = ai.defineFlow(
  {
    name: 'unfurlLinkFlow',
    inputSchema: UnfurlLinkInputSchema,
    outputSchema: UnfurlLinkOutputSchema,
  },
  async (input) => {
    try {
        const { output } = await unfurlPrompt(input);
        return output!;
    } catch (e) {
        console.error("LLM-based unfurl failed", e);
        return null;
    }
  }
);
