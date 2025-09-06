
"use client";
import { useState, useEffect } from "react";
import Image from "next/image";
import { Button } from "@/components/ui/button";
import { MainSidebar } from "@/components/main-sidebar";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Share2, Copy, Loader2 } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { getLocationImageAction } from "@/app/actions";
import { Skeleton } from "@/components/ui/skeleton";

export default function MapPage() {
    const [position, setPosition] = useState<{ lat: number; lng: number } | null>(null);
    const [error, setError] = useState<string | null>(null);
    const [loading, setLoading] = useState(true);
    const [imageUrl, setImageUrl] = useState<string | null>(null);
    const [imageLoading, setImageLoading] = useState(false);
    const { toast } = useToast();

    useEffect(() => {
        if (navigator.geolocation) {
            navigator.geolocation.getCurrentPosition(
                (pos) => {
                    const coords = {
                        lat: pos.coords.latitude,
                        lng: pos.coords.longitude,
                    };
                    setPosition(coords);
                    setLoading(false);
                    fetchImage(coords.lat, coords.lng);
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

    const fetchImage = async (lat: number, lng: number) => {
        setImageLoading(true);
        const { imageUrl, error } = await getLocationImageAction(lat, lng);
        if (error) {
            toast({
                title: "Image Generation Failed",
                description: error,
                variant: "destructive"
            });
            setImageUrl("https://picsum.photos/seed/map-error/600/400"); // Fallback image
        } else {
            setImageUrl(imageUrl);
        }
        setImageLoading(false);
    }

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
                if (err.name === 'AbortError' || err.name === 'NotAllowedError') {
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
                            <div className="flex items-center justify-center h-48">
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
                            <div className="relative w-full aspect-video rounded-lg overflow-hidden border">
                               {imageLoading ? (
                                    <Skeleton className="w-full h-full" />
                               ) : (
                                    <Image 
                                        src={imageUrl || "https://picsum.photos/seed/map-placeholder/600/400"}
                                        alt="Map of current location"
                                        fill
                                        className="object-cover"
                                        data-ai-hint="satellite map"
                                    />
                               )}
                               <div className="absolute inset-0 bg-black/50 flex flex-col items-center justify-center text-white p-4">
                                    <h3 className="text-lg font-bold">Current Location</h3>
                                    <div className="text-center text-sm mt-2">
                                        <p><span className="font-semibold">Latitude:</span> {position.lat.toFixed(6)}</p>
                                        <p><span className="font-semibold">Longitude:</span> {position.lng.toFixed(6)}</p>
                                    </div>
                                    <Button onClick={handleCopyToClipboard} variant="secondary" size="sm" className="mt-4">
                                        <Copy className="mr-2"/>
                                        Copy Coordinates
                                    </Button>
                               </div>
                            </div>
                        )}
                         <Button onClick={handleShare} disabled={!position || loading} className="w-full">
                            <Share2 className="mr-2"/>
                            Share Location Link
                        </Button>
                    </CardContent>
                 </Card>
            </div>
        </main>
    );
}
