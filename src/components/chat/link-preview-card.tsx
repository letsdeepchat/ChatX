"use client";

import Image from "next/image";
import type { LinkPreview } from "@/lib/types";

interface LinkPreviewCardProps {
  preview: LinkPreview;
}

export function LinkPreviewCard({ preview }: LinkPreviewCardProps) {
  const getDomain = (url: string) => {
    try {
      return new URL(url).hostname;
    } catch (e) {
      return '';
    }
  }

  return (
    <a 
      href={preview.url} 
      target="_blank" 
      rel="noopener noreferrer" 
      className="mt-2 block bg-muted/50 rounded-lg overflow-hidden border border-border/50 max-w-sm transition-colors hover:bg-muted"
    >
      <div className="flex">
        {preview.imageUrl && (
            <div className="relative w-24 h-24 flex-shrink-0">
                <Image
                    src={preview.imageUrl}
                    alt={preview.title}
                    fill
                    className="object-cover"
                    data-ai-hint="website thumbnail"
                    sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
                />
            </div>
        )}
        <div className="p-3">
            <p className="text-sm font-semibold truncate text-foreground">{preview.title}</p>
            <p className="text-xs text-muted-foreground line-clamp-2 mt-1">{preview.description}</p>
            <p className="text-xs text-muted-foreground/80 mt-1 truncate">{getDomain(preview.url)}</p>
        </div>
      </div>
    </a>
  );
}
