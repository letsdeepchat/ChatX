"use client";
import React from "react";
import Image from "next/image";
import { Button } from "@/components/ui/button";
import { Info, Phone, Search, Video, Settings, User, Lock, Mic, Paperclip, MoreVertical } from "lucide-react";
import type { Chat } from "@/lib/types";
import { SummaryModal } from "../summary-modal";
import { SidebarTrigger } from "../ui/sidebar";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { AppSettingsModal } from "../app-settings-modal";


interface ChatTopbarProps {
  selectedChat: Chat;
}

export function ChatTopbar({ selectedChat }: ChatTopbarProps) {
  const [open, setOpen] = React.useState(false);

  const getChatDetails = (chat: Chat) => {
    const otherUser = chat.users.find((u) => u.id !== "user1");
    const onlineStatus = chat.users.length === 2 && !otherUser?.isTyping ? "Online" : `${chat.users.length} members`;
    
    return {
      name: chat.isGroup ? chat.groupName : otherUser?.name,
      avatar: chat.isGroup ? chat.groupAvatar : otherUser?.avatar,
      description: chat.isGroup ? `${chat.users.length} members` : "Online",
      aiHint: chat.isGroup ? chat.dataAiHint : otherUser?.dataAiHint,
    };
  };

  const details = getChatDetails(selectedChat);

  return (
    <div className="flex items-center justify-between p-2 h-14 border-b bg-card">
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
        <Button variant="ghost" size="icon" className="h-9 w-9">
          <Video size={20} />
        </Button>
        <Button variant="ghost" size="icon" className="h-9 w-9">
          <Phone size={20} />
        </Button>
         <Button variant="ghost" size="icon" className="h-9 w-9">
          <Search size={20} />
        </Button>
         <DropdownMenu>
            <DropdownMenuTrigger asChild>
                <Button variant="ghost" size="icon" className="h-9 w-9">
                    <MoreVertical size={20} />
                </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent className="w-56" align="end">
                <DropdownMenuLabel>Chat Info</DropdownMenuLabel>
                <DropdownMenuSeparator />
                <DropdownMenuItem>
                    <User className="mr-2 h-4 w-4" />
                    <span>View Contact</span>
                </DropdownMenuItem>
                 <SummaryModal chatHistory={selectedChat.messages} />
                 <AppSettingsModal open={open} onOpenChange={setOpen}>
                    <DropdownMenuItem onSelect={(e) => e.preventDefault()}>
                        <Settings className="mr-2 h-4 w-4" />
                        <span>Settings</span>
                    </DropdownMenuItem>
                 </AppSettingsModal>
                <DropdownMenuSeparator />
                 <DropdownMenuItem className="text-destructive">
                    <Lock className="mr-2 h-4 w-4" />
                    <span>Block</span>
                </DropdownMenuItem>
                 <DropdownMenuItem className="text-destructive">
                    Report
                </DropdownMenuItem>
            </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </div>
  );
}
