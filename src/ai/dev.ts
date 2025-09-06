import { config } from 'dotenv';
config();

import '@/ai/flows/summarize-chat-history.ts';
import '@/ai/flows/assistant-chat.ts';
import '@/ai/flows/text-to-speech.ts';
import '@/ai/flows/unfurl-link.ts';
import '@/ai/flows/get-trending-hashtags.ts';
