"use server";

import { summarizeChatHistory } from "@/ai/flows/summarize-chat-history";
import { z } from "zod";
import type { Message } from "@/lib/types";

const schema = z.object({
  chatHistory: z.string(),
});

export async function getSummaryAction(
  prevState: any,
  formData: FormData
) {
  const validatedFields = schema.safeParse({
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
