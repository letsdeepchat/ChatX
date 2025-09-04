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
import { getAssistantResponse } from "@/app/actions";


interface ChatProps {
  chats: ChatType[];
}

function ChatLayout({ chats: initialChats }: ChatProps) {
  const [chats, setChats] = React.useState<ChatType[]>(initialChats);
  const [selectedChat, setSelectedChat] = React.useState<ChatType>(chats.find(c => c.id === 'ai-chat') || chats[0]);
  const { setOpenMobile } = useSidebar();
  const currentUser = users.find(u => u.id === 'user1')!;
  const aiUser = users.find(u => u.id === 'ai')!;
  const [isAiResponding, setIsAiResponding] = React.useState(false);

  const handleSelectChat = (chat: ChatType) => {
    setSelectedChat(chat);
    setOpenMobile(false); // Close sidebar on mobile after selection
  };

  const addMessageToChat = (chatId: string, message: Message) => {
    setChats(prevChats => {
      const newChats = prevChats.map(c => {
        if (c.id === chatId) {
          const newMessages = [...c.messages, message];
          const updatedChat = { ...c, messages: newMessages };
          // If this is the currently selected chat, update its state too
          if (selectedChat.id === chatId) {
            setSelectedChat(updatedChat);
          }
          return updatedChat;
        }
        return c;
      });
       // Move the updated chat to the top of the list
      const updatedChatIndex = newChats.findIndex(c => c.id === chatId);
      const updatedChat = newChats.splice(updatedChatIndex, 1)[0];
      return [updatedChat, ...newChats];
    });
  }

  const handleSendMessage = async (newMessageText: string) => {
    if (!selectedChat) return;

    const newMessage: Message = {
      id: `msg${Date.now()}`,
      sender: currentUser,
      text: newMessageText,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    };

    addMessageToChat(selectedChat.id, newMessage);

    // If chatting with AI, get a response
    const isAiChat = selectedChat.users.some(u => u.id === 'ai');
    if (isAiChat) {
      setIsAiResponding(true);
      
      const currentChat = chats.find(c => c.id === selectedChat.id)!;
      // We need to get the latest messages, including the one we just added
      const updatedMessages = [...currentChat.messages, newMessage];

      const history = updatedMessages.map(m => ({
        role: m.sender.id === 'ai' ? 'model' : 'user',
        content: m.text,
      }));

      const formData = new FormData();
      formData.append('history', JSON.stringify(history));
      
      try {
        const result = await getAssistantResponse(formData);
        
        if (result.response) {
          const aiResponse: Message = {
            id: `msg${Date.now() + 1}`,
            sender: aiUser,
            text: result.response,
            timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
          };
          addMessageToChat(selectedChat.id, aiResponse);
        }
      } catch (error) {
        console.error("Failed to get AI response", error);
         const errorResponse: Message = {
            id: `msg${Date.now() + 1}`,
            sender: aiUser,
            text: "I'm having trouble connecting right now. Please try again in a moment.",
            timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
          };
        addMessageToChat(selectedChat.id, errorResponse);
      } finally {
        setIsAiResponding(false);
      }
    }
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


  const activeChat = chats.find(chat => chat.id === selectedChat?.id);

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
          {selectedChat ? (
            <>
              <ChatTopbar selectedChat={selectedChat} />
              <MessageList
                messages={activeChat?.messages || []}
                selectedChat={activeChat!}
                currentUser={currentUser}
                isAiResponding={isAiResponding}
                onUpdateReaction={handleUpdateReaction}
                onPinMessage={handlePinMessage}
              />
              <ChatBottombar onSendMessage={handleSendMessage} />
            </>
          ) : (
            <div className="flex flex-1 items-center justify-center text-muted-foreground">
              Select a chat to start messaging
            </div>
          )}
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
