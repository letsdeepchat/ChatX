
"use client";

import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import Image from "next/image";
import { Share2, Copy, Loader2 } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { getLocationImageAction } from "@/app/actions";
import { Skeleton } from "@/components/ui/skeleton";

export default function MapPage() {
    const [position, setPosition] = useState<{ lat: number; lng: number } | null>(null);
    const [error, setError] = useState<string | null>(null);
    const [loading, setLoading] = useState(true);
    const [imageLoading, setImageLoading] = useState(false);
    const [imageUrl, setImageUrl] = useState<string | null>(null);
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
                    text: `Here is my current location: ${position.lat}, ${position.lng}`,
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
        const coordinatesText = `${position.lat}, ${position.lng}`;
         navigator.clipboard.writeText(coordinatesText).then(() => {
            toast({
                title: "Coordinates Copied!",
                description: "Your GPS coordinates have been copied to the clipboard.",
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
            <div className="flex-1 flex items-center justify-center p-4">
                 <Card className="w-full max-w-md">
                    <CardHeader className="text-center">
                        <CardTitle>My Location</CardTitle>
                        <CardDescription>
                           Your current location based on your geographical coordinates.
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
                            <div className="p-4 border rounded-lg bg-muted/50 text-center">
                                <div className="relative w-full aspect-video rounded-md overflow-hidden mb-4 bg-muted">
                                    {imageLoading ? (
                                         <Skeleton className="w-full h-full" />
                                    ) : imageUrl ? (
                                        <Image src={imageUrl} alt="Map of location" layout="fill" objectFit="cover" data-ai-hint="satellite map" />
                                    ): (
                                         <div className="w-full h-full flex items-center justify-center text-muted-foreground">Could not load map</div>
                                    )}
                                </div>
                                <p className="font-mono text-sm">{position.lat.toFixed(6)}, {position.lng.toFixed(6)}</p>
                            </div>
                        )}
                         <div className="flex gap-2">
                             <Button onClick={handleCopyToClipboard} variant="secondary" className="w-full" disabled={!position}>
                                <Copy className="mr-2 h-4 w-4"/>
                                Copy Coordinates
                            </Button>
                             <Button onClick={handleShare} disabled={!position || loading} className="w-full">
                                <Share2 className="mr-2 h-4 w-4"/>
                                Share Location Link
                            </Button>
                        </div>
                    </CardContent>
                 </Card>
            </div>
        </main>
    );
}
