
"use client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ScrollArea } from "@/components/ui/scroll-area";
import { ArrowLeft, Search, Users, UserPlus } from "lucide-react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { useState } from "react";
import type { User } from "@/lib/types";
import { useAuth } from "@/context/auth-context";

interface NewChatViewProps {
  onBack: () => void;
  onSelectUser: (user: User) => void;
  allUsers: User[];
  frequentlyContacted: User[];
}

export function NewChatView({ onBack, onSelectUser, allUsers, frequentlyContacted }: NewChatViewProps) {
    const router = useRouter();
    const [searchQuery, setSearchQuery] = useState("");
    const { user } = useAuth();

    const filteredUsers = allUsers.filter(u => 
        u.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        (u.username && u.username.toLowerCase().includes(searchQuery.toLowerCase())) &&
        u.id !== user?.uid
    );

  return (
    <div className="h-full flex flex-col bg-card border-r">
      <div className="p-4 border-b bg-background sticky top-0 z-10">
        <div className="flex items-center gap-4 mb-4">
          <Button variant="ghost" size="icon" className="h-9 w-9" onClick={onBack}>
            <ArrowLeft />
          </Button>
          <h2 className="text-xl font-bold">New Chat</h2>
        </div>
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" size={20} />
          <Input
            placeholder="Search name or number"
            className="pl-10 bg-card h-9 rounded-full"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
        </div>
      </div>
      <ScrollArea className="flex-1">
        <ul className="flex flex-col gap-1 p-2">
           <li
             onClick={() => router.push('/new-group')}
             className="flex items-center w-full p-2 rounded-lg gap-4 transition-colors hover:bg-muted cursor-pointer"
           >
                <div className="w-12 h-12 rounded-full bg-primary flex items-center justify-center">
                    <Users className="text-primary-foreground" />
                </div>
                <p className="font-semibold text-sm">New group</p>
           </li>
            <li
             onClick={() => router.push('/new-contact')}
             className="flex items-center w-full p-2 rounded-lg gap-4 transition-colors hover:bg-muted cursor-pointer"
           >
                <div className="w-12 h-12 rounded-full bg-primary flex items-center justify-center">
                    <UserPlus className="text-primary-foreground" />
                </div>
                <p className="font-semibold text-sm">New contact</p>
           </li>
        </ul>
        <div className="p-2">
            <h3 className="text-sm font-semibold text-muted-foreground px-2 py-1">FREQUENTLY CONTACTED</h3>
            <ul>
                {frequentlyContacted.map(user => (
                    <li key={user.id}>
                        <div onClick={() => onSelectUser(user)} className="flex items-center w-full p-2 rounded-lg gap-4 transition-colors hover:bg-muted cursor-pointer">
                            <Image src={user.avatar} alt={user.name} width={48} height={48} className="rounded-full" data-ai-hint={user.dataAiHint}/>
                            <p className="font-semibold text-sm">{user.name}</p>
                        </div>
                    </li>
                ))}
            </ul>
        </div>
         <div className="p-2">
            <h3 className="text-sm font-semibold text-muted-foreground px-2 py-1">ALL CONTACTS</h3>
            <ul>
                {filteredUsers.map(user => (
                    <li key={user.id}>
                        <div onClick={() => onSelectUser(user)} className="flex items-center w-full p-2 rounded-lg gap-4 transition-colors hover:bg-muted cursor-pointer">
                            <Image src={user.avatar} alt={user.name} width={48} height={48} className="rounded-full" data-ai-hint={user.dataAiHint}/>
                            <p className="font-semibold text-sm">{user.name}</p>
                        </div>
                    </li>
                ))}
            </ul>
        </div>
      </ScrollArea>
    </div>
  );
}
