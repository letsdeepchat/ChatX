
"use client";

import { Sheet, SheetContent, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Separator } from "@/components/ui/separator";
import { Badge } from "@/components/ui/badge";
import { MoreVertical, UserX, VolumeX, PenSquare, Camera, Trash2, Check, X } from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import type { Chat, User } from "@/lib/types";
import { useState, useRef } from "react";
import { Input } from "../ui/input";
import { useToast } from "@/hooks/use-toast";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog"
import { buttonVariants } from "../ui/button";


interface GroupInfoPanelProps {
  isOpen: boolean;
  onClose: () => void;
  chat: Chat;
  currentUser: User;
  onMemberAction: (userId: string, action: 'remove' | 'mute') => void;
  onUpdateGroup: (chatId: string, newName: string, newAvatar: string) => void;
  onDeleteGroup: (chatId: string) => void;
}

export function GroupInfoPanel({ isOpen, onClose, chat, currentUser, onMemberAction, onUpdateGroup, onDeleteGroup }: GroupInfoPanelProps) {
  const { toast } = useToast();
  const [isEditing, setIsEditing] = useState(false);
  const [groupName, setGroupName] = useState(chat.groupName || '');
  const [groupAvatar, setGroupAvatar] = useState(chat.groupAvatar || '');
  const fileInputRef = useRef<HTMLInputElement>(null);

  const isCurrentUserAdmin = chat.admins?.includes(currentUser.id) ?? false;
  
  const handleSave = () => {
    if (groupName.trim() === "") {
        toast({ title: "Group name cannot be empty", variant: "destructive" });
        return;
    }
    onUpdateGroup(chat.id, groupName, groupAvatar);
    setIsEditing(false);
    toast({ title: "Group details updated!" });
  }

  const handleCancel = () => {
    setGroupName(chat.groupName || '');
    setGroupAvatar(chat.groupAvatar || '');
    setIsEditing(false);
  }

  const handleAvatarChange = () => {
    if (fileInputRef.current) {
        fileInputRef.current.click();
    }
  }

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
        const reader = new FileReader();
        reader.onload = (e) => {
            setGroupAvatar(e.target?.result as string);
        };
        reader.readAsDataURL(file);
    }
  }

  return (
    <Sheet open={isOpen} onOpenChange={onClose}>
      <SheetContent className="w-[350px] sm:w-[400px] p-0 flex flex-col">
        <SheetHeader className="p-4 border-b">
          <SheetTitle>Group Info</SheetTitle>
        </SheetHeader>
        <div className="flex flex-col items-center p-6 border-b">
            <input type="file" ref={fileInputRef} onChange={handleFileChange} className="hidden" accept="image/*" />
            <div className="relative mb-4">
                <Avatar className="w-24 h-24">
                    <AvatarImage src={groupAvatar} data-ai-hint={chat.dataAiHint}/>
                    <AvatarFallback>{groupName?.charAt(0)}</AvatarFallback>
                </Avatar>
                {isEditing && (
                     <Button size="icon" className="absolute bottom-0 right-0 rounded-full" onClick={handleAvatarChange}>
                        <Camera size={16} />
                    </Button>
                )}
            </div>

            {isEditing ? (
                 <div className="w-full flex items-center gap-2">
                    <Input value={groupName} onChange={(e) => setGroupName(e.target.value)} className="text-xl font-bold h-auto p-0 border-0 text-center focus-visible:ring-0" />
                 </div>
            ) : (
                <h2 className="text-xl font-bold">{groupName}</h2>
            )}
          
            <p className="text-sm text-muted-foreground mt-1">Group &middot; {chat.users.length} members</p>
            {isCurrentUserAdmin && !isEditing && (
                <Button variant="ghost" size="sm" className="mt-2" onClick={() => setIsEditing(true)}>
                    <PenSquare className="mr-2 h-4 w-4" /> Edit
                </Button>
            )}
             {isEditing && (
                <div className="flex gap-2 mt-4">
                    <Button variant="outline" size="sm" onClick={handleCancel}><X className="h-4 w-4" /> Cancel</Button>
                    <Button size="sm" onClick={handleSave}><Check className="h-4 w-4" /> Save</Button>
                </div>
            )}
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
            <div className="p-4 flex flex-col gap-2">
                <Button variant="outline" className="w-full text-red-500 hover:bg-red-500/10 hover:text-red-600 border-red-500/50">
                    Leave Group
                </Button>
                 {isCurrentUserAdmin && (
                      <AlertDialog>
                        <AlertDialogTrigger asChild>
                           <Button variant="destructive" className="w-full">
                                <Trash2 className="mr-2 h-4 w-4" />
                                Delete Group
                           </Button>
                        </AlertDialogTrigger>
                        <AlertDialogContent>
                          <AlertDialogHeader>
                            <AlertDialogTitle>Are you absolutely sure?</AlertDialogTitle>
                            <AlertDialogDescription>
                              This action cannot be undone. This will permanently delete the group and all its messages.
                            </AlertDialogDescription>
                          </AlertDialogHeader>
                          <AlertDialogFooter>
                            <AlertDialogCancel>Cancel</AlertDialogCancel>
                            <AlertDialogAction onClick={() => onDeleteGroup(chat.id)} className={buttonVariants({ variant: "destructive" })}>
                              Delete
                            </AlertDialogAction>
                          </AlertDialogFooter>
                        </AlertDialogContent>
                      </AlertDialog>
                )}
            </div>
        </ScrollArea>
      </SheetContent>
    </Sheet>
  );
}
