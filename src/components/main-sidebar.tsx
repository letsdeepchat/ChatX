
"use client";

import Link from "next/link";
import { useAuth } from "@/context/auth-context";
import { Button } from "@/components/ui/button";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";
import { MessageCircle, CircleDot, Users, Newspaper, Settings, PanelLeft } from "lucide-react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { ThemeToggle } from "./theme-toggle";

interface MainSidebarProps {
    activeView: string;
    setActiveView: (view: "chats" | "status" | "trending" | "news") => void;
}

export function MainSidebar({ activeView, setActiveView }: MainSidebarProps) {
    const { user } = useAuth();

    const menuItems = [
        { id: "chats", icon: MessageCircle, label: "Chats" },
        { id: "status", icon: CircleDot, label: "Status" },
        { id: "trending", icon: Users, label: "Communities" },
        { id: "news", icon: Newspaper, label: "Channels" },
    ];

    return (
        <TooltipProvider>
            <div className="flex flex-col items-center justify-between w-16 bg-card border-r p-2">
                <div className="flex flex-col items-center gap-4">
                    <Tooltip>
                        <TooltipTrigger asChild>
                             <Button variant="ghost" size="icon" className="h-10 w-10">
                                <PanelLeft size={22} />
                            </Button>
                        </TooltipTrigger>
                        <TooltipContent side="right">
                            <p>Menu</p>
                        </TooltipContent>
                    </Tooltip>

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
                </div>
                <div className="flex flex-col items-center gap-4">
                    <ThemeToggle />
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
