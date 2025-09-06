
"use client";
import React, { useState, useEffect, useRef } from "react";
import { Button } from "@/components/ui/button";
import { Paperclip, Mic, SendHorizonal, Smile, Plus, Camera, File as FileIcon, Image as ImageIcon, Trash, Square, X, Forward } from "lucide-react";
import { Popover, PopoverContent, PopoverTrigger } from "../ui/popover";
import { EmojiPicker } from "./emoji-picker";
import { AnimatePresence, motion } from "framer-motion";
import { Textarea } from "../ui/textarea";
import { useToast } from "@/hooks/use-toast";
import type { Message } from "@/lib/types";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog"
import { buttonVariants } from "../ui/button";
import type { Attachment } from "@/lib/types";

interface ChatBottombarProps {
  onSendMessage: (message: string, isVoiceMessage?: boolean, attachment?: Attachment) => void;
  replyTo: Message | null;
  onCancelReply: () => void;
  isSelectionMode: boolean;
  selectedMessages: Message[];
  onCancelSelection: () => void;
  onDeleteSelected: () => void;
  onForwardSelected: () => void;
}

export function ChatBottombar({ onSendMessage, replyTo, onCancelReply, isSelectionMode, selectedMessages, onCancelSelection, onDeleteSelected, onForwardSelected }: ChatBottombarProps) {
  const [message, setMessage] = useState("");
  const [isRecording, setIsRecording] = useState(false);
  const [recordingTime, setRecordingTime] = useState(0);
  const timerIntervalRef = useRef<NodeJS.Timeout | null>(null);
  const [isSendingAudio, setIsSendingAudio] = useState(false);
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const { toast } = useToast();

  useEffect(() => {
    if (textareaRef.current) {
      textareaRef.current.style.height = "auto";
      const scrollHeight = textareaRef.current.scrollHeight;
      const maxHeight = parseInt(getComputedStyle(textareaRef.current).maxHeight, 10);
      
      textareaRef.current.style.height = `${scrollHeight}px`;
      
      if (scrollHeight > maxHeight) {
        textareaRef.current.style.overflowY = "auto";
      } else {
        textareaRef.current.style.overflowY = "hidden";
      }
    }
  }, [message]);

  useEffect(() => {
    if (isRecording) {
      timerIntervalRef.current = setInterval(() => {
        setRecordingTime(prevTime => prevTime + 1);
      }, 1000);
    } else {
      if (timerIntervalRef.current) {
        clearInterval(timerIntervalRef.current);
      }
      setRecordingTime(0);
    }
    return () => {
      if (timerIntervalRef.current) {
        clearInterval(timerIntervalRef.current);
      }
    };
  }, [isRecording]);

  const handleSend = () => {
    if (message.trim()) {
      onSendMessage(message.trim());
      setMessage("");
       if (textareaRef.current) {
        textareaRef.current.style.height = "auto";
        textareaRef.current.style.overflowY = "hidden";
      }
    }
  };

  const handleKeyPress = (event: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (event.key === "Enter" && !event.shiftKey) {
      event.preventDefault();
      handleSend();
    }
  };
  
  const handleEmojiSelect = (emoji: string) => {
    setMessage(prev => prev + emoji);
  }

  const formatTime = (time: number) => {
    const minutes = Math.floor(time / 60);
    const seconds = time % 60;
    return `${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;
  }

  const handleMicClick = () => {
    setIsRecording(true);
  }

  const handleStopRecording = async () => {
    setIsRecording(false);
    if (recordingTime > 0) {
        setIsSendingAudio(true);
        const textForAudio = message.trim() || "Voice message";
        const messageText = `Voice Message (${formatTime(recordingTime)})`;

        onSendMessage(messageText, true);

        setMessage('');
        setIsSendingAudio(false);
    }
  }

  const handleCancelRecording = () => {
    setIsRecording(false);
  }
  
  const handleAttachmentClick = (accept: string) => {
      if (fileInputRef.current) {
          fileInputRef.current.accept = accept;
          fileInputRef.current.click();
      }
  }
  
  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      if (file.type.startsWith('image/')) {
        const reader = new FileReader();
        reader.onload = (e) => {
          const img = document.createElement('img');
          img.onload = () => {
            const canvas = document.createElement('canvas');
            const MAX_WIDTH = 800;
            const MAX_HEIGHT = 800;
            let width = img.width;
            let height = img.height;

            if (width > height) {
              if (width > MAX_WIDTH) {
                height *= MAX_WIDTH / width;
                width = MAX_WIDTH;
              }
            } else {
              if (height > MAX_HEIGHT) {
                width *= MAX_HEIGHT / height;
                height = MAX_HEIGHT;
              }
            }
            canvas.width = width;
            canvas.height = height;
            const ctx = canvas.getContext('2d');
            ctx?.drawImage(img, 0, 0, width, height);

            const dataUrl = canvas.toDataURL('image/jpeg', 0.7);
            
            // Calculate size of the data URL
            const head = 'data:image/jpeg;base64,';
            const size = Math.round(((dataUrl.length - head.length) * 3) / 4);

            onSendMessage(`Attached: ${file.name}`, false, { name: file.name, type: 'image/jpeg', url: dataUrl, size });
          };
          img.src = e.target?.result as string;
        };
        reader.readAsDataURL(file);
      } else {
        const reader = new FileReader();
        reader.onload = (e) => {
          const url = e.target?.result as string;
          onSendMessage(`Attached: ${file.name}`, false, { name: file.name, type: file.type, url, size: file.size });
        };
        reader.readAsDataURL(file);
      }

      if (event.target) event.target.value = '';
    }
  };
  
   const handleCameraClick = () => {
    toast({
      title: "Coming Soon!",
      description: "Camera functionality will be available in a future update.",
    });
  };

  if (isSelectionMode) {
    const numSelected = selectedMessages.length;
    return (
        <div className="p-4 bg-card flex flex-col gap-2 border-t">
             <div className="flex items-center justify-between">
                <Button variant="ghost" onClick={onCancelSelection}>Cancel</Button>
                <p className="font-bold">{numSelected} selected</p>
                <div className="flex items-center gap-2">
                    <Button variant="ghost" size="icon" onClick={onForwardSelected} disabled={numSelected === 0}>
                        <Forward size={20} />
                    </Button>
                    <AlertDialog>
                      <AlertDialogTrigger asChild>
                         <Button variant="ghost" size="icon" disabled={numSelected === 0}>
                            <Trash size={20} />
                        </Button>
                      </AlertDialogTrigger>
                      <AlertDialogContent>
                        <AlertDialogHeader>
                          <AlertDialogTitle>Delete {numSelected} message{numSelected > 1 && 's'}?</AlertDialogTitle>
                          <AlertDialogDescription>
                            This action cannot be undone.
                          </AlertDialogDescription>
                        </AlertDialogHeader>
                        <AlertDialogFooter>
                          <AlertDialogCancel>Cancel</AlertDialogCancel>
                          <AlertDialogAction onClick={onDeleteSelected} className={buttonVariants({ variant: "destructive" })}>
                            Delete
                          </AlertDialogAction>
                        </AlertDialogFooter>
                      </AlertDialogContent>
                    </AlertDialog>
                </div>
            </div>
        </div>
    )
  }


  return (
    <div className="p-4 bg-card flex flex-col gap-2 border-t">
       <input 
        type="file" 
        ref={fileInputRef} 
        onChange={handleFileChange} 
        className="hidden" 
      />
      <AnimatePresence>
        {replyTo && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="bg-muted p-2 rounded-lg flex justify-between items-center"
          >
            <div className="border-l-4 border-primary pl-2">
                <p className="font-bold text-sm text-primary">Replying to {replyTo.sender.name}</p>
                <p className="text-xs text-muted-foreground truncate">{replyTo.text}</p>
            </div>
            <Button variant="ghost" size="icon" onClick={onCancelReply}>
                <X size={16} />
            </Button>
          </motion.div>
        )}
      </AnimatePresence>
      <div className="flex items-end gap-4">
      <AnimatePresence mode="wait">
        {isRecording || isSendingAudio ? (
          <motion.div
            key="recording"
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -20 }}
            className="w-full flex items-center gap-4"
          >
            <Button variant="ghost" size="icon" className="h-12 w-12 shrink-0" onClick={handleCancelRecording} disabled={isSendingAudio}>
                <Trash size={24} className="text-destructive" />
            </Button>
            <div className="flex-1 bg-background h-12 rounded-full flex items-center px-5">
                <div className="flex items-center gap-2">
                    {isSendingAudio ? (
                      <p>Sending audio...</p>
                    ) : (
                      <>
                      <motion.div
                          animate={{ scale: [1, 1.2, 1] }}
                          transition={{ duration: 0.5, repeat: Infinity }}
                          className="w-3 h-3 bg-red-500 rounded-full" 
                      />
                      <span className="font-mono text-sm">{formatTime(recordingTime)}</span>
                      </>
                    )}
                </div>
            </div>
            <Button size="icon" className="h-12 w-12 bg-primary text-primary-foreground rounded-full shrink-0" onClick={handleStopRecording} disabled={isSendingAudio}>
                <SendHorizonal size={22} />
            </Button>
          </motion.div>
        ) : (
          <motion.div
            key="typing"
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: 20 }}
            className="w-full flex items-end gap-4"
          >
            <Popover>
              <PopoverTrigger asChild>
                <Button variant="ghost" size="icon" className="h-12 w-12 shrink-0">
                  <Plus size={24} className="text-muted-foreground" />
                </Button>
              </PopoverTrigger>
              <PopoverContent className="w-auto p-2 mb-2">
                <div className="flex flex-col gap-2">
                  <Button variant="ghost" className="justify-start gap-2" onClick={() => handleAttachmentClick('image/*,video/*')}>
                    <ImageIcon size={20} /> Photo or Video
                  </Button>
                  <Button variant="ghost" className="justify-start gap-2" onClick={() => handleAttachmentClick('*/*')}>
                    <FileIcon size={20} /> Document
                  </Button>
                  <Button variant="ghost" className="justify-start gap-2" onClick={handleCameraClick}>
                    <Camera size={20} /> Camera
                  </Button>
                </div>
              </PopoverContent>
            </Popover>
           <div className="relative w-full">
              <Textarea
                 ref={textareaRef}
                 rows={1}
                 value={message}
                 onChange={(e) => setMessage(e.target.value)}
                 onKeyDown={handleKeyPress}
                 placeholder="Type a message"
                 className="flex-1 bg-background rounded-2xl p-3 pr-12 text-base resize-none max-h-40"
             />
             <div className="absolute right-2 bottom-2 flex items-center">
                <Popover>
                    <PopoverTrigger asChild>
                         <Button variant="ghost" size="icon" className="h-8 w-8 shrink-0">
                           <Smile size={20} className="text-muted-foreground" />
                         </Button>
                    </PopoverTrigger>
                    <PopoverContent className="w-auto p-2 border bg-card shadow-xl rounded-xl mb-2">
                       <EmojiPicker onSelect={handleEmojiSelect} />
                    </PopoverContent>
                </Popover>
             </div>
           </div>
             {message.trim() ? (
               <Button size="icon" className="h-12 w-12 bg-primary text-primary-foreground rounded-full shrink-0" onClick={handleSend}>
                 <SendHorizonal size={22} />
               </Button>
             ) : (
                <Button variant="ghost" size="icon" className="h-12 w-12 shrink-0" onClick={handleMicClick}>
                 <Mic size={24} className="text-muted-foreground" />
               </Button>
             )}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
   </div>
  );
}

    

    