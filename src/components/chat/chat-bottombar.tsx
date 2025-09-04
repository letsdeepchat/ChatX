"use client";
import React from "react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Paperclip, Mic, SendHorizonal, Smile } from "lucide-react";

interface ChatBottombarProps {
  onSendMessage: (message: string) => void;
}

export function ChatBottombar({ onSendMessage }: ChatBottombarProps) {
  const [message, setMessage] = React.useState("");

  const handleSend = () => {
    if (message.trim()) {
      onSendMessage(message.trim());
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
    <div className="p-2 border-t bg-card">
      <div className="flex items-center gap-2">
        <Button variant="ghost" size="icon" className="h-9 w-9">
          <Smile size={22} className="text-muted-foreground" />
        </Button>
        <Input
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          onKeyDown={handleKeyPress}
          placeholder="Type a message..."
          className="flex-1 bg-background h-9 rounded-full px-4"
        />
        <Button variant="ghost" size="icon" className="h-9 w-9">
          <Paperclip size={22} className="text-muted-foreground" />
        </Button>
        {message.trim() ? (
          <Button size="icon" className="h-9 w-9 bg-primary text-primary-foreground rounded-full" onClick={handleSend}>
            <SendHorizonal size={20} />
          </Button>
        ) : (
          <Button variant="ghost" size="icon" className="h-9 w-9">
            <Mic size={22} className="text-muted-foreground" />
          </Button>
        )}
      </div>
    </div>
  );
}
