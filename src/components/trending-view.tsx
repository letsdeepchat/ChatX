"use client";

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Hash } from "lucide-react";

const trendingHashtags = [
    { id: 1, tag: "#TechConference2024", posts: "15.2K posts" },
    { id: 2, tag: "#AIInnovations", posts: "12.8K posts" },
    { id: 3, tag: "#FutureOfWork", posts: "10.1K posts" },
    { id: 4, tag: "#Web3", posts: "9.7K posts" },
    { id: 5, tag: "#ReactJS", posts: "8.5K posts" },
    { id: 6, tag: "#NextJS15", posts: "7.9K posts" },
    { id: 7, tag: "#DevCommunity", posts: "6.4K posts" },
    { id: 8, tag: "#WomenInTech", posts: "5.8K posts" },
    { id: 9, tag: "#CyberSecurity", posts: "4.3K posts" },
    { id: 10, tag: "#CloudNative", posts: "3.1K posts" },
];

export function TrendingView() {
  return (
    <div className="flex h-full w-full items-center justify-center bg-background">
      <Card className="w-full max-w-md mx-auto">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Hash size={24} />
            Top 10 Trending Hashtags on X
          </CardTitle>
          <CardDescription>
            What the world is talking about right now.
          </CardDescription>
        </CardHeader>
        <CardContent>
            <ul className="space-y-4">
                {trendingHashtags.map((item, index) => (
                    <li key={item.id} className="flex items-center justify-between group">
                        <div className="flex items-center gap-4">
                            <span className="text-lg font-bold text-muted-foreground w-6 text-center">{index + 1}</span>
                            <div>
                                <p className="font-semibold group-hover:text-primary transition-colors">{item.tag}</p>
                                <p className="text-sm text-muted-foreground">{item.posts}</p>
                            </div>
                        </div>
                    </li>
                ))}
            </ul>
        </CardContent>
      </Card>
    </div>
  );
}
