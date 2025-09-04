"use client";
import React, { useRef, useEffect } from "react";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Message } from "./message";
import type { Message as MessageType, Chat as ChatType } from "@/lib/types";

interface MessageListProps {
  messages: MessageType[];
  selectedChat: ChatType;
}

export function MessageList({ messages, selectedChat }: MessageListProps) {
  const scrollAreaViewportRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (scrollAreaViewportRef.current) {
      scrollAreaViewportRef.current.scrollTop = scrollAreaViewportRef.current.scrollHeight;
    }
  }, [messages]);

  return (
    <div className="flex-1 bg-background" style={{ backgroundImage: "url(/background.png)", backgroundSize: "cover", backgroundPosition: "center" }}>
      <ScrollArea className="flex-1" viewportRef={scrollAreaViewportRef}>
        <div className="p-4 space-y-2">
          {messages.map((message, index) => (
            <Message
              key={message.id}
              message={message}
              isCurrentUser={message.sender.id === "user1"} // Hardcoded current user
              isGroupMessage={selectedChat.isGroup || false}
              isNextMessageFromSameSender={messages[index+1]?.sender.id === message.sender.id}
            />
          ))}
        </div>
      </ScrollArea>
    </div>
  );
}
