
"use client";
import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { MainSidebar } from "@/components/main-sidebar";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Share2, Copy, Loader2 } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

export default function MapPage() {
    const router = useRouter();
    const [position, setPosition] = useState<{ lat: number; lng: number } | null>(null);
    const [error, setError] = useState<string | null>(null);
    const [loading, setLoading] = useState(true);
    const { toast } = useToast();

    useEffect(() => {
        if (navigator.geolocation) {
            navigator.geolocation.getCurrentPosition(
                (pos) => {
                    setPosition({
                        lat: pos.coords.latitude,
                        lng: pos.coords.longitude,
                    });
                    setLoading(false);
                },
                (err) => {
                    setError(`Permission Denied: ${err.message}. Please enable location services in your browser settings.`);
                    setLoading(false);
                },
                {
                    enableHighAccuracy: true,
                    timeout: 10000,
                    maximumAge: 0,
                }
            );
        } else {
            setError("Geolocation is not supported by this browser.");
            setLoading(false);
        }
    }, []);

    const handleShare = async () => {
        if (!position) return;
        const locationUrl = `https://www.google.com/maps?q=${position.lat},${position.lng}`;

        if (navigator.share) {
            try {
                await navigator.share({
                    title: 'My Current Location',
                    text: 'Here is my current location:',
                    url: locationUrl,
                });
            } catch (err: any) {
                // Check if the user cancelled the share action.
                if (err.name === 'AbortError' || err.name === 'NotAllowedError') {
                   // Do nothing if user cancels.
                   return;
                }
                console.error('Error sharing location:', err);
                toast({
                    title: "Could not share",
                    description: "An error occurred while trying to share your location.",
                    variant: "destructive"
                });
            }
        } else {
            // Fallback to clipboard for browsers that don't support Web Share API
            navigator.clipboard.writeText(locationUrl).then(() => {
                 toast({
                    title: "Location Link Copied!",
                    description: "A link to your location has been copied to the clipboard.",
                });
            }, () => {
                 toast({
                    title: "Could not copy link",
                    description: "Failed to copy location link to clipboard.",
                    variant: "destructive"
                });
            });
        }
    };
    
    const handleCopyToClipboard = () => {
        if (!position) return;
        const locationText = `Latitude: ${position.lat.toFixed(6)}, Longitude: ${position.lng.toFixed(6)}`;
         navigator.clipboard.writeText(locationText).then(() => {
            toast({
                title: "Coordinates Copied!",
                description: "Your coordinates have been copied to the clipboard.",
            });
        }, () => {
            toast({
                title: "Could not copy",
                description: "Failed to copy coordinates to clipboard.",
                variant: "destructive"
            });
        });
    }

    return (
        <main className="h-dvh w-screen flex p-0 m-0 overflow-hidden bg-background">
            <div className="w-16">
                 <MainSidebar activeView="map" setActiveView={() => {}} onSelectAiChat={() => {}} />
            </div>
            <div className="flex-1 flex items-center justify-center p-4">
                 <Card className="w-full max-w-md text-center">
                    <CardHeader>
                        <CardTitle>My Location</CardTitle>
                        <CardDescription>
                           Your current geographical coordinates.
                        </CardDescription>
                    </CardHeader>
                    <CardContent className="space-y-4">
                        {loading && (
                            <div className="flex items-center justify-center h-24">
                                <Loader2 className="animate-spin h-8 w-8 text-primary" />
                                <p className="ml-2">Fetching location...</p>
                            </div>
                        )}
                        {error && (
                            <Alert variant="destructive">
                                <AlertTitle>Error</AlertTitle>
                                <AlertDescription>{error}</AlertDescription>
                            </Alert>
                        )}
                        {position && (
                            <div className="p-4 bg-muted rounded-lg space-y-2">
                                <div className="flex justify-around text-sm">
                                    <p><span className="font-semibold">Latitude:</span> {position.lat.toFixed(6)}</p>
                                    <p><span className="font-semibold">Longitude:</span> {position.lng.toFixed(6)}</p>
                                </div>
                                <Button onClick={handleCopyToClipboard} variant="ghost" size="sm">
                                    <Copy className="mr-2"/>
                                    Copy Coordinates
                                </Button>
                            </div>
                        )}
                         <Button onClick={handleShare} disabled={!position || loading} className="w-full">
                            <Share2 className="mr-2"/>
                            Share Location
                        </Button>
                    </CardContent>
                 </Card>
            </div>
        </main>
    );
}
