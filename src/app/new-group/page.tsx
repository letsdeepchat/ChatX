
"use client";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { useRouter } from "next/navigation";
import { Camera, Image as ImageIcon, Video } from "lucide-react";

export default function AddStoryPage() {
    const router = useRouter();

    const handleUpload = (type: 'photo' | 'video') => {
        // In a real app, this would open a file picker.
        alert(`Uploading ${type}... (feature coming soon)`);
        router.push('/');
    }

  return (
    <div className="flex items-center justify-center min-h-screen bg-background">
      <Card className="w-full max-w-sm text-center">
        <CardHeader>
          <CardTitle>Add to your Story</CardTitle>
          <CardDescription>Share a photo or video that will disappear after 24 hours.</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
           <div className="flex justify-around">
                <Button variant="outline" className="flex flex-col h-24 w-24 items-center justify-center gap-2" onClick={() => handleUpload('photo')}>
                    <ImageIcon size={32} />
                    <span>Photo</span>
                </Button>
                 <Button variant="outline" className="flex flex-col h-24 w-24 items-center justify-center gap-2" onClick={() => handleUpload('video')}>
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
