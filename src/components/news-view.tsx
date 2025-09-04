"use client";

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Newspaper } from "lucide-react";

const topNews = [
    { id: 1, title: "Global Tech Summit Focuses on AI Ethics", source: "TechChronicle", time: "2h ago" },
    { id: 2, title: "New Lightweight Framework Challenges React", source: "DevTimes", time: "4h ago" },
    { id: 3, title: "Quantum Computing Achieves New Milestone", source: "Science Today", time: "5h ago" },
    { id: 4, title: "The Rise of Decentralized Social Media", source: "Web3 Weekly", time: "8h ago" },
    { id: 5, title: "How Server Components are Changing Web Dev", source: "Next.js Blog", time: "1d ago" },
    { id: 6, title: "Cybersecurity Threats on the Rise in 2024", source: "InfoSec Daily", time: "1d ago" },
    { id: 7, title: "OpenAI Announces New Developer Tools", source: "AI Forward", time: "2d ago" },
    { id: 8, title: "Sustainable Tech: A Growing Priority for VCs", source: "VentureBeat", time: "2d ago" },
    { id: 9, title: "The Impact of Remote Work on Developer Productivity", source: "Code & Culture", time: "3d ago" },
    { id: 10, title: "Apple Unveils New M4-Powered Devices", source: "MacWorld", time: "3d ago" },
];

export function NewsView() {
  return (
    <div className="flex h-full w-full items-center justify-center bg-background">
      <Card className="w-full max-w-md mx-auto">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Newspaper size={24} />
            Top 10 News Headlines
          </CardTitle>
          <CardDescription>
            The latest stories from the world of tech and beyond.
          </CardDescription>
        </CardHeader>
        <CardContent>
            <ul className="space-y-4">
                {topNews.map((item) => (
                    <li key={item.id} className="flex items-center justify-between group border-b pb-2">
                        <div className="flex-1">
                            <p className="font-semibold group-hover:text-primary transition-colors cursor-pointer">{item.title}</p>
                            <div className="flex items-center gap-2 text-sm text-muted-foreground mt-1">
                                <span>{item.source}</span>
                                &middot;
                                <span>{item.time}</span>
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
