"use client";

import * as React from "react";
import {
  SidebarProvider,
  Sidebar,
  SidebarContent,
  SidebarInset,
  useSidebar,
} from "@/components/ui/sidebar";
import type { Chat as ChatType } from "@/lib/types";
import { ChatList } from "./chat-list";
import { MessageList } from "./message-list";
import { ChatTopbar } from "./chat-topbar";
import { ChatBottombar } from "./chat-bottombar";

interface ChatProps {
  chats: ChatType[];
}

function ChatLayout({ chats }: ChatProps) {
  const [selectedChat, setSelectedChat] = React.useState<ChatType>(chats[0]);
  const { setOpenMobile } = useSidebar();

  const handleSelectChat = (chat: ChatType) => {
    setSelectedChat(chat);
    setOpenMobile(false); // Close sidebar on mobile after selection
  };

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
          <MessageList
            messages={selectedChat.messages}
            selectedChat={selectedChat}
          />
          <ChatBottombar selectedChat={selectedChat} />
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
