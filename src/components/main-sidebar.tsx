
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
    <svg width="32" height="32" viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg" className="fill-primary">
        <path d="M50,5 C25.1,5 5,25.1 5,50 C5,74.9 25.1,95 50,95 C74.9,95 95,74.9 95,50 C95,25.1 74.9,5 50,5 Z M40,80 L50,90 L60,80 Z" />
        <text x="50" y="65" fontFamily="sans-serif" fontSize="45" fontWeight="bold" textAnchor="middle" fill="hsl(var(--primary-foreground))" className="dark:fill-primary-foreground fill-background">१</text>
    </svg>
)

export function MainSidebar({ activeView, setActiveView, onSelectAiChat }: MainSidebarProps) {
    const { user } = useAuth();

    const menuItems = [
        { id: "chats", icon: MessageCircle, label: "Chats", action: () => setActiveView("chats") },
        { id: "status", icon: CircleDot, label: "Status", action: () => setActiveView("status") },
        { id: "trending", icon: Users, label: "Trends", action: () => setActiveView("trending") },
        { id: "news", icon: Newspaper, label: "News", action: () => setActiveView("news") },
    ];

    const bottomItems = [
        { id: "ai", icon: BrainCircuit, label: "AI Assistant", action: onSelectAiChat },
        { id: "settings", icon: Settings, label: "Settings", href: "/profile" },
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
                                    className="h-10 w-10 data-[state=active]:bg-accent data-[state=active]:text-accent-foreground"
                                    onClick={item.action}
                                    data-state={activeView === item.id ? 'active' : 'inactive'}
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
                     {bottomItems.map(item => {
                        const content = (
                             <Button 
                                variant={"ghost"}
                                size="icon" 
                                className="h-10 w-10"
                                onClick={item.action}
                              >
                                <item.icon size={22} />
                            </Button>
                        );
                        return (
                            <Tooltip key={item.id}>
                                <TooltipTrigger asChild>
                                   {item.href ? <Link href={item.href}>{content}</Link> : content}
                                </TooltipTrigger>
                                <TooltipContent side="right">
                                    <p>{item.label}</p>
                                </TooltipContent>
                            </Tooltip>
                        )
                     })}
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
