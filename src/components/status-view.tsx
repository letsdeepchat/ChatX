"use client";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { CirclePlus, CircleDot } from "lucide-react";
import Image from "next/image";
import { useAuth } from "@/context/auth-context";

const statusUpdates = [
    {
        id: "status1",
        user: { name: "Yusuf Bhai", avatar: "https://picsum.photos/seed/yusuf/48/48", dataAiHint: "man face" },
        timestamp: "Today at 2:05 PM",
        viewed: false
    },
    {
        id: "status2",
        user: { name: "+916362486920", avatar: "https://picsum.photos/seed/sandeep/48/48", dataAiHint: "person face" },
        timestamp: "Today at 8:26 AM",
        viewed: false
    },
    {
        id: "status3",
        user: { name: "Sandeep Pg Partner Ombr Layout", avatar: "https://picsum.photos/seed/partner/48/48", dataAiHint: "company logo" },
        timestamp: "Yesterday at 9:27 PM",
        viewed: true
    },
     {
        id: "status4",
        user: { name: "Sudhakar ABI Whtsp", avatar: "https://picsum.photos/seed/sudhakar/48/48", dataAiHint: "person portrait" },
        timestamp: "Yesterday at 7:42 PM",
        viewed: true
    }
]

export function StatusView() {
    const { user } = useAuth();

  return (
    <div className="flex h-full w-full">
        <div className="w-1/3 border-r bg-card h-full flex flex-col">
            <header className="p-4 border-b">
                <h2 className="text-xl font-bold">Status</h2>
            </header>
            <div className="flex-1 overflow-y-auto">
                <div className="p-4">
                    <div className="flex items-center gap-4 cursor-pointer hover:bg-accent p-2 rounded-lg">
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
                            <div key={update.id} className="flex items-center gap-4 cursor-pointer hover:bg-accent p-2 rounded-lg">
                                <div className={`p-0.5 rounded-full ${update.viewed ? 'bg-gray-300' : 'bg-green-500'}`}>
                                    <Image src={update.user.avatar} alt={update.user.name} width={48} height={48} className="rounded-full border-2 border-card" data-ai-hint={update.user.dataAiHint} />
                                </div>
                                <div>
                                    <p className="font-semibold">{update.user.name}</p>
                                    <p className="text-sm text-muted-foreground">{update.timestamp}</p>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            </div>
        </div>
        <div className="flex-1 flex flex-col items-center justify-center bg-background text-center p-8">
            <div className="w-20 h-20 rounded-full bg-gray-300 dark:bg-gray-700 flex items-center justify-center mb-4">
                <CircleDot size={40} className="text-gray-500 dark:text-gray-400" />
            </div>
            <h2 className="text-2xl font-semibold mb-2">Share status updates</h2>
            <p className="text-muted-foreground max-w-sm">Share photos, videos and text that disappear after 24 hours.</p>
             <p className="text-xs text-muted-foreground mt-8">Your status updates are end-to-end encrypted</p>
        </div>
    </div>
  );
}
