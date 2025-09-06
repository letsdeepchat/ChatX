
"use client";

import Image from "next/image";
import { cn } from "@/lib/utils";
import type { Message as MessageType, User, Attachment } from "@/lib/types";
import { Pin, Smile, Play, Pause, MoreVertical, File, Reply, Copy, Save, Forward, Bookmark, Trash2, CheckSquare, Share2, Info, CheckCircle2, Circle, X, Bell, BellPlus } from "lucide-react";
import { EmojiPicker } from "./emoji-picker";
import { AnimatePresence, motion } from "framer-motion";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
  DropdownMenuSeparator
} from "@/components/ui/dropdown-menu";
import { Button } from "../ui/button";
import ReactMarkdown from "react-markdown";
import { useState, useRef, useEffect } from "react";
import { LinkPreviewCard } from "./link-preview-card";
import remarkGfm from 'remark-gfm';
import { useToast } from "@/hooks/use-toast";
import { useRouter } from "next/navigation";
import { Checkbox } from "../ui/checkbox";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogClose
} from "@/components/ui/dialog";
import { SetReminderModal } from "./set-reminder-modal";

interface MessageProps {
  message: MessageType;
  currentUser: User;
  isCurrentUser: boolean;
  isGroupMessage: boolean;
  isNextMessageFromSameSender: boolean;
  onUpdateReaction: (messageId: string, emoji: string) => void;
  onPinMessage: (message: MessageType) => void;
  onDeleteMessage: (messageId: string) => void;
  onReplyMessage: (message: MessageType) => void;
  onBookmarkMessage: (messageId: string) => void;
  onShowMessageInfo: (message: MessageType) => void;
  isSelectionMode: boolean;
  isSelected: boolean;
  onSelectMessage: (message: MessageType) => void;
  onStartSelection: (message: MessageType) => void;
  onSetReminder: (messageId: string, reminder: Date) => void;
}

