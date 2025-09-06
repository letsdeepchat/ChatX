
"use client";

import React, { createContext, useContext, useState } from "react";
import type { Chat, Message } from "@/lib/types";
import { chats as initialChatsData } from "@/lib/data";

interface ChatContextType {
  chats: Chat[];
  setChats: React.Dispatch<React.SetStateAction<Chat[]>>;
  selectedChat: Chat | null;
  setSelectedChat: React.Dispatch<React.SetStateAction<Chat | null>>;
  addMessageToChat: (chatId: string, message: Message) => void;
}

const ChatContext = createContext<ChatContextType | undefined>(undefined);

export const ChatProvider = ({ children }: { children: React.ReactNode }) => {
  const [chats, setChats] = useState<Chat[]>(initialChatsData);
  const [selectedChat, setSelectedChat] = useState<Chat | null>(
    chats.find(c => c.id === 'ai-chat') || chats[0] || null
  );

  const addMessageToChat = (chatId: string, message: Message) => {
    setChats(prevChats => {
      const newChats = prevChats.map(c => {
        if (c.id === chatId) {
          // Do not add empty tool responses to chat
          if (message.sender.id === 'ai' && !message.text) return c;

          const newMessages = [...c.messages, message];
          const updatedChat = { ...c, messages: newMessages };
          
          if (selectedChat?.id === chatId) {
            setSelectedChat(updatedChat);
          }
          return updatedChat;
        }
        return c;
      });

      // Move the updated chat to the top of the list
      const updatedChatIndex = newChats.findIndex(c => c.id === chatId);
      if (updatedChatIndex > 0) { // No need to move if it's already at the top or not found
        const [updatedChat] = newChats.splice(updatedChatIndex, 1);
        newChats.unshift(updatedChat);
      }
      
      return newChats;
    });
  }

  return (
    <ChatContext.Provider value={{ chats, setChats, selectedChat, setSelectedChat, addMessageToChat }}>
      {children}
    </ChatContext.Provider>
  );
};

export const useChat = () => {
  const context = useContext(ChatContext);
  if (context === undefined) {
    throw new Error("useChat must be used within a ChatProvider");
  }
  return context;
};
