
"use client";

import Link from "next/link";
import { useAuth } from "@/context/auth-context";
import { Button } from "@/components/ui/button";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";
import { MessageCircle, CircleDot, Users, Newspaper, Settings, MapPin, BrainCircuit } from "lucide-react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { ThemeToggle } from "./theme-toggle";

interface MainSidebarProps {
    activeView: string;
    setActiveView: (view: "chats" | "status" | "trending" | "news") => void;
    onSelectAiChat: () => void;
}

const AppLogo = () => (
    <svg width="32" height="32" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" className="text-primary">
        <path d="M12 2C6.48 2 2 6.48 2 12C2 17.52 6.48 22 12 22C17.52 22 22 17.52 22 12C22 6.48 17.52 2 12 2ZM12 20C7.59 20 4 16.41 4 12C4 7.59 7.59 4 12 4C16.41 4 20 7.59 20 12C20 16.41 16.41 20 12 20Z" fill="currentColor"/>
        <path d="M12 17C14.76 17 17 14.76 17 12C17 9.24 14.76 7 12 7C9.24 7 7 9.24 7 12C7 14.76 9.24 17 12 17ZM12 9C13.66 9 15 10.34 15 12C15 13.66 13.66 15 12 15C10.34 15 9 13.66 9 12C9 10.34 10.34 9 12 9Z" fill="currentColor"/>
    </svg>
)

export function MainSidebar({ activeView, setActiveView, onSelectAiChat }: MainSidebarProps) {
    const { user } = useAuth();

    const menuItems = [
        { id: "chats", icon: MessageCircle, label: "Chats" },
        { id: "status", icon: CircleDot, label: "Status" },
        { id: "trending", icon: Users, label: "Trends" },
        { id: "news", icon: Newspaper, label: "News" },
    ];

    return (
        <TooltipProvider>
            <div className="w-16 bg-card flex flex-col items-center justify-between p-2 border-r">
                <div className="flex flex-col items-center gap-4">
                    <div className="h-10 w-10 flex items-center justify-center">
                        <AppLogo />
                    </div>
                    {menuItems.map(item => (
                        <Tooltip key={item.id}>
                            <TooltipTrigger asChild>
                                <Button 
                                    variant={activeView === item.id ? "secondary" : "ghost"} 
                                    size="icon" 
                                    className="h-10 w-10"
                                    onClick={() => setActiveView(item.id as any)}
                                >
                                    <item.icon size={22} />
                                </Button>
                            </TooltipTrigger>
                            <TooltipContent side="right">
                                <p>{item.label}</p>
                            </TooltipContent>
                        </Tooltip>
                    ))}
                    <ThemeToggle />
                </div>
                <div className="flex flex-col items-center gap-4">
                     <Tooltip>
                        <TooltipTrigger asChild>
                           <Link href="/map">
                            <Button variant="ghost" size="icon" className="h-10 w-10">
                                <MapPin size={22} />
                            </Button>
                           </Link>
                        </TooltipTrigger>
                        <TooltipContent side="right">
                            <p>Map</p>
                        </TooltipContent>
                     </Tooltip>
                      <Tooltip>
                        <TooltipTrigger asChild>
                            <Button variant="ghost" size="icon" className="h-10 w-10" onClick={onSelectAiChat}>
                                <BrainCircuit size={22} />
                            </Button>
                        </TooltipTrigger>
                        <TooltipContent side="right">
                            <p>AI Assistant</p>
                        </TooltipContent>
                     </Tooltip>
                     <Tooltip>
                         <TooltipTrigger asChild>
                             <Link href="/profile">
                                <Button variant="ghost" size="icon" className="h-10 w-10">
                                    <Settings size={22} />
                                </Button>
                            </Link>
                         </TooltipTrigger>
                         <TooltipContent side="right">
                            <p>Settings</p>
                        </TooltipContent>
                     </Tooltip>
                     <Link href="/profile">
                        <Avatar className="w-10 h-10 cursor-pointer">
                            <AvatarImage src={user?.photoURL || ""} alt={user?.displayName || "User"} />
                            <AvatarFallback>{user?.displayName?.charAt(0) || 'U'}</AvatarFallback>
                        </Avatar>
                    </Link>
                </div>
            </div>
        </TooltipProvider>
    );
}
