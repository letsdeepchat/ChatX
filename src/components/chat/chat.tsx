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
        // Create a new messages array with the new message
        const newMessages = [...chat.messages, newMessage];
        // Create a new chat object with the updated messages
        const updatedChat = { ...chat, messages: newMessages };
        // Update the selected chat state as well
        setSelectedChat(updatedChat);
        return updatedChat;
      }
      return chat;
    });

    setChats(updatedChats);
  };
  
  const handlePinMessage = (message: Message) => {
    const updatedChats = chats.map((chat) => {
      if (chat.id === selectedChat.id) {
        const newPinnedMessage = chat.pinnedMessage?.id === message.id ? undefined : message;
        const updatedChat = {
           ...chat, 
           pinnedMessage: newPinnedMessage,
           messages: chat.messages.map(m => ({...m, isPinned: m.id === newPinnedMessage?.id}))
          };
        setSelectedChat(updatedChat);
        return updatedChat;
      }
      return chat;
    });
    setChats(updatedChats);
  };

  const handleUpdateReaction = (messageId: string, emoji: string) => {
    const updatedChats = chats.map((chat) => {
      if (chat.id === selectedChat.id) {
        const updatedMessages = chat.messages.map((msg) => {
          if (msg.id === messageId) {
            const existingReaction = msg.reactions?.find((r) => r.emoji === emoji);
            let newReactions;
            if (existingReaction) {
              const userHasReacted = existingReaction.users.some(u => u.id === currentUser.id);
              if (userHasReacted) {
                // Remove user from reaction
                newReactions = msg.reactions?.map(r => 
                  r.emoji === emoji 
                  ? { ...r, users: r.users.filter(u => u.id !== currentUser.id) }
                  : r
                ).filter(r => r.users.length > 0);
              } else {
                // Add user to reaction
                newReactions = msg.reactions?.map(r => 
                  r.emoji === emoji 
                  ? { ...r, users: [...r.users, {id: currentUser.id, name: currentUser.name}] }
                  : r
                );
              }
            } else {
              // Add new reaction
              const newReaction = { emoji, users: [{id: currentUser.id, name: currentUser.name}] };
              newReactions = [...(msg.reactions || []), newReaction];
            }
            return { ...msg, reactions: newReactions };
          }
          return msg;
        });
        const updatedChat = { ...chat, messages: updatedMessages };
        setSelectedChat(updatedChat);
        return updatedChat;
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
              currentUser={currentUser}
              onUpdateReaction={handleUpdateReaction}
              onPinMessage={handlePinMessage}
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
  const [fontSize, setFontSize] = React.useState(14);

  React.useEffect(() => {
    document.documentElement.style.setProperty('--font-size-base', `${fontSize}px`);
  }, [fontSize]);

  return (
    <SidebarProvider defaultOpen>
      <div className="bg-background w-full h-full flex">
        <ChatLayout chats={chats} />
      </div>
    </SidebarProvider>
  );
}
