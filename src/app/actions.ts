"use server";

import { summarizeChatHistory } from "@/ai/flows/summarize-chat-history";
import { chatWithAssistant } from "@/ai/flows/assistant-chat";
import { textToSpeech } from "@/ai/flows/text-to-speech";
import { unfurlLink } from "@/ai/flows/unfurl-link";
import { getTrendingHashtags } from "@/ai/flows/get-trending-hashtags";
import { getTopNews } from "@/ai/flows/get-top-news";
import { summarizeNewsArticle } from "@/ai/flows/summarize-news-article";
import { explainHashtag } from "@/ai/flows/explain-hashtag";
import { generateLocationImage } from "@/ai/flows/generate-location-image";
import { z } from "zod";

const summarySchema = z.object({
  chatHistory: z.string(),
});

export async function getSummaryAction(
  prevState: any,
  formData: FormData
) {
  const validatedFields = summarySchema.safeParse({
    chatHistory: formData.get("chatHistory"),
  });

  if (!validatedFields.success) {
    return {
      message: "Invalid input.",
    };
  }

  try {
    const result = await summarizeChatHistory({
      chatHistory: validatedFields.data.chatHistory,
    });
    return { message: result.summary };
  } catch (error) {
    console.error(error);
    return { message: "Failed to generate summary. Please try again." };
  }
}

const assistantSchema = z.object({
  history: z.string(),
});

export async function getAssistantResponse(formData: FormData) {
  const validatedFields = assistantSchema.safeParse({
    history: formData.get("history"),
  });

  if (!validatedFields.success) {
    return {
      response: "Invalid input.",
    };
  }
  
  try {
    const history = JSON.parse(validatedFields.data.history);
    const result = await chatWithAssistant({ history });
    return { response: result.response };
  } catch (error) {
    console.error('Error in getAssistantResponse:', error);
    return { response: "Sorry, I couldn't generate a response. Please try again." };
  }
}

export async function getAudioAction(text: string) {
  try {
    const result = await textToSpeech(text);
    return { audio: result.audio, error: null };
  } catch (error: any) {
    console.error('Error in getAudioAction:', error);
    const errorMessage = error.message || "An unknown error occurred during audio generation.";
    return { audio: null, error: `Sorry, I couldn't generate audio: ${errorMessage}` };
  }
}

export async function getLinkPreviewAction(url: string) {
  try {
    const result = await unfurlLink({ url });
    return { preview: result, error: null };
  } catch (error: any) {
    console.error('Error in getLinkPreviewAction:', error);
    const errorMessage = error.message || "An unknown error occurred during link preview generation.";
    return { preview: null, error: `Sorry, I couldn't generate a link preview: ${errorMessage}` };
  }
}

export async function getTrendingHashtagsAction() {
  try {
    const result = await getTrendingHashtags();
    return { hashtags: result.hashtags, error: null };
  } catch (error: any) {
    console.error('Error in getTrendingHashtagsAction:', error);
    const errorMessage = error.message || "An unknown error occurred while fetching trending topics.";
    return { hashtags: [], error: `Sorry, I couldn't fetch trending topics: ${errorMessage}` };
  }
}

export async function getTopNewsAction() {
  try {
    const result = await getTopNews();
    return { articles: result.articles, error: null };
  } catch (error: any) {
    console.error('Error in getTopNewsAction:', error);
    const errorMessage = error.message || "An unknown error occurred while fetching news.";
    return { articles: [], error: `Sorry, I couldn't fetch news: ${errorMessage}` };
  }
}

export async function getNewsSummaryAction(title: string, source: string) {
    try {
        const result = await summarizeNewsArticle({ title, source });
        return { summary: result.summary, error: null };
    } catch (error: any) {
        console.error('Error in getNewsSummaryAction:', error);
        const errorMessage = error.message || "An unknown error occurred while summarizing the article.";
        return { summary: null, error: `Sorry, I couldn't generate a summary: ${errorMessage}` };
    }
}

export async function getHashtagExplanationAction(hashtag: string) {
    try {
        const result = await explainHashtag({ hashtag });
        return { explanation: result, error: null };
    } catch (error: any) {
        console.error('Error in getHashtagExplanationAction:', error);
        const errorMessage = error.message || "An unknown error occurred while explaining the hashtag.";
        return { explanation: null, error: `Sorry, I couldn't generate an explanation: ${errorMessage}` };
    }
}


export async function getLocationImageAction(latitude: number, longitude: number) {
    try {
        const result = await generateLocationImage({ latitude, longitude });
        return { imageUrl: result.imageUrl, error: null };
    } catch (error: any) {
        console.error('Error in getLocationImageAction:', error);
        const errorMessage = error.message || "An unknown error occurred while generating the map image.";
        return { imageUrl: null, error: `Sorry, I couldn't generate a map image: ${errorMessage}` };
    }
}
