
"use client";

import { useAuth } from "@/context/auth-context";
import { useRouter } from "next/navigation";
import { useEffect, useState, useRef } from "react";
import { Skeleton } from "@/components/ui/skeleton";
import { MainSidebar } from "@/components/main-sidebar";
import { ChatView } from "@/components/chat/chat-view";
import { StatusView } from "@/components/status-view";
import { TrendingView } from "@/components/trending-view";
import { NewsView } from "@/components/news-view";
import { MapView } from "@/components/map-view";
import type { StatusUpdate, Story } from "@/lib/types";
import { statusUpdates as initialStatusUpdates } from "@/lib/data";
import { cn } from "@/lib/utils";

type View = "chats" | "status" | "trending" | "news" | "map";

export default function Home() {
  const { user, loading } = useAuth();
  const router = useRouter();
  const [activeView, setActiveView] = useState<View>("chats");
  const [statusUpdates, setStatusUpdates] = useState<StatusUpdate[]>(initialStatusUpdates);
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);
  const chatViewRef = useRef<{ selectAiChat: () => void }>(null);


  useEffect(() => {
    if (!loading && !user) {
      router.push("/login");
    }
  }, [user, loading, router]);

  if (loading || !user) {
    return (
      <div className="h-dvh w-screen flex items-center justify-center p-0 m-0 overflow-hidden bg-background">
        <div className="flex items-center space-x-4">
          <Skeleton className="h-12 w-12 rounded-full" />
          <div className="space-y-2">
            <Skeleton className="h-4 w-[250px]" />
            <Skeleton className="h-4 w-[200px]" />
          </div>
        </div>
      </div>
    );
  }

  const addStory = (story: Story) => {
    setStatusUpdates(prevUpdates => {
      const myStatusIndex = prevUpdates.findIndex(u => u.userId === user.uid);
      if (myStatusIndex !== -1) {
        const myNewStatus = { ...prevUpdates[myStatusIndex] };
        myNewStatus.stories.push(story);
        myNewStatus.allViewed = false;
        const newUpdates = [...prevUpdates];
        newUpdates[myStatusIndex] = myNewStatus;
        return newUpdates;
      } else {
        // No status for user yet, create one
        const newStatusUpdate: StatusUpdate = {
          userId: user.uid,
          user: {
            id: user.uid,
            name: user.displayName || 'You',
            avatar: user.photoURL || '',
          },
          stories: [story],
          allViewed: false,
        };
        return [newStatusUpdate, ...prevUpdates];
      }
    });
  }

  const handleSelectAiChat = () => {
    setActiveView('chats');
    setTimeout(() => {
      chatViewRef.current?.selectAiChat();
    }, 0);
  }

  const renderView = () => {
    const props = { isSidebarOpen, toggleSidebar: () => setIsSidebarOpen(!isSidebarOpen) };
    switch (activeView) {
      case "chats":
        return <ChatView ref={chatViewRef} {...props} />;
      case "status":
        return <StatusView {...props} statusUpdates={statusUpdates} setStatusUpdates={setStatusUpdates} addStory={addStory} />;
      case "trending":
        return <TrendingView {...props} />;
      case "news":
        return <NewsView {...props} />;
      case "map":
        return <MapView {...props} />;
      default:
        return <ChatView ref={chatViewRef} {...props} />;
    }
  };

  return (
    <main className="h-dvh w-screen flex p-0 m-0 overflow-hidden bg-background">
       <div className={cn("transition-all duration-300 ease-in-out", isSidebarOpen ? "w-16" : "w-0")}>
         {isSidebarOpen && <MainSidebar activeView={activeView} setActiveView={setActiveView} onSelectAiChat={handleSelectAiChat} />}
      </div>
      <div className="flex-1 h-full flex flex-col">
        {renderView()}
      </div>
    </main>
  );
}
