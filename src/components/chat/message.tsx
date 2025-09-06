
"use client";

import Image from "next/image";
import { cn } from "@/lib/utils";
import type { Message as MessageType, User } from "@/lib/types";
import { Pin, Smile, Play, Pause, MoreVertical, File } from "lucide-react";
import { EmojiPicker } from "./emoji-picker";
import { AnimatePresence, motion } from "framer-motion";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Button } from "../ui/button";
import ReactMarkdown from "react-markdown";
import { useState, useRef, useEffect } from "react";
import { LinkPreviewCard } from "./link-preview-card";
import remarkGfm from 'remark-gfm';


interface MessageProps {
  message: MessageType;
  currentUser: User;
  isCurrentUser: boolean;
  isGroupMessage: boolean;
  isNextMessageFromSameSender: boolean;
  onUpdateReaction: (messageId: string, emoji: string) => void;
  onPinMessage: (message: MessageType) => void;
}

function VoiceMessagePlayer({ audioSrc, text, isCurrentUser }: { audioSrc: string, text: string, isCurrentUser: boolean }) {
  const [isPlaying, setIsPlaying] = useState(false);
  const audioRef = useRef<HTMLAudioElement>(null);
  const duration = text.match(/\(([^)]+)\)/)?.[1] || "0:00";

  const togglePlay = () => {
    if (audioRef.current) {
      if (isPlaying) {
        audioRef.current.pause();
      } else {
        audioRef.current.play();
      }
      setIsPlaying(!isPlaying);
    }
  };

  useEffect(() => {
    const audio = audioRef.current;
    const handleEnded = () => setIsPlaying(false);
    audio?.addEventListener('ended', handleEnded);
    return () => {
      audio?.removeEventListener('ended', handleEnded);
    }
  }, []);

  return (
    <div className="flex items-center gap-3">
      <audio ref={audioRef} src={audioSrc} />
      <Button
        variant="ghost"
        size="icon"
        className={cn("h-10 w-10 shrink-0 rounded-full", isCurrentUser ? "text-primary-foreground/80 hover:text-primary-foreground" : "text-muted-foreground/80 hover:text-muted-foreground" )}
        onClick={togglePlay}
      >
        {isPlaying ? <Pause size={20} /> : <Play size={20} />}
      </Button>
      <div className="flex items-center gap-1 flex-1">
        {[...Array(25)].map((_, i) => (
          <div key={i} className={cn(
            "h-5 w-0.5",
            isCurrentUser ? (isPlaying ? "bg-primary-foreground/80" : "bg-primary-foreground/50") : (isPlaying ? "bg-muted-foreground/80" : "bg-muted-foreground/50")
          )} style={{height: `${Math.random() * 20 + 5}px`}} />
        ))}
      </div>
      <span className="text-xs w-12 text-right">{duration}</span>
    </div>
  )
}

function AttachmentDisplay({ attachment, attachmentUrl }: { attachment: {name: string, type: string}, attachmentUrl?: string }) {
    const isImage = attachment.type.startsWith('image/');

    if (isImage && attachmentUrl) {
      return (
        <div className="relative w-48 h-48 rounded-md overflow-hidden">
            <Image src={attachmentUrl} alt={attachment.name} fill className="object-cover" data-ai-hint="attached image"/>
        </div>
      )
    }

    return (
        <div className="flex items-center gap-3 bg-muted/20 p-2 rounded-md">
            <File size={32} className="text-muted-foreground" />
            <div className="flex-1">
                <p className="text-sm font-medium truncate">{attachment.name}</p>
                <p className="text-xs text-muted-foreground">{attachment.type.startsWith('video/') ? "Video" : "Document"}</p>
            </div>
        </div>
    )
}

