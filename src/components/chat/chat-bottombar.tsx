"use client";
import React from "react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Paperclip, Mic, SendHorizonal, Smile } from "lucide-react";
import type { Chat } from "@/lib/types";

interface ChatBottombarProps {
  selectedChat: Chat;
}

export function ChatBottombar({ selectedChat }: ChatBottombarProps) {
  const [message, setMessage] = React.useState("");

  const handleSend = () => {
    if (message.trim()) {
      console.log("Sending message:", message);
      setMessage("");
    }
  };

  const handleKeyPress = (event: React.KeyboardEvent<HTMLInputElement>) => {
    if (event.key === "Enter" && !event.shiftKey) {
      event.preventDefault();
      handleSend();
    }
  };

  return (
    <div className="p-4 border-t bg-card">
      <div className="flex items-center gap-2">
        <Button variant="ghost" size="icon" className="h-9 w-9">
          <Smile size={22} />
        </Button>
        <Button variant="ghost" size="icon" className="h-9 w-9">
          <Paperclip size={22} />
        </Button>
        <Input
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          onKeyDown={handleKeyPress}
          placeholder="Type a message..."
          className="flex-1 bg-background h-9 rounded-full"
        />
        {message.trim() ? (
          <Button size="icon" className="h-9 w-9" onClick={handleSend}>
            <SendHorizonal size={22} />
          </Button>
        ) : (
          <Button variant="ghost" size="icon" className="h-9 w-9">
            <Mic size={22} />
          </Button>
        )}
      </div>
    </div>
  );
}