function ImageViewerModal({ isOpen, onOpenChange, imageUrl, alt }: { isOpen: boolean, onOpenChange: (open: boolean) => void, imageUrl: string, alt: string }) {
  return (
    <Dialog open={isOpen} onOpenChange={onOpenChange}>
      <DialogContent className="p-0 max-w-4xl bg-transparent border-0">
          <DialogHeader className="sr-only">
            <DialogTitle>Image Viewer: {alt}</DialogTitle>
          </DialogHeader>
          <div className="relative aspect-video">
              <Image src={imageUrl} alt={alt} fill className="object-contain" data-ai-hint="full screen image"/>
          </div>
      </DialogContent>
    </Dialog>
  )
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

function formatBytes(bytes: number, decimals = 2) {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const dm = decimals < 0 ? 0 : decimals;
    const sizes = ['Bytes', 'KB', 'MB', 'GB', 'TB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(dm)) + ' ' + sizes[i];
}


function AttachmentDisplay({ attachment, isCurrentUser }: { attachment: Attachment, isCurrentUser: boolean }) {
    const [isImageViewerOpen, setIsImageViewerOpen] = useState(false);
    const isImage = attachment.type.startsWith('image/');
    const isVideo = attachment.type.startsWith('video/');

    if (isImage) {
      return (
        <>
            <div onClick={() => setIsImageViewerOpen(true)} className="mt-1 block relative w-64 h-auto rounded-md overflow-hidden cursor-pointer group">
                <Image src={attachment.url} alt={attachment.name} width={256} height={256} className="object-cover" data-ai-hint="attached image"/>
                <div className="absolute inset-0 bg-black/20 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                  <p className="text-white text-sm bg-black/50 px-2 py-1 rounded-md">View Image</p>
                </div>
            </div>
            {attachment.size && <p className={cn("text-xs mt-1", isCurrentUser ? 'text-primary-foreground/70' : 'text-muted-foreground')}>{formatBytes(attachment.size)}</p>}
            <ImageViewerModal isOpen={isImageViewerOpen} onOpenChange={setIsImageViewerOpen} imageUrl={attachment.url} alt={attachment.name} />
        </>
      )
    }

    if(isVideo) {
         return (
            <div className="mt-1">
                <video src={attachment.url} controls className="block w-64 h-auto rounded-md" />
                {attachment.size && <p className={cn("text-xs mt-1", isCurrentUser ? 'text-primary-foreground/70' : 'text-muted-foreground')}>{formatBytes(attachment.size)}</p>}
            </div>
         )
    }

    return (
        <a href={attachment.url} target="_blank" rel="noopener noreferrer" download={attachment.name} className="mt-1 flex items-center gap-3 bg-muted/20 p-2 rounded-md hover:bg-muted/40 transition-colors max-w-xs">
            <File size={32} className="text-muted-foreground flex-shrink-0" />
            <div className="flex-1 overflow-hidden">
                <p className="text-sm font-medium truncate">{attachment.name}</p>
                {attachment.size && <p className="text-xs text-muted-foreground">{formatBytes(attachment.size)}</p>}
            </div>
        </a>
    )
}

function QuotedMessage({ message }: { message: MessageType }) {
    return (
        <div className="bg-background/30 p-2 rounded-md mb-2 border-l-4 border-purple-400">
            <p className="font-semibold text-xs text-purple-300">{message.sender.name}</p>
            <p className="text-xs opacity-80 truncate">{message.text}</p>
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
  onDeleteMessage,
  onReplyMessage,
  onBookmarkMessage,
  onShowMessageInfo,
  isSelectionMode,
  isSelected,
  onSelectMessage,
  onStartSelection,
  onSetReminder
}: MessageProps) {
  const [isHovered, setIsHovered] = useState(false);
  const [isReminderModalOpen, setIsReminderModalOpen] = useState(false);
  const router = useRouter();
  const { toast } = useToast();
  
  const handleReaction = (emoji: string) => {
    onUpdateReaction(message.id, emoji);
  };

  const handlePin = () => {
    onPinMessage(message);
  };

  const handleCopy = () => {
    navigator.clipboard.writeText(message.text);
    toast({ title: "Copied to clipboard!" });
  }

  const handleBookmark = () => {
    onBookmarkMessage(message.id);
    toast({
      title: message.isBookmarked ? "Bookmark removed" : "Message bookmarked",
    });
  }

  const handleSaveAs = () => {
    const link = document.createElement("a");
    if (message.attachment) {
      link.href = message.attachment.url;
      link.download = message.attachment.name;
    } else {
      const blob = new Blob([message.text], { type: "text/plain" });
      link.href = URL.createObjectURL(blob);
      link.download = `message-${message.id}.txt`;
    }
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    toast({ title: "Content saved!" });
  }
  
  const handleDelete = () => {
    onDeleteMessage(message.id);
  }

  const handleReply = () => {
    onReplyMessage(message);
  }
  
  const handleForward = () => {
      // Store the message to be forwarded in sessionStorage
      const messageToForward = {
          text: message.text,
          audioSrc: message.audioSrc,
          attachment: message.attachment,
          linkPreview: message.linkPreview
      };
      sessionStorage.setItem('forwardMessage', JSON.stringify(messageToForward));
      router.push('/select-chats');
  }

  const handleShare = async () => {
    if (!navigator.share) {
      handleCopy();
      toast({
        title: "Share not supported",
        description: "Copied message to clipboard instead.",
      });
      return;
    }

    const shareData: ShareData = {
      title: 'Share message from Prototyper',
      text: message.text,
    };
    
    const fileSourceUrl = message.attachment?.url || message.audioSrc;
    if (fileSourceUrl) {
      try {
        const response = await fetch(fileSourceUrl);
        const blob = await response.blob();
        const fileName = message.attachment?.name || 'shared-file';
        const file = new File([blob], fileName, { type: blob.type });
        
        if (navigator.canShare && navigator.canShare({ files: [file] })) {
          shareData.files = [file];
        }
      } catch (error) {
        console.error("Error fetching file for sharing:", error);
        toast({
          title: "Could not share file",
          description: "There was an issue preparing the file for sharing.",
          variant: "destructive"
        });
        return;
      }
    }
    
    try {
      await navigator.share(shareData);
    } catch (error: any) {
      if (error.name === 'AbortError' || error.name === 'NotAllowedError') return;
      console.error('Error sharing:', error);
      toast({
        title: "Error sharing message",
        variant: "destructive",
      });
    }
  }

  const showToast = (title: string) => {
    toast({
      title,
      description: "This feature is coming soon!",
    });
  }

  const handleInfo = () => {
    onShowMessageInfo(message);
  }
  
  const handleSelect = () => {
    onStartSelection(message);
  }

  const handleSetReminder = (date: Date) => {
    onSetReminder(message.id, date);
    toast({
      title: "Reminder Set!",
      description: `You will be notified on ${date.toLocaleString()}.`
    });
    setIsReminderModalOpen(false);
  }

  const isVoiceMessage = message.text.startsWith("Voice Message") && !!message.audioSrc;
  const isAttachment = !!message.attachment;

  return (
    <>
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
          "flex items-start gap-3 group relative",
          isCurrentUser && "justify-end"
      )}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
    >
        {isSelectionMode && (
             <div className={cn("absolute top-1/2 -translate-y-1/2 flex items-center justify-center", isCurrentUser ? "left-0" : "right-0")}>
                <Checkbox 
                    className="w-5 h-5" 
                    checked={isSelected} 
                    onCheckedChange={() => onSelectMessage(message)}
                />
            </div>
        )}
      {!isCurrentUser && (
        <div className={cn("w-8 h-8 flex-shrink-0", isSelectionMode && "ml-8")}>
          {!isNextMessageFromSameSender && (
            <Image
              src={message.sender.avatar || "/placeholder.jpg"}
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
          (isAttachment && !isVoiceMessage) && "p-1 bg-transparent shadow-none",
           isSelected && "bg-blue-500/30"
        )}
        onClick={() => isSelectionMode && onSelectMessage(message)}
      >
        <div
          className={cn(
            "absolute top-0 w-2.5 h-2.5",
            isCurrentUser
              ? "-right-2 bg-primary"
              : isVoiceMessage ? "-left-2 bg-muted" : "-left-2 bg-card",
            {
              hidden: isNextMessageFromSameSender || isAttachment,
            },
            isSelected && (isCurrentUser ? "bg-blue-500/30 -right-2" : "bg-blue-500/30 -left-2")
          )}
          style={{
            clipPath: isCurrentUser
              ? "polygon(0 0, 100% 100%, 100% 0)"
              : "polygon(0 0, 100% 0, 0 100%)",
          }}
        />

        {!isCurrentUser && isGroupMessage && !isNextMessageFromSameSender && (
          <p className="text-xs font-semibold text-purple-400 mb-1">
            {message.sender.name}
          </p>
        )}
        
        {message.replyTo && <QuotedMessage message={message.replyTo} />}

        {isVoiceMessage ? (
          <VoiceMessagePlayer text={message.text} isCurrentUser={isCurrentUser} audioSrc={message.audioSrc!} />
        ) : isAttachment ? (
          <AttachmentDisplay attachment={message.attachment!} isCurrentUser={isCurrentUser}/>
        ) : (
          <div className={cn(
            "text-sm prose prose-p:before:content-none prose-p:after:content-none prose-p:m-0", 
            isCurrentUser ? 'prose-user-message' : 'prose-friend-message'
          )}>
            <ReactMarkdown remarkPlugins={[remarkGfm]}>{message.text}</ReactMarkdown>
          </div>
        )}
        
        {message.linkPreview && <LinkPreviewCard preview={message.linkPreview} />}

        <div className={cn(
            "flex items-center gap-1.5 mt-1 justify-end",
             isCurrentUser ? "text-primary-foreground/70" : "text-muted-foreground/70",
             isVoiceMessage && isCurrentUser && "text-primary-foreground/70",
             isVoiceMessage && !isCurrentUser && "text-muted-foreground",
             (isAttachment && !isVoiceMessage) && "hidden"
        )}>
          {message.reminder && <Bell size={10} className="flex-shrink-0"/>}
          {message.isBookmarked && <Bookmark size={10} className="flex-shrink-0" />}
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
            isCurrentUser ? "-left-24" : "-right-24",
            isSelectionMode && "hidden"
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
              <DropdownMenuItem onClick={handleReply}>
                <Reply className="mr-2 h-4 w-4" />
                <span>Reply</span>
              </DropdownMenuItem>
               <DropdownMenuItem onClick={() => setIsReminderModalOpen(true)}>
                <BellPlus className="mr-2 h-4 w-4" />
                <span>Set Reminder</span>
              </DropdownMenuItem>
              <DropdownMenuItem onClick={handleCopy}>
                <Copy className="mr-2 h-4 w-4" />
                <span>Copy</span>
              </DropdownMenuItem>
               <DropdownMenuItem onClick={handleSaveAs}>
                <Save className="mr-2 h-4 w-4" />
                <span>Save as...</span>
              </DropdownMenuItem>
              <DropdownMenuItem onClick={handleForward}>
                <Forward className="mr-2 h-4 w-4" />
                <span>Forward</span>
              </DropdownMenuItem>
               <DropdownMenuItem onClick={handleBookmark}>
                <Bookmark className="mr-2 h-4 w-4" />
                <span>{message.isBookmarked ? "Unbookmark" : "Bookmark"}</span>
              </DropdownMenuItem>
              <DropdownMenuItem onClick={handlePin}>
                <Pin className="mr-2 h-4 w-4" />
                <span>{message.isPinned ? "Unpin" : "Pin"}</span>
              </DropdownMenuItem>
               <DropdownMenuItem onClick={handleDelete}>
                <Trash2 className="mr-2 h-4 w-4" />
                <span>Delete for me</span>
              </DropdownMenuItem>
               <DropdownMenuItem onClick={handleSelect}>
                <CheckSquare className="mr-2 h-4 w-4" />
                <span>Select</span>
              </DropdownMenuItem>
              <DropdownMenuSeparator />
               <DropdownMenuItem onClick={handleShare}>
                <Share2 className="mr-2 h-4 w-4" />
                <span>Share</span>
              </DropdownMenuItem>
              <DropdownMenuItem onClick={handleInfo}>
                <Info className="mr-2 h-4 w-4" />
                <span>Info</span>
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </div>
       {isCurrentUser && (
        <div className={cn("w-8 h-8 flex-shrink-0", isSelectionMode && "mr-8")}>
          {!isNextMessageFromSameSender && (
            <Image
              src={message.sender.avatar || "/placeholder.jpg"}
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
    <SetReminderModal 
      isOpen={isReminderModalOpen}
      onClose={() => setIsReminderModalOpen(false)}
      onSetReminder={handleSetReminder}
    />
    </>
  );
}
