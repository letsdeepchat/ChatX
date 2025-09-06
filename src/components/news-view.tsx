
"use client";

import { useState, useEffect } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Menu, Newspaper } from "lucide-react";
import { getTopNewsAction, getNewsSummaryAction } from "@/app/actions";
import type { NewsArticle } from "@/ai/flows/get-top-news";
import { Skeleton } from "./ui/skeleton";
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

function NewsSummaryModal({ article, open, onOpenChange }: { article: NewsArticle | null, open: boolean, onOpenChange: (open: boolean) => void }) {
    const [summary, setSummary] = useState('');
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        if (open && article) {
            setLoading(true);
            setError(null);
            setSummary('');
            const fetchSummary = async () => {
                const { summary, error } = await getNewsSummaryAction(article.title, article.source);
                if (error) {
                    setError(error);
                } else {
                    setSummary(summary!);
                }
                setLoading(false);
            };
            fetchSummary();
        }
    }, [open, article]);

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent>
                <DialogHeader>
                    <DialogTitle>{article?.title}</DialogTitle>
                    <DialogDescription>{article?.source} &middot; {article?.time}</DialogDescription>
                </DialogHeader>
                <div className="py-4">
                    {loading && (
                        <div className="space-y-2">
                           <Skeleton className="h-4 w-full" />
                           <Skeleton className="h-4 w-full" />
                           <Skeleton className="h-4 w-3/4" />
                        </div>
                    )}
                    {error && <p className="text-destructive">{error}</p>}
                    {summary && <p className="text-sm leading-relaxed">{summary}</p>}
                </div>
            </DialogContent>
        </Dialog>
    )
}

export function NewsView({ isSidebarOpen, toggleSidebar }: ViewProps) {
    const [news, setNews] = useState<NewsArticle[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const [selectedArticle, setSelectedArticle] = useState<NewsArticle | null>(null);
    const [isModalOpen, setIsModalOpen] = useState(false);

    useEffect(() => {
        const fetchNews = async () => {
            setLoading(true);
            setError(null);
            try {
                const { articles, error } = await getTopNewsAction();
                if (error) {
                    setError(error);
                } else {
                    setNews(articles);
                }
            } catch (err) {
                setError("An unexpected error occurred.");
            } finally {
                setLoading(false);
            }
        };
        fetchNews();
    }, []);

    const handleArticleClick = (article: NewsArticle) => {
        setSelectedArticle(article);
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
                           <Newspaper size={20} />
                           Top 10 News Headlines
                        </h2>
                        <p className="text-sm text-muted-foreground">
                            The latest stories from the world of tech and beyond.
                        </p>
                    </div>
                </div>
                <CardContent className="flex-1 overflow-auto p-4">
                   <ScrollArea className="h-full">
                    {loading ? (
                         <ul className="space-y-4 pr-4">
                            {Array.from({ length: 10 }).map((_, index) => (
                                <li key={index} className="space-y-2 border-b pb-2">
                                     <Skeleton className="h-5 w-3/4" />
                                     <Skeleton className="h-3 w-1/4" />
                                </li>
                            ))}
                        </ul>
                    ) : error ? (
                        <p className="text-destructive text-center">{error}</p>
                    ) : (
                        <ul className="space-y-4 pr-4">
                            {news.map((item) => (
                                <li key={item.id} className="flex items-center justify-between group border-b pb-2 cursor-pointer" onClick={() => handleArticleClick(item)}>
                                    <div className="flex-1">
                                        <p className="font-semibold group-hover:text-primary transition-colors">{item.title}</p>
                                        <div className="flex items-center gap-2 text-sm text-muted-foreground mt-1">
                                            <span>{item.source}</span>
                                            &middot;
                                            <span>{item.time}</span>
                                        </div>
                                    </div>
                                </li>
                            ))}
                        </ul>
                    )}
                   </ScrollArea>
                </CardContent>
            </Card>
            <NewsSummaryModal article={selectedArticle} open={isModalOpen} onOpenChange={setIsModalOpen} />
        </div>
    );
}
