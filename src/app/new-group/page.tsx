
"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { ScrollArea } from "@/components/ui/scroll-area";
import { users as allUsers } from "@/lib/data";
import type { User } from "@/lib/types";
import { useAuth } from "@/context/auth-context";
import { useChat } from "@/context/chat-context";
import Image from "next/image";
import { Checkbox } from "@/components/ui/checkbox";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";

export default function NewGroupPage() {
    const router = useRouter();
    const { user: currentUser } = useAuth();
    const { addChat, setSelectedChat } = useChat();
    const [groupName, setGroupName] = useState("");
    const [selectedUsers, setSelectedUsers] = useState<User[]>([]);
    const [error, setError] = useState("");

    const availableUsers = allUsers.filter(u => u.id !== currentUser?.uid && u.id !== 'ai');

    const handleToggleUser = (user: User) => {
        setSelectedUsers(prev => 
            prev.find(u => u.id === user.id)
                ? prev.filter(u => u.id !== user.id)
                : [...prev, user]
        );
    };

    const handleCreateGroup = () => {
        if (!groupName.trim()) {
            setError("Group name is required.");
            return;
        }
        if (selectedUsers.length === 0) {
            setError("You must select at least one member.");
            return;
        }
        if (!currentUser) {
             setError("You must be logged in to create a group.");
            return;
        }
        setError("");

        const currentUserInGroupFormat = allUsers.find(u => u.id === 'user1')!; // Using the mock user for now
        const newGroup = {
            id: `group-${Date.now()}`,
            isGroup: true,
            groupName,
            groupAvatar: `https://picsum.photos/seed/${groupName.replace(/\s/g, '-')}/40/40`,
            dataAiHint: 'group logo',
            users: [{...currentUserInGroupFormat, role: 'Admin' as const}, ...selectedUsers.map(u => ({...u, role: 'Member' as const}))],
            admins: [currentUserInGroupFormat.id],
            messages: [{
                id: `msg-${Date.now()}`,
                sender: currentUserInGroupFormat,
                text: `${currentUserInGroupFormat.name} created the group "${groupName}"`,
                timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
            }],
            unreadCount: 0,
        };

        addChat(newGroup);
        setSelectedChat(newGroup);
        router.push("/");
    }

  return (
    <div className="flex items-center justify-center min-h-screen bg-background">
      <Card className="w-full max-w-md">
        <CardHeader>
          <CardTitle>Create a New Group</CardTitle>
          <CardDescription>Select members and give your group a name.</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
            <div>
                <Label htmlFor="group-name">Group Name</Label>
                <Input 
                    id="group-name"
                    placeholder="Enter group name"
                    value={groupName}
                    onChange={(e) => setGroupName(e.target.value)}
                />
            </div>
            <div>
                <Label>Select Members</Label>
                <ScrollArea className="h-64 border rounded-md">
                    <div className="p-4 space-y-2">
                        {availableUsers.map(user => (
                            <div key={user.id} className="flex items-center justify-between p-2 rounded-md hover:bg-muted">
                                <div className="flex items-center gap-3">
                                     <Avatar className="w-10 h-10">
                                        <AvatarImage src={user.avatar} data-ai-hint={user.dataAiHint}/>
                                        <AvatarFallback>{user.name.charAt(0)}</AvatarFallback>
                                    </Avatar>
                                    <span>{user.name}</span>
                                </div>
                                <Checkbox 
                                    checked={selectedUsers.some(su => su.id === user.id)}
                                    onCheckedChange={() => handleToggleUser(user)}
                                />
                            </div>
                        ))}
                    </div>
                </ScrollArea>
            </div>
            {error && <p className="text-sm text-destructive">{error}</p>}
           <div className="flex justify-end gap-2">
             <Button variant="outline" onClick={() => router.back()}>Cancel</Button>
             <Button onClick={handleCreateGroup}>Create Group</Button>
           </div>
        </CardContent>
      </Card>
    </div>
  );
}
