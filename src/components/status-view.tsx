
"use client";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { CirclePlus, CircleDot, Menu } from "lucide-react";
import Image from "next/image";
import { useAuth } from "@/context/auth-context";
import { useState } from "react";
import type { StatusUpdate, Story } from "@/lib/types";
import { StatusDisplay } from "./status-display";
import { AnimatePresence, motion } from "framer-motion";
import { AddStory } from "./add-story";

interface StatusViewProps {
    statusUpdates: StatusUpdate[];
    setStatusUpdates: React.Dispatch<React.SetStateAction<StatusUpdate[]>>;
    addStory: (story: Story) => void;
    isSidebarOpen: boolean;
    toggleSidebar: () => void;
}

export function StatusView({ statusUpdates = [], setStatusUpdates, addStory, isSidebarOpen, toggleSidebar }: StatusViewProps) {
    const { user } = useAuth();
    const [selectedStatus, setSelectedStatus] = useState<StatusUpdate | null>(null);
    const [addingStory, setAddingStory] = useState(false);

    const handleSelectStatus = (status: StatusUpdate) => {
        setSelectedStatus(status);
        
        setStatusUpdates(prevUpdates => 
            prevUpdates.map(update => 
                update.userId === status.userId ? { ...update, allViewed: true } : update
            )
        );
    };
    
  const handleAddStoryClick = () => {
    setAddingStory(true);
  }

  const handleStoryAdded = (story: Story) => {
      addStory(story);
      setAddingStory(false);
  }


  if (addingStory) {
      return (
        <div className="h-full w-full">
            <AddStory onStoryAdded={handleStoryAdded} onCancel={() => setAddingStory(false)} />
        </div>
      )
  }


  return (
    <div className="flex h-full w-full">
        <div className="w-1/3 border-r bg-card h-full flex flex-col min-w-[300px] max-w-[400px]">
            <header className="p-4 border-b h-14 flex items-center gap-2">
                {!isSidebarOpen && <Button variant="ghost" size="icon" onClick={toggleSidebar}><Menu size={20} /></Button>}
                <h2 className="text-xl font-bold">Status</h2>
            </header>
            <div className="flex-1 overflow-y-auto">
                <div className="p-4">
                    <div className="flex items-center gap-4 cursor-pointer hover:bg-accent p-2 rounded-lg" onClick={handleAddStoryClick}>
                        <div className="relative">
                            <Image src={user?.photoURL || "https://picsum.photos/seed/you/48/48"} alt="My Status" width={48} height={48} className="rounded-full" />
                            <div className="absolute bottom-0 right-0 bg-primary rounded-full p-0.5 border-2 border-card">
                                <CirclePlus size={16} className="text-primary-foreground" />
                            </div>
                        </div>
                        <div>
                            <p className="font-semibold">My status</p>
                            <p className="text-sm text-muted-foreground">Click to add status update</p>
                        </div>
                    </div>
                </div>
                 <div className="p-4 pt-0">
                    <h3 className="text-sm font-semibold text-muted-foreground mb-2">RECENT</h3>
                    <div className="space-y-1">
                        {statusUpdates.map(update => (
                            <div key={update.userId} className="flex items-center gap-4 cursor-pointer hover:bg-accent p-2 rounded-lg" onClick={() => handleSelectStatus(update)}>
                                <div className={`p-0.5 rounded-full ${update.allViewed ? 'bg-muted' : 'bg-green-500'}`}>
                                    <Image src={update.user.avatar} alt={update.user.name} width={48} height={48} className="rounded-full border-2 border-card" data-ai-hint={update.user.dataAiHint || ''} />
                                </div>
                                <div>
                                    <p className="font-semibold">{update.user.name}</p>
                                    <p className="text-sm text-muted-foreground">{update.stories[update.stories.length-1].timestamp}</p>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            </div>
        </div>
         <div className="flex-1 flex flex-col items-center justify-center bg-background text-center p-0 relative overflow-hidden">
            <AnimatePresence>
                {selectedStatus ? (
                    <motion.div
                        key={selectedStatus.userId}
                        initial={{ opacity: 0, scale: 0.9 }}
                        animate={{ opacity: 1, scale: 1 }}
                        exit={{ opacity: 0, scale: 0.9 }}
                        className="h-full w-full"
                    >
                        <StatusDisplay 
                            status={selectedStatus}
                            onClose={() => setSelectedStatus(null)}
                            onNextUser={() => {
                                const currentIndex = statusUpdates.findIndex(s => s.userId === selectedStatus.userId);
                                if (currentIndex < statusUpdates.length - 1) {
                                    handleSelectStatus(statusUpdates[currentIndex + 1]);
                                } else {
                                    setSelectedStatus(null); // No more users
                                }
                            }}
                        />
                    </motion.div>
                ) : (
                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        className="flex flex-col items-center justify-center text-center p-8"
                    >
                        <div className="w-20 h-20 rounded-full bg-gray-300 dark:bg-gray-700 flex items-center justify-center mb-4">
                            <CircleDot size={40} className="text-gray-500 dark:text-gray-400" />
                        </div>
                        <h2 className="text-2xl font-semibold mb-2">Share status updates</h2>
                        <p className="text-muted-foreground max-w-sm">Share photos, videos and text that disappear after 24 hours.</p>
                        <p className="text-xs text-muted-foreground mt-8">Your status updates are end-to-end encrypted</p>
                    </motion.div>
                )}
            </AnimatePresence>
        </div>
    </div>
  );
}
