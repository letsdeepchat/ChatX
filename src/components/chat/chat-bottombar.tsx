
"use client";
import React, { useState, useEffect, useRef } from "react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Paperclip, Mic, SendHorizonal, Smile, Plus, Camera, File, Image as ImageIcon, Trash, Square } from "lucide-react";
import { Popover, PopoverContent, PopoverTrigger } from "../ui/popover";
import { EmojiPicker } from "./emoji-picker";
import { AnimatePresence, motion } from "framer-motion";

interface ChatBottombarProps {
  onSendMessage: (message: string, audioSrc?: string) => void;
  getAudio: (text: string) => Promise<{ audio: string | null; error?: string }>;
}

export function ChatBottombar({ onSendMessage, getAudio }: ChatBottombarProps) {
  const [message, setMessage] = useState("");
  const [isRecording, setIsRecording] = useState(false);
  const [recordingTime, setRecordingTime] = useState(0);
  const timerIntervalRef = useRef<NodeJS.Timeout | null>(null);
  const [isSendingAudio, setIsSendingAudio] = useState(false);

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
    }
  };

  const handleKeyPress = (event: React.KeyboardEvent<HTMLInputElement>) => {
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
      const { audio, error } = await getAudio(textForAudio);
      
      const messageText = `Voice Message (${formatTime(recordingTime)})`;

      if (audio) {
        onSendMessage(messageText, audio);
      } else {
        // If audio fails, send the original typed message or the placeholder text
        const fallbackText = message.trim() ? message.trim() : messageText + ' - Audio failed';
        onSendMessage(fallbackText);
        console.error(error);
      }
      setMessage('');
      setIsSendingAudio(false);
    }
  }

  const handleCancelRecording = () => {
    setIsRecording(false);
  }

  return (
    <div className="p-4 bg-card flex items-center gap-4 border-t">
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
            className="w-full flex items-center gap-4"
          >
            <Popover>
              <PopoverTrigger asChild>
                <Button variant="ghost" size="icon" className="h-12 w-12 shrink-0">
                  <Plus size={24} className="text-muted-foreground" />
                </Button>
              </PopoverTrigger>
              <PopoverContent className="w-auto p-2 mb-2">
                <div className="flex flex-col gap-2">
                  <Button variant="ghost" className="justify-start gap-2">
                    <ImageIcon size={20} /> Photo or Video
                  </Button>
                  <Button variant="ghost" className="justify-start gap-2">
                    <File size={20} /> Document
                  </Button>
                  <Button variant="ghost" className="justify-start gap-2">
                    <Camera size={20} /> Camera
                  </Button>
                </div>
              </PopoverContent>
            </Popover>
           <div className="relative w-full">
              <Input
                 value={message}
                 onChange={(e) => setMessage(e.target.value)}
                 onKeyDown={handleKeyPress}
                 placeholder="Type a message"
                 className="flex-1 bg-background h-12 rounded-full px-5 pr-12 text-base"
             />
             <div className="absolute right-2 top-1/2 -translate-y-1/2 flex items-center">
                <Popover>
                    <PopoverTrigger asChild>
                         <Button variant="ghost" size="icon" className="h-10 w-10 shrink-0">
                           <Smile size={24} className="text-muted-foreground" />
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
  );
}
