"use client";

import { useEffect, useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Hash } from "lucide-react";
import { getTrendingHashtagsAction } from "@/app/actions";
import { Skeleton } from "@/components/ui/skeleton";
import type { TrendingHashtag } from "@/ai/flows/get-trending-hashtags";

export function TrendingView() {
  const [hashtags, setHashtags] = useState<TrendingHashtag[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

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
          {loading ? (
            <ul className="space-y-4">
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
            <ul className="space-y-4">
              {hashtags.map((item, index) => (
                <li key={index} className="flex items-center justify-between group">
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
        </CardContent>
      </Card>
    </div>
  );
}
