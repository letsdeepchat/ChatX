
"use client";

import * as React from "react";
import { useMemo } from "react";
import type { Chat as ChatType, Message, User, Attachment } from "@/lib/types";
import { ChatList } from "./chat-list";
import { MessageList } from "./message-list";
import { ChatTopbar } from "./chat-topbar";
import { ChatBottombar } from "./chat-bottombar";
import { getAssistantResponse, getAudioAction, getLinkPreviewAction } from "@/app/actions";
import { useToast } from "@/hooks/use-toast";
import { GroupInfoPanel } from "./group-info-panel";
import { UserInfoPanel } from "./user-info-panel";
import { cn } from "@/lib/utils";
import { useChat } from "@/context/chat-context";
import { MessageInfoPanel } from "./message-info-panel";
import { useRouter } from "next/navigation";
import { useAuth } from "@/context/auth-context";
import { users as initialUsers } from "@/lib/data";

const URL_REGEX = /https?:\/\/[^\s/$.?#].[^\s]*/gi;

interface ChatViewProps {
  isSidebarOpen: boolean;
  toggleSidebar: () => void;
}

const ChatLayout = React.forwardRef<
  { selectAiChat: () => void },
  ChatViewProps
>(({ isSidebarOpen, toggleSidebar }, ref) => {
  const { 
    chats,
    setChats, 
    selectedChat, 
    setSelectedChat,
    addMessageToChat,
    updateGroupDetails,
    deleteChat
  } = useChat();

  const { user: currentUser } = useAuth();
  const { users, aiUser } = useMemo(() => {
    const allUsers = [...initialUsers];
    const aiUser = allUsers.find(u => u.id === 'ai');
    return { users: allUsers, aiUser };
  }, []);

  const [isAiResponding, setIsAiResponding] = React.useState(false);
  const [isGroupInfoPanelOpen, setIsGroupInfoPanelOpen] = React.useState(false);
  const [isUserInfoPanelOpen, setIsUserInfoPanelOpen] = React.useState(false);
  const [isMessageInfoPanelOpen, setIsMessageInfoPanelOpen] = React.useState(false);
  const [selectedMessageForInfo, setSelectedMessageForInfo] = React.useState<Message | null>(null);
  const [isChatListOpen, setIsChatListOpen] = React.useState(true);
  const [replyTo, setReplyTo] = React.useState<Message | null>(null);
  
  const [isSelectionMode, setIsSelectionMode] = React.useState(false);
  const [selectedMessages, setSelectedMessages] = React.useState<Message[]>([]);


  const { toast } = useToast();
  const router = useRouter();


  React.useImperativeHandle(ref, () => ({
    selectAiChat: () => {
      const aiChat = chats.find(c => c.id === 'ai-chat');
      if (aiChat) {
        setSelectedChat(aiChat);
      }
    }
  }));

  const handleSelectChat = (chat: ChatType) => {
    setSelectedChat(chat);
    setIsGroupInfoPanelOpen(false);
    setIsUserInfoPanelOpen(false);
    setIsMessageInfoPanelOpen(false);
    if (!isChatListOpen && window.innerWidth < 768) { // Example breakpoint
        setIsChatListOpen(false);
    }
  };
  
  const handleCreateChat = (user: User) => {
    if (!currentUser) return;
    // Check if a chat with this user already exists
    const existingChat = chats.find(chat => !chat.isGroup && chat.users.some(u => u.id === user.id));
    if (existingChat) {
      setSelectedChat(existingChat);
      return;
    }
    
    const currentUserForChat: User = {
        id: currentUser.uid,
        name: currentUser.displayName || 'You',
        avatar: currentUser.photoURL || '',
    };
    
    // Create a new chat
    const newChat: ChatType = {
      id: `chat${Date.now()}`,
      users: [currentUserForChat, user],
      messages: [],
      isGroup: false,
    };
    
    setChats(prev => [newChat, ...prev]);
    setSelectedChat(newChat);
  }

  const handleSendMessage = async (newMessageText: string, isVoiceMessage?: boolean, attachment?: Attachment) => {
    if (!selectedChat || !currentUser) return;

    let audioSrc: string | undefined = undefined;
    let textToSend = newMessageText;

    if (isVoiceMessage) {
        const textForAudio = newMessageText.trim() || "Voice message";
        const { audio, error } = await getAudioAction(textForAudio);
        if (audio) {
            audioSrc = audio;
        } else {
            console.error("Failed to generate audio:", error);
            toast({
                title: "Audio Failed",
                description: error || "Could not generate voice for the message.",
                variant: "destructive"
            });
            // If audio fails, we can still send the text message if it exists.
            if (!textToSend.trim()) {
                textToSend = "Voice message failed to generate.";
            }
        }
    }
    
    // Link Preview Logic
    const urls = newMessageText.match(URL_REGEX);
    let linkPreviewData;
    if (urls && urls.length > 0) {
      const { preview, error } = await getLinkPreviewAction(urls[0]);
      if (preview) {
        linkPreviewData = { ...preview, url: urls[0] };
      } else if (error) {
         console.warn("Failed to generate link preview:", error);
         // Don't bother user with a toast for link preview failure, just log it.
      }
    }

    const sender: User = {
        id: currentUser.uid,
        name: currentUser.displayName || 'You',
        avatar: currentUser.photoURL || '',
    };

    const newMessage: Message = {
      id: `msg${Date.now()}`,
      sender: sender,
      text: textToSend,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      audioSrc,
      linkPreview: linkPreviewData,
      attachment: attachment ? { name: attachment.name, type: attachment.type, url: attachment.url, size: attachment.size } : undefined,
      replyTo: replyTo ? { ...replyTo, text: replyTo.text.length > 100 ? `${replyTo.text.substring(0,100)}...` : replyTo.text } : undefined,
    };

    addMessageToChat(selectedChat.id, newMessage);
    setReplyTo(null);

    const isAiChat = selectedChat.users.some(u => u.id === 'ai');
    if (isAiChat && !attachment && aiUser) {
      setIsAiResponding(true);
      
      const currentChat = chats.find(c => c.id === selectedChat.id)!;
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
    if (!selectedChat) return;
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
    if (!currentUser) return;
    const updatedChats = chats.map((chat) => {
      if (chat.id === selectedChat?.id) {
        const updatedMessages = chat.messages.map((msg) => {
          if (msg.id === messageId) {
            const existingReaction = msg.reactions?.find((r) => r.emoji === emoji);
            let newReactions;
            if (existingReaction) {
              const userHasReacted = existingReaction.users.some(u => u.id === currentUser.uid);
              if (userHasReacted) {
                newReactions = msg.reactions?.map(r => 
                  r.emoji === emoji 
                  ? { ...r, users: r.users.filter(u => u.id !== currentUser.uid) }
                  : r
                ).filter(r => r.users.length > 0);
              } else {
                newReactions = msg.reactions?.map(r => 
                  r.emoji === emoji 
                  ? { ...r, users: [...r.users, {id: currentUser.uid, name: currentUser.displayName || 'You'}] }
                  : r
                );
              }
            } else {
              const newReaction = { emoji, users: [{id: currentUser.uid, name: currentUser.displayName || 'You'}] };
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

  const handleDeleteMessage = (messageId: string) => {
     if (!selectedChat) return;
    const updatedChats = chats.map((chat) => {
      if (chat.id === selectedChat.id) {
        const updatedMessages = chat.messages.filter((msg) => msg.id !== messageId);
        const updatedChat = { ...chat, messages: updatedMessages };
        setSelectedChat(updatedChat);
        return updatedChat;
      }
      return chat;
    });
    setChats(updatedChats);
  };

  const handleBookmarkMessage = (messageId: string) => {
    if (!selectedChat) return;
    const updatedChats = chats.map((chat) => {
      if (chat.id === selectedChat.id) {
        const updatedMessages = chat.messages.map((msg) => {
          if (msg.id === messageId) {
            return { ...msg, isBookmarked: !msg.isBookmarked };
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
  
  const handleMemberAction = (userId: string, action: 'remove' | 'mute') => {
    if (!selectedChat || !selectedChat.isGroup) return;

    if (action === 'remove') {
      const updatedChats = chats.map(chat => {
        if (chat.id === selectedChat.id) {
          const updatedUsers = chat.users.filter(u => u.id !== userId);
          const updatedChat = { ...chat, users: updatedUsers };
          setSelectedChat(updatedChat);
          return updatedChat;
        }
        return chat;
      });
      setChats(updatedChats);
       toast({ title: "Member removed", description: `The user has been removed from the group.` });
    }
    
    if (action === 'mute') {
       toast({ title: "Mute", description: `This feature is coming soon!` });
    }

  };
  
   const handleDeleteGroup = (chatId: string) => {
    deleteChat(chatId);
    toast({
        title: "Group Deleted",
        description: "The group has been permanently deleted.",
    });
  }

  const handleShowMessageInfo = (message: Message) => {
    setSelectedMessageForInfo(message);
    setIsMessageInfoPanelOpen(true);
  }

  const handleSelectMessage = (message: Message) => {
    setSelectedMessages(prev => {
        const isSelected = prev.some(m => m.id === message.id);
        if (isSelected) {
            const newSelected = prev.filter(m => m.id !== message.id);
            if (newSelected.length === 0) {
                setIsSelectionMode(false);
            }
            return newSelected;
        } else {
            return [...prev, message];
        }
    });
  }

  const handleStartSelection = (message: Message) => {
    setIsSelectionMode(true);
    setSelectedMessages([message]);
  }

  const handleCancelSelection = () => {
    setIsSelectionMode(false);
    setSelectedMessages([]);
  }

  const handleDeleteSelected = () => {
    if (!selectedChat) return;

    const selectedIds = selectedMessages.map(m => m.id);
    const updatedChats = chats.map(chat => {
      if (chat.id === selectedChat.id) {
        const updatedMessages = chat.messages.filter(msg => !selectedIds.includes(msg.id));
        const updatedChat = { ...chat, messages: updatedMessages };
        setSelectedChat(updatedChat);
        return updatedChat;
      }
      return chat;
    });
    setChats(updatedChats);
    handleCancelSelection();
  }

  const handleForwardSelected = () => {
      const messageToForward = selectedMessages.map(m => m.text).join('\n\n');
      sessionStorage.setItem('forwardMessage', JSON.stringify({ text: messageToForward }));
      router.push('/select-chats');
      handleCancelSelection();
  }
  
  const handleSetReminder = (messageId: string, reminder: Date) => {
    if (!selectedChat) return;
    const updatedChats = chats.map((chat) => {
      if (chat.id === selectedChat.id) {
        const updatedMessages = chat.messages.map((msg) => {
          if (msg.id === messageId) {
            return { ...msg, reminder: reminder.toISOString() };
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
  }

  const activeChat = chats.find(chat => chat.id === selectedChat?.id);
  const otherUser = activeChat?.users.find(u => u.id !== currentUser?.uid);

  return (
    <div className="flex h-full w-full">
      <div className={cn(
        "w-1/4 min-w-[300px] max-w-[400px] transition-all duration-300 ease-in-out",
        !isChatListOpen && "-ml-[400px]"
      )}>
        <ChatList
          chats={chats}
          selectedChat={selectedChat}
          onSelectChat={handleSelectChat}
          onCreateChat={handleCreateChat}
          onToggleSidebar={() => setIsChatListOpen(!isChatListOpen)}
          isSidebarOpen={isSidebarOpen}
          toggleSidebar={toggleSidebar}
        />
      </div>
      <div className="flex flex-col flex-1 h-full">
        {selectedChat && activeChat && currentUser ? (
          <>
            <ChatTopbar 
                selectedChat={selectedChat}
                onUserInfoClick={() => setIsUserInfoPanelOpen(true)}
                onGroupInfoClick={() => setIsGroupInfoPanelOpen(true)}
                onToggleChatList={() => setIsChatListOpen(!isChatListOpen)}
                isChatListOpen={isChatListOpen}
            />
            <div className="flex-1 flex overflow-hidden">
                <div className="flex-1 flex flex-col">
                    <MessageList
                        messages={activeChat.messages}
                        selectedChat={activeChat}
                        currentUser={{
                            id: currentUser.uid,
                            name: currentUser.displayName || 'You',
                            avatar: currentUser.photoURL || '',
                        }}
                        isAiResponding={isAiResponding}
                        onUpdateReaction={handleUpdateReaction}
                        onPinMessage={handlePinMessage}
                        onDeleteMessage={handleDeleteMessage}
                        onReplyMessage={setReplyTo}
                        onBookmarkMessage={handleBookmarkMessage}
                        onShowMessageInfo={handleShowMessageInfo}
                        isSelectionMode={isSelectionMode}
                        selectedMessages={selectedMessages}
                        onSelectMessage={handleSelectMessage}
                        onStartSelection={handleStartSelection}
                        onSetReminder={handleSetReminder}
                    />
                    <ChatBottombar 
                        onSendMessage={handleSendMessage}
                        replyTo={replyTo}
                        onCancelReply={() => setReplyTo(null)}
                        isSelectionMode={isSelectionMode}
                        selectedMessages={selectedMessages}
                        onCancelSelection={handleCancelSelection}
                        onDeleteSelected={handleDeleteSelected}
                        onForwardSelected={handleForwardSelected}
                    />
                </div>
                {isMessageInfoPanelOpen && selectedMessageForInfo ? (
                     <MessageInfoPanel
                        isOpen={isMessageInfoPanelOpen}
                        onClose={() => setIsMessageInfoPanelOpen(false)}
                        message={selectedMessageForInfo}
                        chat={selectedChat}
                    />
                ) : selectedChat.isGroup ? (
                    <GroupInfoPanel 
                        isOpen={isGroupInfoPanelOpen}
                        onClose={() => setIsGroupInfoPanelOpen(false)}
                        chat={selectedChat}
                        currentUser={{
                            id: currentUser.uid,
                            name: currentUser.displayName || 'You',
                            avatar: currentUser.photoURL || '',
                        }}
                        onMemberAction={handleMemberAction}
                        onUpdateGroup={updateGroupDetails}
                        onDeleteGroup={handleDeleteGroup}
                    />
                ) : (
                    otherUser && <UserInfoPanel
                        isOpen={isUserInfoPanelOpen}
                        onClose={() => setIsUserInfoPanelOpen(false)}
                        user={otherUser}
                    />
                )}
            </div>
            </>
        ) : (
          <div className="flex flex-1 items-center justify-center text-muted-foreground">
            Select a chat to start messaging
          </div>
        )}
      </div>
    </div>
  );
})
ChatLayout.displayName = "ChatLayout";

export const ChatView = React.forwardRef<
  { selectAiChat: () => void },
  ChatViewProps
>((props, ref) => {
    return <ChatLayout {...props} ref={ref} />;
});
ChatView.displayName = "ChatView";

    

