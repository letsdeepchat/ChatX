
"use client";

import React, { createContext, useContext, useEffect, useState } from "react";
import { useChat } from "./chat-context";
import { useToast } from "@/hooks/use-toast";
import type { Message } from "@/lib/types";

interface ReminderContextType {
    reminders: Message[];
}

const ReminderContext = createContext<ReminderContextType | undefined>(undefined);

export const ReminderProvider = ({ children }: { children: React.ReactNode }) => {
    const { chats, setChats } = useChat();
    const { toast } = useToast();

    useEffect(() => {
        if (typeof window !== 'undefined' && Notification.permission === 'default') {
            Notification.requestPermission();
        }
    }, []);

    useEffect(() => {
        const interval = setInterval(() => {
            const now = new Date();
            let remindersUpdated = false;

            const updatedChats = chats.map(chat => {
                let chatWasUpdated = false;
                const updatedMessages = chat.messages.map(message => {
                    if (message.reminder) {
                        const reminderDate = new Date(message.reminder);
                        if (reminderDate <= now) {
                            const notificationText = `Reminder for your message: "${message.text.substring(0, 30)}..."`;
                            toast({
                                title: "🔔 Reminder!",
                                description: notificationText,
                            });
                            if (Notification.permission === 'granted') {
                                new Notification("🔔 Reminder!", {
                                    body: notificationText,
                                    icon: '/logo.svg' 
                                });
                            }
                            remindersUpdated = true;
                            chatWasUpdated = true;
                            return { ...message, reminder: undefined };
                        }
                    }
                    return message;
                });
                
                if (chatWasUpdated) {
                   return { ...chat, messages: updatedMessages };
                }
                return chat;
            });

            if(remindersUpdated) {
                setChats(updatedChats);
            }

        }, 10000); // Check every 10 seconds

        return () => clearInterval(interval);
    }, [chats, setChats, toast]);


  return (
    <ReminderContext.Provider value={{ reminders: [] }}>
      {children}
    </ReminderContext.Provider>
  );
};

export const useReminder = () => {
  const context = useContext(ReminderContext);
  if (context === undefined) {
    throw new Error("useReminder must be used within a ReminderProvider");
  }
  return context;
};
