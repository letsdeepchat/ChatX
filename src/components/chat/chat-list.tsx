"use client";
import Image from "next/image";
import {
  SidebarHeader,
  SidebarInput,
  SidebarMenu,
  SidebarMenuItem,
  SidebarMenuButton,
} from "@/components/ui/sidebar";
import { Button } from "@/components/ui/button";
import { Search, SquarePen, Users, Circle, MoreVertical, MessageSquarePlus, Pin } from "lucide-react";
import type { Chat } from "@/lib/types";
import { ThemeToggle } from "../theme-toggle";

interface ChatListProps {
  chats: Chat[];
  selectedChat: Chat;
  onSelectChat: (chat: Chat) => void;
}

export function ChatList({ chats, selectedChat, onSelectChat }: ChatListProps) {
  const getChatDetails = (chat: Chat) => {
    const otherUser = chat.users.find((u) => u.id !== "user1"); // Assuming current user is user1
    return {
      name: chat.isGroup ? chat.groupName : otherUser?.name,
      avatar: chat.isGroup ? chat.groupAvatar : otherUser?.avatar,
      aiHint: chat.isGroup ? chat.dataAiHint : otherUser?.dataAiHint
    };
  };

  return (
    <div className="flex flex-col h-full bg-card">
      <SidebarHeader className="p-2 border-b h-14">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
             <div className="flex items-center justify-center h-10 w-10 rounded-full bg-primary text-primary-foreground font-bold text-lg flex-shrink-0">
                CS
            </div>
          </div>
          <div className="flex items-center gap-1">
            <Button variant="ghost" size="icon" className="h-9 w-9">
              <Users size={20} />
            </Button>
            <Button variant="ghost" size="icon" className="h-9 w-9">
              <Circle size={20} />
            </Button>
            <Button variant="ghost" size="icon" className="h-9 w-9">
              <MessageSquarePlus size={20} />
            </Button>
             <Button variant="ghost" size="icon" className="h-9 w-9">
              <MoreVertical size={20} />
            </Button>
            <ThemeToggle />
          </div>
        </div>
        
      </SidebarHeader>
       <div className="p-2 border-b">
         <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" size={16} />
              <SidebarInput placeholder="Search or start a new chat" className="pl-10 bg-background h-9 rounded-full" />
          </div>
       </div>
      <div className="flex-1 overflow-y-auto">
        <SidebarMenu>
          {chats.map((chat) => {
            const details = getChatDetails(chat);
            return (
              <SidebarMenuItem key={chat.id}>
                <SidebarMenuButton
                  onClick={() => onSelectChat(chat)}
                  isActive={selectedChat.id === chat.id}
                  className="justify-start h-auto py-3 px-2"
                >
                  <Image
                    src={details.avatar || ""}
                    alt={details.name || "avatar"}
                    width={48}
                    height={48}
                    className="rounded-full"
                    data-ai-hint={details.aiHint}
                  />
                  <div className="flex-1 text-left overflow-hidden">
                    <p className="font-semibold truncate text-sm">{details.name}</p>
                    <p className="text-xs text-muted-foreground truncate flex items-center">
                      {chat.messages[chat.messages.length - 1].text}
                    </p>
                  </div>
                  <div className="flex flex-col items-end text-xs text-muted-foreground self-start mt-0.5 space-y-1.5">
                     <span>{chat.messages[chat.messages.length - 1].timestamp}</span>
                     {chat.pinnedMessage && <Pin size={14} className="text-primary" />}
                  </div>
                </SidebarMenuButton>
              </SidebarMenuItem>
            );
          })}
        </SidebarMenu>
      </div>
    </div>
  );
}
