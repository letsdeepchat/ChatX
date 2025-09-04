"use client";
import React from "react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Paperclip, Mic, SendHorizonal, Smile, ThumbsUp } from "lucide-react";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";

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

  const handleThumbsUp = () => {
    onSendMessage("👍");
  }

  const handleKeyPress = (event: React.KeyboardEvent<HTMLInputElement>) => {
    if (event.key === "Enter" && !event.shiftKey) {
      event.preventDefault();
      handleSend();
    }
  };

  return (
    <div className="p-2 border-t bg-card h-16 flex items-center">
      <div className="flex items-center gap-1 w-full">
        <Button variant="ghost" size="icon" className="h-9 w-9">
          <Smile size={22} className="text-muted-foreground" />
        </Button>
        <Button variant="ghost" size="icon" className="h-9 w-9">
          <Paperclip size={22} className="text-muted-foreground" />
        </Button>
        <Input
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          onKeyDown={handleKeyPress}
          placeholder="Type a message..."
          className="flex-1 bg-background h-10 rounded-full px-4 border-transparent focus-visible:ring-transparent"
        />
        {message.trim() ? (
          <Button size="icon" className="h-10 w-10 bg-primary text-primary-foreground rounded-full" onClick={handleSend}>
            <SendHorizonal size={20} />
          </Button>
        ) : (
          <div className="flex items-center">
            <Button variant="ghost" size="icon" className="h-9 w-9">
              <Mic size={22} className="text-muted-foreground" />
            </Button>
            <TooltipProvider>
              <Tooltip>
                <TooltipTrigger asChild>
                  <Button variant="ghost" size="icon" className="h-9 w-9" onClick={handleThumbsUp}>
                    <ThumbsUp size={22} className="text-muted-foreground" />
                  </Button>
                </TooltipTrigger>
                <TooltipContent>
                  <p>Send a thumbs up</p>
                </TooltipContent>
              </Tooltip>
            </TooltipProvider>
          </div>
        )}
      </div>
    </div>
  );
}
