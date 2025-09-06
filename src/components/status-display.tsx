
"use client";
import { useState, useEffect, useCallback } from 'react';
import Image from 'next/image';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { X, ChevronLeft, ChevronRight } from 'lucide-react';
import { AnimatePresence, motion } from 'framer-motion';
import type { StatusUpdate, Story } from '@/lib/types';
import { Progress } from './ui/progress';

interface StatusDisplayProps {
  status: StatusUpdate;
  onClose: () => void;
  onNextUser: () => void;
}

export function StatusDisplay({ status, onClose, onNextUser }: StatusDisplayProps) {
  const [currentStoryIndex, setCurrentStoryIndex] = useState(0);
  const [progress, setProgress] = useState(0);

  const currentStory = status.stories[currentStoryIndex];

  useEffect(() => {
    // If there's no current story, or no stories at all, close the display.
    if (!currentStory) {
      onClose();
    }
  }, [currentStory, onClose]);

  const goToNextStory = useCallback(() => {
    if (currentStoryIndex < status.stories.length - 1) {
      setCurrentStoryIndex(prev => prev + 1);
      setProgress(0);
    } else {
      onNextUser();
    }
  }, [currentStoryIndex, status.stories.length, onNextUser]);

  const goToPrevStory = () => {
    if (currentStoryIndex > 0) {
      setCurrentStoryIndex(prev => prev - 1);
      setProgress(0);
    }
  };

  useEffect(() => {
    if (!currentStory) return;

    const timer = setInterval(() => {
      setProgress(prev => {
        const newProgress = prev + 100 / (currentStory.duration * 10);
        if (newProgress >= 100) {
          goToNextStory();
          return 100;
        }
        return newProgress;
      });
    }, 100);

    return () => clearInterval(timer);
  }, [currentStoryIndex, currentStory, goToNextStory]);
  
   useEffect(() => {
    setCurrentStoryIndex(0);
    setProgress(0);
  }, [status]);


  if (!currentStory) {
    return null; // Don't render anything if there's no story
  }

  return (
    <div className="h-full w-full bg-black flex items-center justify-center relative">
        <div className="absolute top-0 left-0 right-0 p-4 z-20 bg-gradient-to-b from-black/50 to-transparent">
             <div className="flex items-center gap-2 mb-2">
                {status.stories.map((story, index) => (
                    <div key={story.id} className="flex-1 h-1 bg-white/30 rounded-full overflow-hidden">
                       <AnimatePresence>
                         {index === currentStoryIndex && (
                           <motion.div
                             className="h-full bg-white"
                             initial={{ width: '0%' }}
                             animate={{ width: `${progress}%` }}
                             transition={{ duration: 0.1, ease: 'linear' }}
                           />
                         )}
                       </AnimatePresence>
                        {index < currentStoryIndex && (
                            <div className="h-full w-full bg-white" />
                        )}
                    </div>
                ))}
             </div>
            <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                    <Avatar className="w-10 h-10">
                        <AvatarImage src={status.user.avatar} data-ai-hint={status.user.dataAiHint || ''}/>
                        <AvatarFallback>{status.user.name.charAt(0)}</AvatarFallback>
                    </Avatar>
                    <div>
                        <p className="font-semibold text-white">{status.user.name}</p>
                        <p className="text-xs text-white/80">{currentStory.timestamp}</p>
                    </div>
                </div>
                 <button onClick={onClose} className="text-white/80 hover:text-white">
                    <X size={24} />
                </button>
            </div>
        </div>

        <div className="relative w-full max-w-[540px] aspect-[9/16] overflow-hidden rounded-lg">
             <AnimatePresence initial={false}>
                <motion.div
                    key={currentStory.id}
                    initial={{ x: '100%', opacity: 0 }}
                    animate={{ x: '0%', opacity: 1 }}
                    exit={{ x: '-100%', opacity: 0 }}
                    transition={{ duration: 0.3, ease: 'easeInOut' }}
                    className="absolute inset-0"
                >
                    <Image
                        src={currentStory.url}
                        alt={`Story by ${status.user.name}`}
                        fill
                        className="object-cover"
                        data-ai-hint="story image"
                    />
                </motion.div>
             </AnimatePresence>
             {currentStory.text && (
                 <div className="absolute bottom-0 left-0 right-0 p-4 bg-gradient-to-t from-black/70 to-transparent text-center">
                    <p className="text-white text-lg drop-shadow-lg">{currentStory.text}</p>
                 </div>
             )}
        </div>
        
        <button onClick={goToPrevStory} className="absolute left-4 top-1/2 -translate-y-1/2 z-20 text-white bg-black/30 rounded-full p-2 hover:bg-black/50 disabled:opacity-0" disabled={currentStoryIndex === 0}>
            <ChevronLeft size={28} />
        </button>
         <button onClick={goToNextStory} className="absolute right-4 top-1/2 -translate-y-1/2 z-20 text-white bg-black/30 rounded-full p-2 hover:bg-black/50">
            <ChevronRight size={28} />
        </button>
    </div>
  );
}
