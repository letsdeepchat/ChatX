
"use client";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "./ui/button";
import { Mic, MicOff, Phone, Video, VideoOff } from "lucide-react";
import type { User } from "@/lib/types";
import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";

interface CallModalProps {
  isOpen: boolean;
  onClose: () => void;
  callType: 'audio' | 'video' | null;
  user: User;
}

export function CallModal({ isOpen, onClose, callType, user }: CallModalProps) {
    const [isMuted, setIsMuted] = useState(false);
    const [isCameraOff, setIsCameraOff] = useState(false);
    const [callStatus, setCallStatus] = useState("Calling...");

    const handleEndCall = () => {
        setCallStatus("Call ended");
        setTimeout(onClose, 1000);
    }
  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-md bg-card/90 backdrop-blur-sm p-0">
          <DialogHeader className="sr-only">
            <DialogTitle>
                {callType === 'video' ? 'Video' : 'Audio'} Call
            </DialogTitle>
            <DialogDescription>
                A call with {user.name}.
            </DialogDescription>
        </DialogHeader>
        <AnimatePresence>
            <motion.div
                key={callStatus}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
                className="flex flex-col items-center justify-center text-center p-8 space-y-4"
            >
                <Avatar className="w-24 h-24 border-4 border-primary">
                    <AvatarImage src={user.avatar} alt={user.name} data-ai-hint={user.dataAiHint} />
                    <AvatarFallback>{user.name.charAt(0)}</AvatarFallback>
                </Avatar>
                <h2 className="text-2xl font-bold">{user.name}</h2>
                <p className="text-muted-foreground">{callStatus}</p>

                <div className="flex items-center gap-4 pt-8">
                    <Button variant="outline" size="icon" className="w-14 h-14 rounded-full bg-transparent border-primary/50 text-primary-foreground hover:bg-primary/10" onClick={() => setIsMuted(!isMuted)}>
                        {isMuted ? <MicOff size={24} /> : <Mic size={24} />}
                    </Button>
                     <Button variant="destructive" size="icon" className="w-16 h-16 rounded-full" onClick={handleEndCall}>
                        <Phone size={28} className="transform -scale-x-100" />
                    </Button>
                    <Button variant="outline" size="icon" className="w-14 h-14 rounded-full bg-transparent border-primary/50 text-primary-foreground hover:bg-primary/10" onClick={() => setIsCameraOff(!isCameraOff)} disabled={callType === 'audio'}>
                       {isCameraOff || callType === 'audio' ? <VideoOff size={24} /> : <Video size={24} />}
                    </Button>
                </div>
            </motion.div>
        </AnimatePresence>
      </DialogContent>
    </Dialog>
  )
}
