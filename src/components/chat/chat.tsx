"use client";

import * as React from "react";
import {
  SidebarProvider,
  Sidebar,
  SidebarContent,
  SidebarInset,
  useSidebar,
} from "@/components/ui/sidebar";
import type { Chat as ChatType, Message, User } from "@/lib/types";
import { ChatList } from "./chat-list";
import { MessageList } from "./message-list";
import { ChatTopbar } from "./chat-topbar";
import { ChatBottombar } from "./chat-bottombar";
import { users } from "@/lib/data";


interface ChatProps {
  chats: ChatType[];
}

function ChatLayout({ chats: initialChats }: ChatProps) {
  const [chats, setChats] = React.useState<ChatType[]>(initialChats);
  const [selectedChat, setSelectedChat] = React.useState<ChatType>(chats[0]);
  const { setOpenMobile } = useSidebar();
  const currentUser = users.find(u => u.id === 'user1')!;

  const handleSelectChat = (chat: ChatType) => {
    setSelectedChat(chat);
    setOpenMobile(false); // Close sidebar on mobile after selection
  };

  const handleSendMessage = (newMessageText: string) => {
    const newMessage: Message = {
      id: `msg${Date.now()}`,
      sender: currentUser,
      text: newMessageText,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    };

    const updatedChats = chats.map(chat => {
      if (chat.id === selectedChat.id) {
        return {
          ...chat,
          messages: [...chat.messages, newMessage]
        };
      }
      return chat;
    });

    setChats(updatedChats);
  };

  const activeChat = chats.find(chat => chat.id === selectedChat.id);

  return (
    <>
      <Sidebar>
        <SidebarContent>
          <ChatList
            chats={chats}
            selectedChat={selectedChat}
            onSelectChat={handleSelectChat}
          />
        </SidebarContent>
      </Sidebar>
      <SidebarInset>
        <div className="flex flex-col h-full w-full">
          <ChatTopbar selectedChat={selectedChat} />
          {activeChat ? (
            <MessageList
              messages={activeChat.messages}
              selectedChat={activeChat}
            />
          ) : (
             <div className="flex-1" />
          )}
          <ChatBottombar onSendMessage={handleSendMessage} />
        </div>
      </SidebarInset>
    </>
  );
}

export function Chat({ chats }: ChatProps) {
  return (
    <SidebarProvider defaultOpen>
      <div className="bg-background w-full h-full flex">
        <ChatLayout chats={chats} />
      </div>
    </SidebarProvider>
  );
}
