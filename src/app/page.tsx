
"use client";

import { useAuth } from "@/context/auth-context";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { Skeleton } from "@/components/ui/skeleton";
import { MainSidebar } from "@/components/main-sidebar";
import { ChatView } from "@/components/chat/chat-view";
import { StatusView } from "@/components/status-view";
import { TrendingView } from "@/components/trending-view";
import { NewsView } from "@/components/news-view";
import { ChatProvider } from "@/context/chat-context";
import { SidebarProvider, SidebarInset } from "@/components/ui/sidebar";

type View = "chats" | "status" | "trending" | "news";

export default function Home() {
  const { user, loading } = useAuth();
  const router = useRouter();
  const [activeView, setActiveView] = useState<View>("chats");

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

  const renderView = () => {
    switch (activeView) {
      case "chats":
        return <ChatView />;
      case "status":
        return <StatusView />;
      case "trending":
        return <TrendingView />;
      case "news":
        return <NewsView />;
      default:
        return <ChatView />;
    }
  };

  return (
    <main className="h-dvh w-screen flex p-0 m-0 overflow-hidden bg-background">
      <ChatProvider>
        <SidebarProvider>
          <MainSidebar activeView={activeView} setActiveView={setActiveView} />
          <SidebarInset>
            <div className="flex-1 h-full flex flex-col">
                {renderView()}
            </div>
          </SidebarInset>
        </SidebarProvider>
      </ChatProvider>
    </main>
  );
}
