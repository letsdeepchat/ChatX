
"use client";

import { Sheet, SheetContent, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Separator } from "@/components/ui/separator";
import { Badge } from "@/components/ui/badge";
import { MoreVertical, UserX, VolumeX } from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import type { Chat, User } from "@/lib/types";

interface GroupInfoPanelProps {
  isOpen: boolean;
  onClose: () => void;
  chat: Chat;
  currentUser: User;
  onMemberAction: (userId: string, action: 'remove' | 'mute') => void;
}

export function GroupInfoPanel({ isOpen, onClose, chat, currentUser, onMemberAction }: GroupInfoPanelProps) {
  const isCurrentUserAdmin = chat.admins?.includes(currentUser.id) ?? false;
  
  return (
    <Sheet open={isOpen} onOpenChange={onClose}>
      <SheetContent className="w-[350px] sm:w-[400px] p-0 flex flex-col">
        <SheetHeader className="p-4 border-b">
          <SheetTitle>Group Info</SheetTitle>
        </SheetHeader>
        <div className="flex flex-col items-center p-6 border-b">
          <Avatar className="w-24 h-24 mb-4">
            <AvatarImage src={chat.groupAvatar} data-ai-hint={chat.dataAiHint}/>
            <AvatarFallback>{chat.groupName?.charAt(0)}</AvatarFallback>
          </Avatar>
          <h2 className="text-xl font-bold">{chat.groupName}</h2>
          <p className="text-sm text-muted-foreground">Group &middot; {chat.users.length} members</p>
        </div>
        <ScrollArea className="flex-1">
            <div className="p-4">
                <h3 className="text-sm font-semibold mb-2 text-muted-foreground">{chat.users.length} Members</h3>
                <ul className="space-y-1">
                    {chat.users.map(member => (
                        <li key={member.id} className="flex items-center justify-between p-2 rounded-lg hover:bg-muted group">
                           <div className="flex items-center gap-3">
                             <Avatar className="w-10 h-10">
                                <AvatarImage src={member.avatar} data-ai-hint={member.dataAiHint}/>
                                <AvatarFallback>{member.name.charAt(0)}</AvatarFallback>
                            </Avatar>
                            <div>
                                <p className="font-semibold">{member.name} {member.id === currentUser.id && '(You)'}</p>
                                {member.role === 'Admin' && <Badge variant="outline">Admin</Badge>}
                            </div>
                           </div>
                           {isCurrentUserAdmin && member.id !== currentUser.id && (
                             <DropdownMenu>
                                <DropdownMenuTrigger asChild>
                                    <Button variant="ghost" size="icon" className="h-8 w-8 opacity-0 group-hover:opacity-100">
                                        <MoreVertical size={16} />
                                    </Button>
                                </DropdownMenuTrigger>
                                <DropdownMenuContent>
                                    <DropdownMenuItem onClick={() => onMemberAction(member.id, 'mute')}>
                                        <VolumeX className="mr-2 h-4 w-4" />
                                        Mute Member
                                    </DropdownMenuItem>
                                     <DropdownMenuItem className="text-destructive" onClick={() => onMemberAction(member.id, 'remove')}>
                                        <UserX className="mr-2 h-4 w-4" />
                                       Remove Member
                                    </DropdownMenuItem>
                                </DropdownMenuContent>
                             </DropdownMenu>
                           )}
                        </li>
                    ))}
                </ul>
            </div>
            <Separator />
            <div className="p-4">
                <Button variant="destructive" className="w-full">
                    Leave Group
                </Button>
            </div>
        </ScrollArea>
      </SheetContent>
    </Sheet>
  );
}
