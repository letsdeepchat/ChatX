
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
  updateGroupDetails: (chatId: string, newName: string, newAvatar: string) => void;
  deleteChat: (chatId: string) => void;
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

  const updateGroupDetails = (chatId: string, newName: string, newAvatar: string) => {
    setChats(prevChats => {
        const newChats = prevChats.map(c => {
            if (c.id === chatId && c.isGroup) {
                const updatedChat = { ...c, groupName: newName, groupAvatar: newAvatar };
                if (selectedChat?.id === chatId) {
                    setSelectedChat(updatedChat);
                }
                return updatedChat;
            }
            return c;
        });
        return newChats;
    });
  }

  const deleteChat = (chatId: string) => {
    setChats(prevChats => prevChats.filter(c => c.id !== chatId));
    if (selectedChat?.id === chatId) {
        setSelectedChat(chats[0] || null);
    }
  }


  return (
    <ChatContext.Provider value={{ chats, setChats, selectedChat, setSelectedChat, addMessageToChat, updateGroupDetails, deleteChat }}>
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
