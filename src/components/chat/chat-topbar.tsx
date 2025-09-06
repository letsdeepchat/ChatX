
"use client";
import React from "react";
import Image from "next/image";
import { Button } from "@/components/ui/button";
import { Info, Phone, Search, Video, Settings, User, Lock, MoreVertical, X, Users, Menu, Download } from "lucide-react";
import type { Chat, User as UserType } from "@/lib/types";
import { SummaryModal } from "../summary-modal";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { AppSettingsModal } from "../app-settings-modal";
import { AnimatePresence, motion } from "framer-motion";
import { Input } from "../ui/input";
import { CallModal } from "../call-modal";
import { useAuth } from "@/context/auth-context";

interface ChatTopbarProps {
  selectedChat: Chat;
  onUserInfoClick: () => void;
  onGroupInfoClick: () => void;
  onToggleChatList: () => void;
  isChatListOpen: boolean;
}

export function ChatTopbar({ selectedChat, onUserInfoClick, onGroupInfoClick, onToggleChatList, isChatListOpen }: ChatTopbarProps) {
  const [settingsOpen, setSettingsOpen] = React.useState(false);
  const [isSearchVisible, setIsSearchVisible] = React.useState(false);
  const [isCallModalOpen, setIsCallModalOpen] = React.useState(false);
  const [callType, setCallType] = React.useState<'audio' | 'video' | null>(null);
  const { user } = useAuth();


  const getChatDetails = (chat: Chat) => {
    const otherUser = chat.users.find((u) => u.id !== user?.uid);
    return {
      name: chat.isGroup ? chat.groupName : otherUser?.name,
      avatar: chat.isGroup ? chat.groupAvatar : otherUser?.avatar,
      description: chat.isGroup ? `${chat.users.length} members` : "online",
      aiHint: chat.isGroup ? chat.dataAiHint : otherUser?.dataAiHint,
      otherUser: otherUser
    };
  };

  const details = getChatDetails(selectedChat);
  
  const handleCall = (type: 'audio' | 'video') => {
    setCallType(type);
    setIsCallModalOpen(true);
  }
  
  const handleContactClick = () => {
    if (selectedChat.isGroup) {
      onGroupInfoClick();
    } else {
      onUserInfoClick();
    }
  }

  const handleExportChat = () => {
    const chatContent = selectedChat.messages
      .map(
        (msg) =>
          `[${msg.timestamp}] ${msg.sender.name}:\n${msg.text}`
      )
      .join('\n\n');

    const blob = new Blob([chatContent], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `${details.name}-chat.txt`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };


  return (
    <div className="flex items-center justify-between p-2 h-14 border-b bg-background relative">
      <AnimatePresence>
        {isSearchVisible ? (
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: 20 }}
            className="absolute inset-0 bg-background z-10 flex items-center p-2"
          >
            <Input placeholder="Search messages..." className="h-9" />
            <Button variant="ghost" size="icon" className="h-9 w-9" onClick={() => setIsSearchVisible(false)}>
              <X size={20} />
            </Button>
          </motion.div>
        ) : (
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -20 }}
            className="flex items-center gap-3"
          >
            {!isChatListOpen && (
                <Button variant="ghost" size="icon" className="h-9 w-9 md:hidden" onClick={onToggleChatList}>
                    <Menu size={20} />
                </Button>
            )}
            <button onClick={handleContactClick} className="flex items-center gap-3">
              <Image
                src={details.avatar || ""}
                alt={details.name || "avatar"}
                width={40}
                height={40}
                className="rounded-full"
                data-ai-hint={details.aiHint}
              />
              <div className="text-left">
                <h2 className="font-semibold text-base">{details.name}</h2>
                <p className="text-xs text-muted-foreground hover:underline">{details.description}</p>
              </div>
            </button>
          </motion.div>
        )}
      </AnimatePresence>

      <div className="flex items-center">
        {!selectedChat.isGroup && (
          <>
            <Button variant="ghost" size="icon" className="h-9 w-9" onClick={() => handleCall('video')}>
              <Video size={20} />
            </Button>
            <Button variant="ghost" size="icon" className="h-9 w-9" onClick={() => handleCall('audio')}>
              <Phone size={20} />
            </Button>
          </>
        )}
        <Button variant="ghost" size="icon" className="h-9 w-9" onClick={() => setIsSearchVisible(true)}>
          <Search size={20} />
        </Button>
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="ghost" size="icon" className="h-9 w-9">
              <MoreVertical size={20} />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent className="w-56" align="end">
            <DropdownMenuItem onClick={handleContactClick}>
                {selectedChat.isGroup ? (
                    <>
                        <Users className="mr-2 h-4 w-4" />
                        <span>Group info</span>
                    </>
                ) : (
                    <>
                        <User className="mr-2 h-4 w-4" />
                        <span>View Contact</span>
                    </>
                )}
            </DropdownMenuItem>
            <SummaryModal chatHistory={selectedChat.messages} />
             <DropdownMenuItem onClick={handleExportChat}>
                <Download className="mr-2 h-4 w-4" />
                <span>Export Chat</span>
            </DropdownMenuItem>
            <AppSettingsModal open={settingsOpen} onOpenChange={setSettingsOpen}>
              <DropdownMenuItem onSelect={(e) => e.preventDefault()}>
                <Settings className="mr-2 h-4 w-4" />
                <span>Settings</span>
              </DropdownMenuItem>
            </AppSettingsModal>
            <DropdownMenuSeparator />
            <DropdownMenuItem className="text-destructive">
              <Lock className="mr-2 h-4 w-4" />
              <span>Block</span>
            </DropdownMenuItem>
            <DropdownMenuItem className="text-destructive">
              Report
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
      {details.otherUser && (
        <CallModal
          isOpen={isCallModalOpen}
          onClose={() => setIsCallModalOpen(false)}
          callType={callType}
          user={details.otherUser}
        />
      )}
    </div>
  );
}
