
"use client";

import React, { createContext, useContext, useEffect, useState } from "react";
import { useChat } from "./chat-context";
import { useToast } from "@/hooks/use-toast";
import type { Message } from "@/lib/types";

interface ReminderContextType {}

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
                const dueReminders: Message[] = [];
                const updatedMessages = chat.messages.map(message => {
                    if (message.reminder) {
                        const reminderDate = new Date(message.reminder);
                        if (reminderDate <= now) {
                            dueReminders.push(message);
                            return { ...message, reminder: undefined };
                        }
                    }
                    return message;
                });
                
                if (dueReminders.length > 0) {
                    remindersUpdated = true;
                    dueReminders.forEach(message => {
                        const notificationText = `Reminder for your message: "${message.text.substring(0, 30)}..."`;
                        toast({
                            title: "🔔 Reminder!",
                            description: notificationText,
                        });
                        if (Notification.permission === 'granted') {
                            new Notification("🔔 Reminder!", {
                                body: notificationText,
                                icon: '/logo.svg' // You might need to add a logo here
                            });
                        }
                    });
                    return { ...chat, messages: updatedMessages };
                }

                return chat;
            });

            if(remindersUpdated) {
                setChats(updatedChats);
            }

        }, 30000); // Check every 30 seconds

        return () => clearInterval(interval);
    }, [chats, setChats, toast]);


  return (
    <ReminderContext.Provider value={{}}>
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
