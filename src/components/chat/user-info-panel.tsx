
"use client";

import { Sheet, SheetContent, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Separator } from "@/components/ui/separator";
import { Bell, Bookmark, ImageIcon, Link as LinkIcon, Lock, Mute, Star, Trash2, UserX } from "lucide-react";
import type { User } from "@/lib/types";

interface UserInfoPanelProps {
  isOpen: boolean;
  onClose: () => void;
  user: User;
}

export function UserInfoPanel({ isOpen, onClose, user }: UserInfoPanelProps) {
  return (
    <Sheet open={isOpen} onOpenChange={onClose}>
      <SheetContent className="w-[350px] sm:w-[400px] p-0 flex flex-col">
        <SheetHeader className="p-4 border-b">
          <SheetTitle>Contact Info</SheetTitle>
        </SheetHeader>
        <ScrollArea className="flex-1">
          <div className="flex flex-col items-center p-6 border-b">
            <Avatar className="w-24 h-24 mb-4">
              <AvatarImage src={user.avatar} data-ai-hint={user.dataAiHint} />
              <AvatarFallback>{user.name.charAt(0)}</AvatarFallback>
            </Avatar>
            <h2 className="text-xl font-bold">{user.name}</h2>
            <p className="text-sm text-muted-foreground">@{user.username}</p>
          </div>
          <div className="p-4 space-y-4">
             <div>
                <h3 className="text-sm font-semibold mb-2 text-muted-foreground">About</h3>
                <p className="text-sm">An investment in knowledge pays the best interest.</p>
             </div>
             <Separator />
            <div className="space-y-1">
                 <Button variant="ghost" className="w-full justify-start gap-3">
                    <ImageIcon size={20} />
                    Media, links, and docs
                 </Button>
                 <Button variant="ghost" className="w-full justify-start gap-3">
                    <Star size={20} />
                    Starred messages
                 </Button>
                 <Button variant="ghost" className="w-full justify-start gap-3">
                    <Bell size={20} />
                    Mute notifications
                 </Button>
            </div>
            <Separator />
             <div className="space-y-1">
                 <Button variant="ghost" className="w-full justify-start gap-3 text-destructive hover:text-destructive">
                    <UserX size={20} />
                    Block
                 </Button>
                 <Button variant="ghost" className="w-full justify-start gap-3 text-destructive hover:text-destructive">
                    <Trash2 size={20} />
                    Report
                 </Button>
            </div>
          </div>
        </ScrollArea>
      </SheetContent>
    </Sheet>
  );
}
