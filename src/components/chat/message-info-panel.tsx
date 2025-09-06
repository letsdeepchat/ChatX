
"use client";

import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetDescription } from "@/components/ui/sheet";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Separator } from "@/components/ui/separator";
import { CheckCheck, Check } from "lucide-react";
import type { Chat, Message, User } from "@/lib/types";

interface MessageInfoPanelProps {
  isOpen: boolean;
  onClose: () => void;
  message: Message;
  chat: Chat;
}

export function MessageInfoPanel({ isOpen, onClose, message, chat }: MessageInfoPanelProps) {
    
    // Mock data for read/delivered status
    const otherUsers = chat.users.filter(u => u.id !== message.sender.id);
    const readByUsers = otherUsers.slice(0, Math.floor(Math.random() * otherUsers.length));
    const deliveredToUsers = otherUsers.filter(u => !readByUsers.some(r => r.id === u.id));

  return (
    <Sheet open={isOpen} onOpenChange={onClose}>
      <SheetContent className="w-[350px] sm:w-[400px] p-0 flex flex-col">
        <SheetHeader className="p-4 border-b">
          <SheetTitle>Message Info</SheetTitle>
        </SheetHeader>
        <ScrollArea className="flex-1">
            <div className="p-4 flex flex-col items-end">
                 <div
                    className="max-w-[85%] p-2 rounded-lg relative shadow-sm bg-primary text-primary-foreground rounded-br-none"
                >
                    <p className="text-sm">{message.text}</p>
                    <span className="text-xs text-primary-foreground/70 text-right block mt-1">{message.timestamp}</span>
                </div>
            </div>
            <Separator />
            
            <div className="p-4">
                <div className="flex items-center gap-3 text-muted-foreground mb-4">
                    <CheckCheck size={20} className="text-blue-500" />
                    <span>Read</span>
                </div>
                <ul className="space-y-3">
                    {readByUsers.map(user => (
                         <li key={user.id} className="flex items-center justify-between">
                           <div className="flex items-center gap-3">
                             <Avatar className="w-10 h-10">
                                <AvatarImage src={user.avatar} data-ai-hint={user.dataAiHint}/>
                                <AvatarFallback>{user.name.charAt(0)}</AvatarFallback>
                            </Avatar>
                            <p className="font-semibold">{user.name}</p>
                           </div>
                           <span className="text-xs text-muted-foreground">Today, 3:45 PM</span>
                        </li>
                    ))}
                </ul>
            </div>
            <Separator />
            <div className="p-4">
                 <div className="flex items-center gap-3 text-muted-foreground mb-4">
                    <Check size={20} />
                    <span>Delivered</span>
                </div>
                <ul className="space-y-3">
                    {deliveredToUsers.map(user => (
                         <li key={user.id} className="flex items-center justify-between">
                           <div className="flex items-center gap-3">
                             <Avatar className="w-10 h-10">
                                <AvatarImage src={user.avatar} data-ai-hint={user.dataAiHint}/>
                                <AvatarFallback>{user.name.charAt(0)}</AvatarFallback>
                            </Avatar>
                            <p className="font-semibold">{user.name}</p>
                           </div>
                            <span className="text-xs text-muted-foreground">Today, 3:40 PM</span>
                        </li>
                    ))}
                </ul>
            </div>
        </ScrollArea>
      </SheetContent>
    </Sheet>
  );
}
