
"use client";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { useRouter } from "next/navigation";
import { Image as ImageIcon, Video } from "lucide-react";
import React, { useRef } from "react";

export default function AddStoryPage() {
    const router = useRouter();
    const fileInputRef = useRef<HTMLInputElement>(null);

    const handleButtonClick = (type: 'photo' | 'video') => {
        if (fileInputRef.current) {
            fileInputRef.current.accept = type === 'photo' ? 'image/*' : 'video/*';
            fileInputRef.current.click();
        }
    }

    const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
        const file = event.target.files?.[0];
        if (file) {
            // In a real app, you would handle the file upload here.
            // For now, we can show an alert and navigate back.
            alert(`Selected file: ${file.name}`);
            router.push('/');
        }
    }

  return (
    <div className="flex items-center justify-center min-h-screen bg-background">
      <Card className="w-full max-w-sm text-center">
        <CardHeader>
          <CardTitle>Add to your Story</CardTitle>
          <CardDescription>Share a photo or video that will disappear after 24 hours.</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
           <input 
                type="file" 
                ref={fileInputRef} 
                onChange={handleFileChange} 
                className="hidden" 
            />
           <div className="flex justify-around">
                <Button variant="outline" className="flex flex-col h-24 w-24 items-center justify-center gap-2" onClick={() => handleButtonClick('photo')}>
                    <ImageIcon size={32} />
                    <span>Photo</span>
                </Button>
                 <Button variant="outline" className="flex flex-col h-24 w-24 items-center justify-center gap-2" onClick={() => handleButtonClick('video')}>
                    <Video size={32} />
                    <span>Video</span>
                </Button>
           </div>
           <Button onClick={() => router.back()} variant="secondary" className="w-full">Cancel</Button>
        </CardContent>
      </Card>
    </div>
  );
}
