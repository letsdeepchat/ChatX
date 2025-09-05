
"use client";
import React from "react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Paperclip, Mic, SendHorizonal, Smile, Plus } from "lucide-react";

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
    <div className="p-4 bg-card flex items-center gap-4 border-t">
       <div className="flex items-center gap-2">
            <Button variant="ghost" size="icon" className="h-10 w-10 shrink-0">
                <Plus size={24} className="text-muted-foreground" />
            </Button>
       </div>
      <div className="relative w-full">
         <Input
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            onKeyDown={handleKeyPress}
            placeholder="Type a message"
            className="flex-1 bg-background h-12 rounded-full px-5 pr-24 text-base"
        />
        <div className="absolute right-2 top-1/2 -translate-y-1/2 flex items-center gap-1">
          <Button variant="ghost" size="icon" className="h-10 w-10 shrink-0">
              <Smile size={24} className="text-muted-foreground" />
          </Button>
          <Button variant="ghost" size="icon" className="h-10 w-10 shrink-0">
              <Paperclip size={24} className="text-muted-foreground" />
          </Button>
        </div>
      </div>
        {message.trim() ? (
          <Button size="icon" className="h-12 w-12 bg-primary text-primary-foreground rounded-full shrink-0" onClick={handleSend}>
            <SendHorizonal size={22} />
          </Button>
        ) : (
           <Button variant="ghost" size="icon" className="h-12 w-12 shrink-0">
            <Mic size={24} className="text-muted-foreground" />
          </Button>
        )}
    </div>
  );
}
