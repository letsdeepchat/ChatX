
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
import { Search, Users, MoreVertical, Star, CheckSquare, LogOut, MessageSquarePlus } from "lucide-react";
import type { Chat } from "@/lib/types";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { useAuth } from "@/context/auth-context";
import { auth } from "@/firebase";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { cn } from "@/lib/utils";


interface ChatListProps {
  chats: Chat[];
  selectedChat: Chat;
  onSelectChat: (chat: Chat) => void;
}

export function ChatList({ chats, selectedChat, onSelectChat }: ChatListProps) {
  const { user } = useAuth();
  const router = useRouter();
  const [activeFilter, setActiveFilter] = useState("All");
  const filters = ["All", "Unread", "Favorites", "Groups"];

  const getChatDetails = (chat: Chat) => {
    const otherUser = chat.users.find((u) => u.id !== "user1"); // Assuming current user is user1
    return {
      name: chat.isGroup ? chat.groupName : otherUser?.name,
      avatar: chat.isGroup ? chat.groupAvatar : otherUser?.avatar,
      aiHint: chat.isGroup ? chat.dataAiHint : otherUser?.dataAiHint,
      unreadCount: chat.unreadCount,
    };
  };
  
  const handleLogout = async () => {
    try {
      await auth.signOut();
      router.push("/login");
    } catch (error) {
      console.error("Error signing out:", error);
    }
  };

  return (
    <div className="w-[35%] min-w-[300px] max-w-[500px] h-full flex flex-col bg-background border-r">
      <SidebarHeader className="p-4 border-b h-16 flex items-center">
        <h2 className="text-xl font-bold text-green-600">WhatsApp</h2>
        <div className="flex-grow" />
        <div className="flex items-center gap-1">
            <Button variant="ghost" size="icon" className="h-9 w-9" onClick={() => router.push('/new-group')}>
                <MessageSquarePlus size={20} />
            </Button>
            <DropdownMenu>
            <DropdownMenuTrigger asChild>
                <Button variant="ghost" size="icon" className="h-9 w-9">
                <MoreVertical size={20} />
                </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent className="w-56" align="end">
                <DropdownMenuItem onClick={() => router.push('/new-group')}>
                <Users className="mr-2 h-4 w-4" />
                <span>New group</span>
                </DropdownMenuItem>
                <DropdownMenuItem onClick={() => router.push('/starred')}>
                <Star className="mr-2 h-4 w-4" />
                <span>Starred messages</span>
                </DropdownMenuItem>
                <DropdownMenuItem onClick={() => router.push('/select-chats')}>
                <CheckSquare className="mr-2 h-4 w-4" />
                <span>Select chats</span>
                </DropdownMenuItem>
                <DropdownMenuSeparator />
                <DropdownMenuItem onClick={handleLogout}>
                <LogOut className="mr-2 h-4 w-4" />
                <span>Log out</span>
                </DropdownMenuItem>
            </DropdownMenuContent>
            </DropdownMenu>
        </div>
      </SidebarHeader>
       <div className="p-4 border-b space-y-4">
         <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" size={20} />
              <SidebarInput placeholder="Search or start a new chat" className="pl-10 bg-card h-9 rounded-full" />
          </div>
          <div className="flex items-center gap-2">
            {filters.map(filter => (
                <Button key={filter} variant={activeFilter === filter ? 'secondary': 'ghost'} size="sm" className="rounded-full h-8 px-3" onClick={() => setActiveFilter(filter)}>
                    {filter}
                </Button>
            ))}
        </div>
       </div>
      <div className="flex-1 overflow-y-auto">
        <SidebarMenu>
          {chats.map((chat) => {
            const details = getChatDetails(chat);
            const lastMessage = chat.messages[chat.messages.length - 1];
            return (
              <SidebarMenuItem key={chat.id} className={cn("mx-2 rounded-lg", selectedChat.id === chat.id && 'bg-accent/50')}>
                <SidebarMenuButton
                  onClick={() => onSelectChat(chat)}
                  isActive={selectedChat.id === chat.id}
                  className={cn("justify-start h-auto py-3 px-2", selectedChat.id === chat.id && 'bg-accent/50 hover:bg-accent/50')}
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
                      {lastMessage.text}
                    </p>
                  </div>
                  <div className="flex flex-col items-end text-xs self-start mt-1 space-y-1.5">
                     <span className={cn("font-medium", details.unreadCount ? 'text-green-500' : 'text-muted-foreground' )}>{lastMessage.timestamp}</span>
                      {details.unreadCount ? (
                          <span className="w-5 h-5 bg-green-500 text-white flex items-center justify-center rounded-full text-[11px] font-bold">
                              {details.unreadCount}
                          </span>
                      ): <div className="w-5 h-5"/>}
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
