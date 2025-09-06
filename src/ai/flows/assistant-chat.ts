'use server';

/**
 * @fileOverview A conversational AI assistant flow that can use tools.
 *
 * - chatWithAssistant - A function that takes a chat history and returns a response.
 * - ChatWithAssistantInput - The input type for the chatWithAssistant function.
 * - ChatWithAssistantOutput - The return type for the chatWithAssistant function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';
import {
  explainHashtag as explainHashtagFlow,
  ExplainHashtagInput,
  ExplainHashtagOutput,
} from './explain-hashtag';
import {
  getTopNews as getTopNewsFlow,
  GetTopNewsOutput,
} from './get-top-news';
import {
  getTrendingHashtags as getTrendingHashtagsFlow,
  GetTrendingHashtagsOutput,
} from './get-trending-hashtags';
import {
    summarizeNewsArticle as summarizeNewsArticleFlow,
    SummarizeNewsArticleInput,
    SummarizeNewsArticleOutput
} from './summarize-news-article';


const ChatWithAssistantInputSchema = z.object({
  history: z.array(z.object({
    role: z.enum(['user', 'model', 'tool']),
    content: z.any(),
  })).describe('The conversation history.'),
});
export type ChatWithAssistantInput = z.infer<typeof ChatWithAssistantInputSchema>;

const ChatWithAssistantOutputSchema = z.object({
  response: z.string().describe('The AI assistant\'s response.'),
});
export type ChatWithAssistantOutput = z.infer<typeof ChatWithAssistantOutputSchema>;

export async function chatWithAssistant(input: ChatWithAssistantInput): Promise<ChatWithAssistantOutput> {
  return chatWithAssistantFlow(input);
}

const getTrendingHashtags = ai.defineTool(
    {
        name: 'getTrendingHashtags',
        description: 'Get the list of currently trending hashtags on social media.',
        outputSchema: z.custom<GetTrendingHashtagsOutput>(),
    },
    async () => {
        return getTrendingHashtagsFlow();
    }
);

const getTopNews = ai.defineTool(
    {
        name: 'getTopNews',
        description: 'Get the top 10 current news headlines.',
        outputSchema: z.custom<GetTopNewsOutput>(),
    },
    async () => {
        return getTopNewsFlow();
    }
);

const explainHashtag = ai.defineTool(
    {
        name: 'explainHashtag',
        description: 'Explain why a given hashtag is trending.',
        inputSchema: z.custom<ExplainHashtagInput>(),
        outputSchema: z.custom<ExplainHashtagOutput>(),
    },
    async (input) => {
        return explainHashtagFlow(input);
    }
);

const summarizeNewsArticle = ai.defineTool(
    {
        name: 'summarizeNewsArticle',
        description: 'Summarize a news article given its title and source.',
        inputSchema: z.custom<SummarizeNewsArticleInput>(),
        outputSchema: z.custom<SummarizeNewsArticleOutput>(),
    },
    async (input) => {
        return summarizeNewsArticleFlow(input);
    }
);


const assistantPrompt = ai.definePrompt({
  name: 'assistantPrompt',
  input: {schema: ChatWithAssistantInputSchema},
  output: {schema: ChatWithAssistantOutputSchema},
  tools: [getTrendingHashtags, getTopNews, explainHashtag, summarizeNewsArticle],
  prompt: `You are a helpful and friendly AI assistant for the ConnectSphere chat app.

You have access to a number of tools to help you answer user questions. Based on the conversation history, you can decide to use one of your tools to get information.

User messages may ask you about trending topics, news, or ask for explanations of hashtags. Use your tools to provide accurate and up-to-date information.

If you don't have a tool to answer a question, just say so.

{{#each history}}
{{#if (this.role == 'user')}}User: {{this.content}}{{/if}}
{{#if (this.role == 'model')}}You: {{this.content}}{{/if}}
{{#if (this.role == 'tool')}}
Tool: {{this.content.toolRequest.name}}
Result: {{jsonStringify this.content.toolResponse.output}}
{{/if}}
{{/each}}
You:`,
});

const chatWithAssistantFlow = ai.defineFlow(
  {
    name: 'chatWithAssistantFlow',
    inputSchema: ChatWithAssistantInputSchema,
    outputSchema: ChatWithAssistantOutputSchema,
  },
  async input => {
    const llmResponse = await ai.generate({
      model: 'googleai/gemini-2.5-flash',
      prompt: input.history,
      tools: [getTrendingHashtags, getTopNews, explainHashtag, summarizeNewsArticle],
    });

    const choice = llmResponse.choices[0];

    if (choice.finishReason === 'toolCode') {
        const toolRequest = choice.message.toolRequest!;
        const toolResponse = {
            toolRequest,
            toolResponse: await Promise.all(toolRequest.input.map(async (input, i) => {
                const tool = llmResponse.choices[0].message.toolRequest!.tools[i]
                if (tool.name === 'getTrendingHashtags') {
                    return { output: await getTrendingHashtags() };
                }
                if (tool.name === 'getTopNews') {
                    return { output: await getTopNews() };
                }
                if (tool.name === 'explainHashtag') {
                    return { output: await explainHashtag(input as ExplainHashtagInput) };
                }
                if (tool.name === 'summarizeNewsArticle') {
                    return { output: await summarizeNewsArticle(input as SummarizeNewsArticleInput) };
                }
                return { output: 'Unknown tool' };
            }))
        };
        // We got a tool response, so now we need to make another request to the LLM with the tool's response
        return chatWithAssistant({ history: [...input.history, { role: 'model', content: '' }, { role: 'tool', content: toolResponse as any }] });
    } else {
        return { response: choice.message.content as string };
    }
  }
);
