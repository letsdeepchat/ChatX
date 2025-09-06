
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

const chatWithAssistantFlow = ai.defineFlow(
  {
    name: 'chatWithAssistantFlow',
    inputSchema: ChatWithAssistantInputSchema,
    outputSchema: ChatWithAssistantOutputSchema,
  },
  async (input) => {
    const llmResponse = await ai.generate({
      model: 'googleai/gemini-2.5-flash',
      system: "You are a friendly and helpful assistant, like the one in WhatsApp. Be conversational, use emojis, and keep your answers concise.",
      prompt: input.history,
      tools: [getTrendingHashtags, getTopNews, explainHashtag, summarizeNewsArticle],
    });

    const choice = llmResponse.choices[0];
    
    // Check if the model wants to call a tool
    if (choice.finishReason === 'toolCode' && choice.message.toolRequest) {
      const toolRequest = choice.message.toolRequest;
      
      const toolResponses = await Promise.all(
        toolRequest.tools.map(async (tool) => {
          console.log('Executing tool:', tool.name, 'with input:', tool.input);
          const toolResponse = {
            toolRequest: toolRequest,
            toolResponse: { name: tool.name, output: '' as any },
          };

          try {
            switch (tool.name) {
              case 'getTrendingHashtags':
                toolResponse.toolResponse.output = await getTrendingHashtags();
                break;
              case 'getTopNews':
                toolResponse.toolResponse.output = await getTopNews();
                break;
              case 'explainHashtag':
                toolResponse.toolResponse.output = await explainHashtag(tool.input as ExplainHashtagInput);
                break;
              case 'summarizeNewsArticle':
                 toolResponse.toolResponse.output = await summarizeNewsArticle(tool.input as SummarizeNewsArticleInput);
                break;
              default:
                 toolResponse.toolResponse.output = { error: 'Unknown tool' };
            }
          } catch(e) {
             toolResponse.toolResponse.output = { error: `Tool ${tool.name} failed with error: ${(e as Error).message}` };
          }
          return toolResponse;
        })
      );
      
      const historyWithToolRequest = [
        ...input.history,
        choice.message,
      ];
      
      const historyWithToolResponse = [
        ...historyWithToolRequest,
        ...toolResponses.map(tr => ({
            role: 'tool' as const,
            content: tr.toolResponse
        }))
      ];
      
      // We got a tool response, so now we need to make another request to the LLM with the tool's response
      return chatWithAssistant({ history: historyWithToolResponse as any });
    } else {
      // The model provided a direct text response
      return { response: choice.message.content as string };
    }
  }
);
