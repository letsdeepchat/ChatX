
"use client";
import Image from "next/image";
import { Button } from "@/components/ui/button";
import { Search, Users, MoreVertical, Star, CheckSquare, LogOut, MessageSquarePlus, UserPlus, Camera, CirclePlus, Menu } from "lucide-react";
import type { Chat, User } from "@/lib/types";
import { users as allUsers } from "@/lib/data";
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
import { useState, useMemo } from "react";
import { cn } from "@/lib/utils";
import { Input } from "../ui/input";
import { ScrollArea, ScrollBar } from "../ui/scroll-area";
import { NewChatView } from "./new-chat-view";
import { Avatar, AvatarFallback, AvatarImage } from "../ui/avatar";


interface ChatListProps {
  chats: Chat[];
  selectedChat: Chat | null;
  onSelectChat: (chat: Chat) => void;
  onCreateChat: (user: User) => void;
  onToggleSidebar: () => void;
  isSidebarOpen: boolean;
  toggleSidebar: () => void;
}

export function ChatList({ chats, selectedChat, onSelectChat, onCreateChat, onToggleSidebar, isSidebarOpen, toggleSidebar }: ChatListProps) {
  const { user } = useAuth();
  const router = useRouter();
  const [activeFilter, setActiveFilter] = useState("All");
  const filters = ["All", "Unread", "Favorites", "Groups"];
  const [isNewChatViewOpen, setIsNewChatViewOpen] = useState(false);

  const [searchQuery, setSearchQuery] = useState("");
  const [searchResults, setSearchResults] = useState<User[]>([]);

  const filteredChats = useMemo(() => {
    switch (activeFilter) {
      case "Unread":
        return chats.filter(chat => chat.unreadCount && chat.unreadCount > 0);
      case "Favorites":
        return chats.filter(chat => chat.isFavorite);
      case "Groups":
        return chats.filter(chat => chat.isGroup);
      case "All":
      default:
        return chats;
    }
  }, [chats, activeFilter]);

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

  const handleSearch = (query: string) => {
    setSearchQuery(query);
    if (query) {
      const results = allUsers.filter(u => 
        u.username?.toLowerCase().includes(query.toLowerCase()) && u.id !== user?.uid
      );
      setSearchResults(results);
    } else {
      setSearchResults([]);
    }
  }

  const handleConnect = (userToConnect: User) => {
    onCreateChat(userToConnect);
    setSearchQuery('');
    setSearchResults([]);
    setIsNewChatViewOpen(false);
  }

  if (isNewChatViewOpen) {
    return (
      <NewChatView 
        onBack={() => setIsNewChatViewOpen(false)}
        onSelectUser={handleConnect}
        allUsers={allUsers.filter(u => u.id !== user?.uid)}
        frequentlyContacted={chats.map(chat => chat.users.find(u => u.id !== user?.uid)).filter(Boolean) as User[]}
      />
    )
  }

  return (
    <div className="h-full flex flex-col bg-card border-r">
      <div className="p-4 border-b h-14 flex items-center justify-between">
        <div className="flex items-center gap-2">
            <Button variant="ghost" size="icon" className="h-9 w-9 md:hidden" onClick={onToggleSidebar}>
                <Menu size={20} />
            </Button>
             <Button variant="ghost" size="icon" className="h-9 w-9" onClick={toggleSidebar}>
                <Menu size={20} />
            </Button>
            <h2 className="text-xl font-bold">Chats</h2>
        </div>
        <div className="flex items-center gap-1">
            <Button variant="ghost" size="icon" className="h-9 w-9" onClick={() => setIsNewChatViewOpen(true)}>
                <CirclePlus size={20} />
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
      </div>
       <div className="p-4 border-b space-y-4">
         <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" size={20} />
              <Input 
                placeholder="Search by username..." 
                className="pl-10 bg-background h-9 rounded-full" 
                value={searchQuery}
                onChange={(e) => handleSearch(e.target.value)}
              />
          </div>
          {!searchQuery && (
             <ScrollArea className="w-full whitespace-nowrap">
                <div className="flex items-center gap-2 pb-2">
                    {filters.map(filter => (
                        <Button key={filter} variant={activeFilter === filter ? 'secondary': 'ghost'} size="sm" className="rounded-full h-8 px-3 data-[state=active]:bg-accent data-[state=active]:text-accent-foreground" onClick={() => setActiveFilter(filter)} data-state={activeFilter === filter ? 'active' : 'inactive'}>
                            {filter}
                        </Button>
                    ))}
                </div>
                <ScrollBar orientation="horizontal" className="h-0" />
            </ScrollArea>
          )}
       </div>
      <div className="flex-1 overflow-y-auto">
        {searchQuery ? (
          <ul className="flex flex-col gap-1 p-2">
            {searchResults.length > 0 ? (
              searchResults.map(user => (
                 <li key={user.id}>
                  <div
                    className="flex items-center w-full p-2 rounded-lg gap-4"
                  >
                    <Image
                      src={user.avatar || ""}
                      alt={user.name || "avatar"}
                      width={48}
                      height={48}
                      className="rounded-full"
                      data-ai-hint={user.dataAiHint}
                    />
                    <div className="flex-1 text-left overflow-hidden">
                      <p className="font-semibold truncate text-sm">{user.name}</p>
                      <p className="text-xs text-muted-foreground truncate flex items-center">
                        @{user.username}
                      </p>
                    </div>
                    <Button size="sm" onClick={() => handleConnect(user)}>
                      <UserPlus size={16} className="mr-2"/>
                      Connect
                    </Button>
                  </div>
                </li>
              ))
            ) : (
              <p className="text-center text-muted-foreground text-sm p-4">No users found.</p>
            )}
          </ul>
        ) : (
          <ul className="flex flex-col gap-1 p-2">
            {filteredChats.map((chat) => {
              const details = getChatDetails(chat);
              const lastMessage = chat.messages[chat.messages.length - 1];
              return (
                <li key={chat.id}>
                  <button
                    onClick={() => onSelectChat(chat)}
                    className={cn(
                        "flex items-center w-full p-2 rounded-lg gap-4 transition-colors hover:bg-muted",
                        selectedChat?.id === chat.id && 'bg-muted'
                    )}
                  >
                    <Avatar className="w-12 h-12">
                        <AvatarImage src={details.avatar} alt={details.name || "avatar"} data-ai-hint={details.aiHint} />
                        <AvatarFallback>{details.name?.charAt(0)}</AvatarFallback>
                    </Avatar>
                    <div className="flex-1 text-left overflow-hidden">
                      <p className="font-semibold truncate text-sm">{details.name}</p>
                      <p className="text-xs text-muted-foreground truncate flex items-center">
                        {lastMessage?.text || 'No messages yet'}
                      </p>
                    </div>
                    <div className="flex flex-col items-end text-xs self-start mt-1 space-y-1.5">
                       <span className={cn("font-medium", details.unreadCount ? 'text-primary' : 'text-muted-foreground' )}>{lastMessage?.timestamp}</span>
                        {details.unreadCount ? (
                            <span className="w-5 h-5 bg-primary text-primary-foreground flex items-center justify-center rounded-full text-[11px] font-bold">
                                {details.unreadCount}
                            </span>
                        ): <div className="w-5 h-5"/>}
                    </div>
                  </button>
                </li>
              );
            })}
          </ul>
        )}
      </div>
    </div>
  );
}
