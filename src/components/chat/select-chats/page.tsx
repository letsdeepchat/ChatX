
"use client";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useRouter } from "next/navigation";
import { useEffect, useState, useContext } from "react";
import type { Chat, Message, User } from "@/lib/types";
import { ScrollArea } from "@/components/ui/scroll-area";
import Image from "next/image";
import { Checkbox } from "@/components/ui/checkbox";
import { useToast } from "@/hooks/use-toast";
import { ArrowLeft, Send } from "lucide-react";
import { useChat } from "@/context/chat-context";
import { useAuth } from "@/context/auth-context";

export default function SelectChatsPage() {
    const router = useRouter();
    const { toast } = useToast();
    const { chats, addMessageToChat } = useChat();
    const { user: currentUser } = useAuth();
    const [selectedChats, setSelectedChats] = useState<string[]>([]);
    const [messageToForward, setMessageToForward] = useState<Omit<Message, 'id' | 'timestamp' | 'sender' | 'reactions' | 'replyTo'> | null>(null);

    useEffect(() => {
        const messageJson = sessionStorage.getItem('forwardMessage');
        if (messageJson) {
            setMessageToForward(JSON.parse(messageJson));
        } else {
            toast({
                title: "No message to forward",
                description: "Please select a message to forward first.",
                variant: "destructive"
            });
            router.back();
        }
    }, [router, toast]);

    const handleToggleChat = (chatId: string) => {
        setSelectedChats(prev =>
            prev.includes(chatId)
                ? prev.filter(id => id !== chatId)
                : [...prev, chatId]
        );
    }

    const getChatDetails = (chat: Chat) => {
        const otherUser = chat.users.find((u) => u.id !== currentUser?.uid);
        return {
            name: chat.isGroup ? chat.groupName : otherUser?.name,
            avatar: chat.isGroup ? chat.groupAvatar : otherUser?.avatar,
            aiHint: chat.isGroup ? chat.dataAiHint : otherUser?.dataAiHint,
        };
    };

    const handleForward = () => {
        if (!messageToForward || selectedChats.length === 0 || !currentUser) return;
        
        const forwardedMessage: Omit<Message, 'id'> = {
            ...messageToForward,
            sender: {
                id: currentUser.uid,
                name: currentUser.displayName || 'You',
                avatar: currentUser.photoURL || '',
            },
            timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        };

        selectedChats.forEach(chatId => {
            addMessageToChat(chatId, { ...forwardedMessage, id: `msg${Date.now()}-${chatId}` });
        });

        toast({
            title: `Message forwarded to ${selectedChats.length} chat(s).`,
        });

        sessionStorage.removeItem('forwardMessage');
        router.push('/');
    }

  return (
    <div className="flex items-center justify-center min-h-screen bg-background">
      <Card className="w-full max-w-sm h-[80vh] flex flex-col">
        <CardHeader className="flex flex-row items-center gap-4">
          <Button variant="ghost" size="icon" onClick={() => router.back()}>
            <ArrowLeft />
          </Button>
          <div>
            <CardTitle>Forward to...</CardTitle>
          </div>
        </CardHeader>
        <CardContent className="flex-1 overflow-hidden p-0">
          <ScrollArea className="h-full">
            <ul className="flex flex-col gap-1 p-2">
                {chats.map(chat => {
                    const details = getChatDetails(chat);
                    return (
                        <li key={chat.id}>
                            <div
                                onClick={() => handleToggleChat(chat.id)}
                                className="flex items-center w-full p-2 rounded-lg gap-4 transition-colors hover:bg-muted cursor-pointer"
                            >
                                <Image
                                    src={details.avatar || ""}
                                    alt={details.name || "avatar"}
                                    width={48}
                                    height={48}
                                    className="rounded-full"
                                    data-ai-hint={details.aiHint}
                                />
                                <div className="flex-1 text-left overflow-hidden">
                                     <p className="font-semibold truncate text-sm">{details.name}</p>
                                </div>
                                <Checkbox
                                    checked={selectedChats.includes(chat.id)}
                                    onCheckedChange={() => handleToggleChat(chat.id)}
                                />
                            </div>
                        </li>
                    )
                })}
            </ul>
          </ScrollArea>
        </CardContent>
        <div className="p-4 mt-auto">
            <Button 
                className="w-full" 
                disabled={selectedChats.length === 0}
                onClick={handleForward}
            >
                <Send className="mr-2 h-4 w-4" />
                Forward
            </Button>
        </div>
      </Card>
    </div>
  );
}
