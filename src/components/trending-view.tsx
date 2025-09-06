
"use client";

import { useEffect, useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Hash, Menu } from "lucide-react";
import { getTrendingHashtagsAction, getHashtagExplanationAction } from "@/app/actions";
import { Skeleton } from "@/components/ui/skeleton";
import type { TrendingHashtag } from "@/ai/flows/get-trending-hashtags";
import type { ExplainHashtagOutput } from "@/ai/flows/explain-hashtag";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { ScrollArea } from "./ui/scroll-area";
import { Button } from "./ui/button";

interface ViewProps {
  isSidebarOpen: boolean;
  toggleSidebar: () => void;
}

function HashtagExplanationModal({ hashtag, open, onOpenChange }: { hashtag: TrendingHashtag | null, open: boolean, onOpenChange: (open: boolean) => void }) {
    const [explanation, setExplanation] = useState<ExplainHashtagOutput | null>(null);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        if (open && hashtag) {
            setLoading(true);
            setError(null);
            setExplanation(null);
            const fetchExplanation = async () => {
                const { explanation, error } = await getHashtagExplanationAction(hashtag.tag);
                if (error) {
                    setError(error);
                } else {
                    setExplanation(explanation!);
                }
                setLoading(false);
            };
            fetchExplanation();
        }
    }, [open, hashtag]);

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent>
                <DialogHeader>
                    <DialogTitle>{hashtag?.tag}</DialogTitle>
                    <DialogDescription>{hashtag?.posts}</DialogDescription>
                </DialogHeader>
                <div className="py-4 space-y-4">
                    {loading && (
                        <div className="space-y-2">
                           <Skeleton className="h-4 w-full" />
                           <Skeleton className="h-4 w-full" />
                           <Skeleton className="h-4 w-3/4" />
                        </div>
                    )}
                    {error && <p className="text-destructive">{error}</p>}
                    {explanation && (
                        <div>
                            <p className="text-sm leading-relaxed mb-4">{explanation.explanation}</p>
                            <h4 className="font-semibold mb-2">Top Posts:</h4>
                            <div className="space-y-2">
                                {explanation.topPosts.map((post, i) => (
                                    <div key={i} className="text-xs p-2 border rounded-md bg-muted/50">
                                        <p className="font-bold">{post.author}</p>
                                        <p>{post.text}</p>
                                    </div>
                                ))}
                            </div>
                        </div>
                    )}
                </div>
            </DialogContent>
        </Dialog>
    )
}


export function TrendingView({ isSidebarOpen, toggleSidebar }: ViewProps) {
  const [hashtags, setHashtags] = useState<TrendingHashtag[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [selectedHashtag, setSelectedHashtag] = useState<TrendingHashtag | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);

  useEffect(() => {
    const fetchHashtags = async () => {
      setLoading(true);
      setError(null);
      try {
        const { hashtags, error } = await getTrendingHashtagsAction();
        if (error) {
          setError(error);
        } else {
          setHashtags(hashtags);
        }
      } catch (err) {
        setError("An unexpected error occurred.");
      } finally {
        setLoading(false);
      }
    };
    fetchHashtags();
  }, []);
  
  const handleHashtagClick = (hashtag: TrendingHashtag) => {
    setSelectedHashtag(hashtag);
    setIsModalOpen(true);
  }

  return (
    <div className="flex h-full w-full items-center justify-center bg-background p-4">
      <Card className="w-full max-w-md h-full flex flex-col">
        <div className="p-4 border-b flex items-center gap-4">
            {!isSidebarOpen && (
                <Button variant="ghost" size="icon" className="h-9 w-9" onClick={toggleSidebar}>
                    <Menu size={20} />
                </Button>
            )}
            <div className="flex-1">
                <h2 className="text-xl font-bold flex items-center gap-2">
                    <Hash size={20} />
                    Top 10 Trending Hashtags on X
                </h2>
                <p className="text-sm text-muted-foreground">
                What the world is talking about right now.
                </p>
            </div>
        </div>
        <CardContent className="flex-1 overflow-auto p-4">
          <ScrollArea className="h-full">
            {loading ? (
              <ul className="space-y-4 pr-4">
                {Array.from({ length: 10 }).map((_, index) => (
                  <li key={index} className="flex items-center gap-4">
                    <span className="text-lg font-bold text-muted-foreground w-6 text-center">{index + 1}</span>
                    <div className="w-full space-y-2">
                      <Skeleton className="h-4 w-3/4" />
                      <Skeleton className="h-3 w-1/4" />
                    </div>
                  </li>
                ))}
              </ul>
            ) : error ? (
              <p className="text-destructive text-center">{error}</p>
            ) : (
              <ul className="space-y-4 pr-4">
                {hashtags.map((item, index) => (
                  <li key={index} className="flex items-center justify-between group cursor-pointer" onClick={() => handleHashtagClick(item)}>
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
            )}
          </ScrollArea>
        </CardContent>
      </Card>
      <HashtagExplanationModal hashtag={selectedHashtag} open={isModalOpen} onOpenChange={setIsModalOpen} />
    </div>
  );
}
