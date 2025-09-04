"use client";

import Image from "next/image";
import { Button } from "@/components/ui/button";
import { Info, Phone, Video } from "lucide-react";
import type { Chat } from "@/lib/types";
import { SummaryModal } from "../summary-modal";
import { SidebarTrigger } from "../ui/sidebar";

interface ChatTopbarProps {
  selectedChat: Chat;
}

export function ChatTopbar({ selectedChat }: ChatTopbarProps) {
  const getChatDetails = (chat: Chat) => {
    const otherUser = chat.users.find((u) => u.id !== "user1");
    return {
      name: chat.isGroup ? chat.groupName : otherUser?.name,
      avatar: chat.isGroup ? chat.groupAvatar : otherUser?.avatar,
      description: chat.isGroup ? `${chat.users.length} members` : "Online",
      aiHint: chat.isGroup ? chat.dataAiHint : otherUser?.dataAiHint,
    };
  };

  const details = getChatDetails(selectedChat);

  return (
    <div className="flex items-center justify-between p-2 border-b bg-card">
      <div className="flex items-center gap-3">
        <div className="md:hidden">
          <SidebarTrigger />
        </div>
        <Image
          src={details.avatar || ""}
          alt={details.name || "avatar"}
          width={40}
          height={40}
          className="rounded-full"
          data-ai-hint={details.aiHint}
        />
        <div>
          <h2 className="font-semibold text-base">{details.name}</h2>
          <p className="text-xs text-muted-foreground">{details.description}</p>
        </div>
      </div>
      <div className="flex items-center">
        <SummaryModal chatHistory={selectedChat.messages} />
        <Button variant="ghost" size="icon" className="h-9 w-9">
          <Phone size={20} />
        </Button>
        <Button variant="ghost" size="icon" className="h-9 w-9">
          <Video size={20} />
        </Button>
        <Button variant="ghost" size="icon" className="h-9 w-9">
          <Info size={20} />
        </Button>
      </div>
    </div>
  );
}