export function Message({
  message,
  isCurrentUser,
  currentUser,
  isGroupMessage,
  isNextMessageFromSameSender,
  onUpdateReaction,
  onPinMessage,
}: MessageProps) {
  const [isHovered, setIsHovered] = useState(false);
  const handleReaction = (emoji: string) => {
    onUpdateReaction(message.id, emoji);
  };

  const handlePin = () => {
    onPinMessage(message);
  };
  
  const isVoiceMessage = message.text.startsWith("Voice Message") && !!message.audioSrc;
  const isAttachment = !!message.attachment;

  return (
    <motion.div
      layout
      initial={{ opacity: 0, scale: 0.8, y: 50 }}
      animate={{ opacity: 1, scale: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.8, y: 50 }}
      transition={{
        opacity: { duration: 0.1 },
        layout: {
          type: "spring",
          bounce: 0.4,
          duration: 0.3,
        },
      }}
      className={cn(
          "flex items-start gap-3 group",
          isCurrentUser && "justify-end"
      )}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
    >
      {!isCurrentUser && (
        <div className="w-8 h-8 flex-shrink-0">
          {!isNextMessageFromSameSender && (
            <Image
              src={message.sender.avatar}
              alt={message.sender.name}
              width={32}
              height={32}
              className="rounded-full"
              data-ai-hint={message.sender.dataAiHint}
            />
          )}
        </div>
      )}
      <div
        className={cn(
          "max-w-[65%] p-2 rounded-lg relative shadow-sm",
          isCurrentUser
            ? "bg-primary text-primary-foreground rounded-br-none"
            : "bg-card text-card-foreground rounded-bl-none",
          isVoiceMessage && "w-80",
          isVoiceMessage && !isCurrentUser && "bg-muted text-muted-foreground",
          isVoiceMessage && isCurrentUser && "text-primary-foreground",
          isAttachment && "p-1"
        )}
      >
        <div
          className={cn(
            "absolute top-0 w-2.5 h-2.5",
            isCurrentUser
              ? "-right-2 bg-primary"
              : isVoiceMessage ? "-left-2 bg-muted" : "-left-2 bg-card",
            {
              hidden: isNextMessageFromSameSender,
            }
          )}
          style={{
            clipPath: isCurrentUser
              ? "polygon(0 0, 100% 100%, 100% 0)"
              : "polygon(0 0, 100% 0, 0 100%)",
          }}
        />

        {!isCurrentUser && isGroupMessage && !isNextMessageFromSameSender && (
          <p className="text-xs font-semibold text-accent-foreground mb-1">
            {message.sender.name}
          </p>
        )}

        {isVoiceMessage ? (
          <VoiceMessagePlayer text={message.text} isCurrentUser={isCurrentUser} audioSrc={message.audioSrc!} />
        ) : isAttachment ? (
          <AttachmentDisplay attachment={message.attachment!} attachmentUrl={message.attachmentUrl}/>
        ) : (
          <div className={cn(
            "text-sm prose prose-sm prose-p:before:content-none prose-p:after:content-none prose-p:m-0", 
            isCurrentUser ? 'prose-user-message' : 'prose-friend-message dark:prose-invert'
          )}>
            <ReactMarkdown remarkPlugins={[remarkGfm]}>{message.text}</ReactMarkdown>
          </div>
        )}
        
        {message.linkPreview && <LinkPreviewCard preview={message.linkPreview} />}

        <div className={cn(
            "flex items-center gap-1.5 mt-1 justify-end",
             isCurrentUser ? "text-primary-foreground/70" : "text-muted-foreground/70",
             isVoiceMessage && isCurrentUser && "text-primary-foreground/70",
             isVoiceMessage && !isCurrentUser && "text-muted-foreground"
        )}>
          {message.isPinned && <Pin size={10} className="flex-shrink-0" />}
          <span className="text-xs">{message.timestamp}</span>
        </div>

        <AnimatePresence>
          {message.reactions && message.reactions.length > 0 && (
            <motion.div
              layout
              initial={{ opacity: 0, scale: 0.5 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.5 }}
              transition={{ duration: 0.2 }}
              className="absolute -bottom-4 right-1 flex items-center gap-0.5"
            >
              {message.reactions.map((r) => (
                <div
                  key={r.emoji}
                  className="bg-card border rounded-full px-1.5 py-0.5 text-xs shadow-sm flex items-center"
                >
                  <span>{r.emoji}</span>
                  {r.users.length > 1 && (
                    <span className="text-xs ml-1">{r.users.length}</span>
                  )}
                </div>
              ))}
            </motion.div>
          )}
        </AnimatePresence>
        
        <div
          className={cn(
            "absolute top-1/2 -translate-y-1/2 opacity-0 group-hover:opacity-100 transition-opacity flex items-center",
            isCurrentUser ? "-left-24" : "-right-24"
          )}
        >
          <EmojiPicker onSelect={handleReaction}>
            <Button variant="ghost" size="icon" className="h-8 w-8">
              <Smile size={20} />
            </Button>
          </EmojiPicker>
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" size="icon" className="h-8 w-8">
                <MoreVertical size={20} />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent>
              <DropdownMenuItem onClick={handlePin}>
                <Pin className="mr-2 h-4 w-4" />
                <span>{message.isPinned ? "Unpin" : "Pin"}</span>
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </div>
       {isCurrentUser && (
        <div className="w-8 h-8 flex-shrink-0">
          {!isNextMessageFromSameSender && (
            <Image
              src={message.sender.avatar}
              alt={message.sender.name}
              width={32}
              height={32}
              className="rounded-full"
              data-ai-hint={message.sender.dataAiHint}
            />
          )}
        </div>
      )}
    </motion.div>
  );
}
