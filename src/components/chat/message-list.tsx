"use client";
import React, { useRef, useEffect } from "react";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Message } from "./message";
import type { Message as MessageType, Chat as ChatType, User } from "@/lib/types";
import { AnimatePresence } from "framer-motion";
import { Button } from "../ui/button";
import { Pin, X } from "lucide-react";

interface MessageListProps {
  messages: MessageType[];
  selectedChat: ChatType;
  currentUser: User;
  onUpdateReaction: (messageId: string, emoji: string) => void;
  onPinMessage: (message: MessageType) => void;
}

export function MessageList({ messages, selectedChat, currentUser, onUpdateReaction, onPinMessage }: MessageListProps) {
  const scrollAreaViewportRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (scrollAreaViewportRef.current) {
      scrollAreaViewportRef.current.scrollTop = scrollAreaViewportRef.current.scrollHeight;
    }
  }, [messages]);
  
  const handlePin = (message: MessageType) => {
    onPinMessage(message)
  }

  return (
    <div className="flex-1 bg-background" style={{ backgroundImage: "url(/background.png)", backgroundSize: "cover", backgroundPosition: "center" }}>
       <AnimatePresence>
        {selectedChat.pinnedMessage && (
          <div className="p-2 bg-background/50 backdrop-blur-sm border-b">
            <div className="flex items-center justify-between gap-2 text-sm">
                <div className="flex items-center gap-2 text-muted-foreground truncate">
                    <Pin size={14} className="flex-shrink-0" />
                    <span className="font-semibold text-primary mr-1">{selectedChat.pinnedMessage.sender.name}:</span>
                    <span className="truncate">{selectedChat.pinnedMessage.text}</span>
                </div>
                <Button variant="ghost" size="icon" className="h-7 w-7" onClick={() => handlePin(selectedChat.pinnedMessage!)}>
                    <X size={14} />
                </Button>
            </div>
        </div>
        )}
      </AnimatePresence>
      <ScrollArea className="flex-1" viewportRef={scrollAreaViewportRef}>
        <div className="p-4 space-y-0.5">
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
              />
            ))}
          </AnimatePresence>
        </div>
      </ScrollArea>
    </div>
  );
}
