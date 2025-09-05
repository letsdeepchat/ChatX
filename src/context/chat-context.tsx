
"use client";

import React, { createContext, useContext, useState, ReactNode, Dispatch, SetStateAction } from "react";
import type { Chat } from "@/lib/types";
import { chats as initialChatsData } from "@/lib/data";
import { useLocalStorage } from "@/hooks/use-local-storage";

interface ChatContextType {
  chats: Chat[];
  setChats: Dispatch<SetStateAction<Chat[]>>;
  selectedChat: Chat | null;
  setSelectedChat: Dispatch<SetStateAction<Chat | null>>;
  addChat: (chat: Chat) => void;
}

const ChatContext = createContext<ChatContextType | undefined>(undefined);

export const ChatProvider = ({ children }: { children: ReactNode }) => {
  const [chats, setChats] = useLocalStorage<Chat[]>("chats", initialChatsData);
  const [selectedChat, setSelectedChat] = useLocalStorage<Chat | null>("selectedChat", chats.find(c => c.id === 'ai-chat') || chats[0] || null);

  const addChat = (chat: Chat) => {
    setChats(prevChats => [chat, ...prevChats]);
  };
  
  return (
    <ChatContext.Provider value={{ chats, setChats, selectedChat, setSelectedChat, addChat }}>
      {children}
    </ChatContext.Provider>
  );
};

export const useChat = () => {
  const context = useContext(ChatContext);
  if (!context) {
    throw new Error("useChat must be used within a ChatProvider");
  }
  return context;
};
