
"use client";
import React, { useRef, useEffect } from "react";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Message } from "./message";
import type { Message as MessageType, Chat as ChatType, User } from "@/lib/types";
import { AnimatePresence, motion } from "framer-motion";
import { Button } from "../ui/button";
import { Pin, X } from "lucide-react";
import { Skeleton } from "../ui/skeleton";
import Image from "next/image";

interface MessageListProps {
  messages: MessageType[];
  selectedChat: ChatType;
  currentUser: User;
  isAiResponding: boolean;
  onUpdateReaction: (messageId: string, emoji: string) => void;
  onPinMessage: (message: MessageType) => void;
  onDeleteMessage: (messageId: string) => void;
  onReplyMessage: (message: MessageType) => void;
  onBookmarkMessage: (messageId: string) => void;
  onShowMessageInfo: (message: MessageType) => void;
  isSelectionMode: boolean;
  selectedMessages: MessageType[];
  onSelectMessage: (message: MessageType) => void;
  onStartSelection: (message: MessageType) => void;
  onSetReminder: (messageId: string, reminder: Date) => void;
}

export function MessageList({ messages, selectedChat, currentUser, isAiResponding, onUpdateReaction, onPinMessage, onDeleteMessage, onReplyMessage, onBookmarkMessage, onShowMessageInfo, isSelectionMode, selectedMessages, onSelectMessage, onStartSelection, onSetReminder }: MessageListProps) {
  const scrollAreaViewportRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (scrollAreaViewportRef.current) {
      setTimeout(() => {
         scrollAreaViewportRef.current!.scrollTop = scrollAreaViewportRef.current!.scrollHeight;
      }, 100)
    }
  }, [messages, isAiResponding]);
  
  const handlePin = (message: MessageType) => {
    onPinMessage(message)
  }

  return (
    <div className="flex-1 relative overflow-y-auto" style={{ backgroundColor: 'hsl(var(--chat-background))' }}>
      <div className="absolute inset-0 bg-contain bg-center opacity-5" style={{ backgroundImage: "url(/background.png)" }} />
      <div className="relative z-10 h-full flex flex-col">
        <AnimatePresence>
          {selectedChat.pinnedMessage && (
            <motion.div 
              initial={{ opacity: 0, y: -20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className="p-2 bg-card/80 backdrop-blur-sm border-b"
            >
              <div className="flex items-center justify-between gap-2 text-sm">
                  <div className="flex items-center gap-2 text-muted-foreground truncate">
                      <Pin size={14} className="flex-shrink-0 text-primary" />
                      <span className="font-semibold text-primary mr-1">{selectedChat.pinnedMessage.sender.name}:</span>
                      <span className="truncate">{selectedChat.pinnedMessage.text}</span>
                  </div>
                  <Button variant="ghost" size="icon" className="h-7 w-7" onClick={() => handlePin(selectedChat.pinnedMessage!)}>
                      <X size={14} />
                  </Button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
        <ScrollArea className="flex-1" viewportRef={scrollAreaViewportRef}>
          <div className="p-4 space-y-5">
            <AnimatePresence>
              {messages.map((message, index) => (
                <Message
                  key={message.id}
                  message={message}
                  isCurrentUser={message.sender.id === currentUser.id}
                  currentUser={currentUser}
                  isGroupMessage={selectedChat.isGroup || false}
                  isNextMessageFromSameSender={messages[index+1]?.sender.id === message.sender.id}
                  onUpdateReaction={onUpdateReaction}
                  onPinMessage={handlePin}
                  onDeleteMessage={onDeleteMessage}
                  onReplyMessage={onReplyMessage}
                  onBookmarkMessage={onBookmarkMessage}
                  onShowMessageInfo={onShowMessageInfo}
                  isSelectionMode={isSelectionMode}
                  isSelected={selectedMessages.some(m => m.id === message.id)}
                  onSelectMessage={onSelectMessage}
                  onStartSelection={onStartSelection}
                  onSetReminder={onSetReminder}
                />
              ))}
               {isAiResponding && (
                <motion.div
                  layout
                  initial={{ opacity: 0, scale: 0.8, y: 50 }}
                  animate={{ opacity: 1, scale: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.8, y: 50 }}
                  transition={{
                    opacity: { duration: 0.1 },
                    layout: {
                      type: "spring",
                      bounce: 0.4,
                      duration: 0.3,
                    },
                  }}
                   className="flex items-end gap-3"
                >
                  <div className="w-8 h-8 flex-shrink-0">
                     <Image src="https://picsum.photos/seed/ai/40/40" alt="AI Assistant" width={32} height={32} className="rounded-full" data-ai-hint="robot face" />
                  </div>
                  <div className="bg-card text-card-foreground p-2 rounded-lg rounded-bl-none shadow-sm max-w-[65%]">
                     <Skeleton className="w-20 h-4" />
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </ScrollArea>
      </div>
    </div>
  );
}
