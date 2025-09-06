
"use client";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { useRouter } from "next/navigation";
import { useState, useRef } from "react";
import type { User, Chat } from "@/lib/types";
import { users } from "@/lib/data";
import { useAuth } from "@/context/auth-context";
import { Input } from "@/components/ui/input";
import { Search, ArrowLeft, ArrowRight, Camera } from "lucide-react";
import Image from "next/image";
import { Checkbox } from "@/components/ui/checkbox";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { useChat } from "@/context/chat-context";
import { useToast } from "@/hooks/use-toast";

export default function NewGroupPage() {
    const router = useRouter();
    const { user: currentUser } = useAuth();
    const { setChats, setSelectedChat } = useChat();
    const { toast } = useToast();
    const fileInputRef = useRef<HTMLInputElement>(null);

    const [step, setStep] = useState(1);
    const [selectedUsers, setSelectedUsers] = useState<User[]>([]);
    const [searchQuery, setSearchQuery] = useState("");
    const [groupName, setGroupName] = useState("");
    const [groupAvatar, setGroupAvatar] = useState("https://picsum.photos/seed/group-avatar/200/200");

    const contacts = users.filter(u => u.id !== currentUser?.uid && u.id !== 'ai');
    
    const filteredContacts = contacts.filter(c => 
        c.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        c.username?.toLowerCase().includes(searchQuery.toLowerCase())
    );

    const handleToggleUser = (user: User) => {
        setSelectedUsers(prev =>
            prev.some(u => u.id === user.id)
                ? prev.filter(u => u.id !== user.id)
                : [...prev, user]
        );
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


    const handleCreateGroup = () => {
        if (groupName.trim() && selectedUsers.length > 0 && currentUser) {
            const newGroupChat: Chat = {
                id: `group-chat-${Date.now()}`,
                isGroup: true,
                groupName: groupName.trim(),
                groupAvatar: groupAvatar,
                users: [
                    { id: currentUser.uid, name: currentUser.displayName || 'You', avatar: currentUser.photoURL || '', role: 'Admin' },
                     ...selectedUsers.map(u => ({...u, role: 'Member'}))
                ],
                admins: [currentUser.uid],
                messages: [
                    {
                        id: `msg-${Date.now()}`,
                        sender: { id: 'system', name: 'System', avatar: '' },
                        text: `${currentUser.displayName || 'You'} created the group "${groupName.trim()}"`,
                        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
                    }
                ],
            };
            
            setChats(prev => [newGroupChat, ...prev]);
            setSelectedChat(newGroupChat);
            router.push('/');
        }
    }


  if (step === 2) {
    return (
        <div className="flex items-center justify-center min-h-screen bg-background">
            <Card className="w-full max-w-sm">
                <CardHeader>
                    <div className="flex items-center gap-4">
                         <Button variant="ghost" size="icon" onClick={() => setStep(1)}>
                            <ArrowLeft />
                        </Button>
                        <div>
                             <CardTitle>New Group</CardTitle>
                             <CardDescription>Set group name and icon</CardDescription>
                        </div>
                    </div>
                </CardHeader>
                <CardContent className="space-y-4">
                    <input type="file" ref={fileInputRef} onChange={handleFileChange} className="hidden" accept="image/*" />
                    <div className="flex items-center gap-4">
                         <div className="relative">
                            <Avatar className="w-20 h-20">
                                <AvatarImage src={groupAvatar} data-ai-hint="group icon"/>
                                <AvatarFallback>{groupName.charAt(0) || 'G'}</AvatarFallback>
                            </Avatar>
                            <Button size="icon" className="absolute bottom-0 right-0 rounded-full" onClick={handleAvatarChange}>
                                <Camera size={16} />
                            </Button>
                        </div>
                        <Input 
                            placeholder="Group name" 
                            value={groupName}
                            onChange={(e) => setGroupName(e.target.value)}
                        />
                    </div>
                     <p className="text-sm text-muted-foreground">Members: {selectedUsers.map(u => u.name).join(', ')}</p>

                    <Button className="w-full" onClick={handleCreateGroup} disabled={!groupName.trim()}>Create Group</Button>
                </CardContent>
            </Card>
        </div>
    )
  }

  return (
    <div className="flex items-center justify-center min-h-screen bg-background">
      <Card className="w-full max-w-sm h-[80vh] flex flex-col relative">
        <CardHeader className="sticky top-0 bg-card z-10">
          <div className="flex items-center gap-4 mb-4">
            <Button variant="ghost" size="icon" onClick={() => router.back()}>
              <ArrowLeft />
            </Button>
            <div>
              <CardTitle>Add group members</CardTitle>
              <CardDescription>Select contacts to add.</CardDescription>
            </div>
          </div>
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" size={20} />
            <Input
              placeholder="Search contacts"
              className="pl-10 bg-background h-9 rounded-md"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>
        </CardHeader>
        <CardContent className="flex-1 overflow-hidden p-0">
          <ScrollArea className="h-full">
            <ul className="flex flex-col gap-1 p-2">
                {filteredContacts.map(contact => (
                    <li key={contact.id}>
                        <div
                            onClick={() => handleToggleUser(contact)}
                            className="flex items-center w-full p-2 rounded-lg gap-4 transition-colors hover:bg-muted cursor-pointer"
                        >
                            <Image
                                src={contact.avatar || ""}
                                alt={contact.name || "avatar"}
                                width={48}
                                height={48}
                                className="rounded-full"
                                data-ai-hint={contact.dataAiHint}
                            />
                            <div className="flex-1 text-left overflow-hidden">
                                 <p className="font-semibold truncate text-sm">{contact.name}</p>
                            </div>
                            <Checkbox
                                checked={selectedUsers.some(u => u.id === contact.id)}
                                onCheckedChange={() => handleToggleUser(contact)}
                            />
                        </div>
                    </li>
                ))}
            </ul>
          </ScrollArea>
        </CardContent>
         {selectedUsers.length > 0 && (
            <div className="absolute bottom-6 right-6">
                <Button size="icon" className="rounded-full w-14 h-14 shadow-lg" onClick={() => setStep(2)}>
                    <ArrowRight />
                </Button>
            </div>
         )}
      </Card>
    </div>
  );
}
