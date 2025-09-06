
"use client";

import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Share2, Copy, Loader2, Menu } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { getAddressAction } from "@/app/actions";
import { Skeleton } from "@/components/ui/skeleton";

interface ViewProps {
  isSidebarOpen: boolean;
  toggleSidebar: () => void;
}

export function MapView({ isSidebarOpen, toggleSidebar }: ViewProps) {
    const [position, setPosition] = useState<{ lat: number; lng: number } | null>(null);
    const [address, setAddress] = useState<string | null>(null);
    const [error, setError] = useState<string | null>(null);
    const [loading, setLoading] = useState(true);
    const [addressLoading, setAddressLoading] = useState(false);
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
                    fetchAddress(coords.lat, coords.lng);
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

    const fetchAddress = async (lat: number, lng: number) => {
        setAddressLoading(true);
        const { address, error } = await getAddressAction(lat, lng);
        if (error) {
            toast({
                title: "Address Lookup Failed",
                description: error,
                variant: "destructive"
            });
        } else {
            setAddress(address);
        }
        setAddressLoading(false);
    }

    const handleShare = async () => {
        if (!position) return;
        const locationUrl = `https://www.google.com/maps?q=${position.lat},${position.lng}`;

        if (navigator.share) {
            try {
                await navigator.share({
                    title: 'My Current Location',
                    text: `Here is my current location: ${address || ''}`,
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
        if (!address) return;
         navigator.clipboard.writeText(address).then(() => {
            toast({
                title: "Address Copied!",
                description: "Your address has been copied to the clipboard.",
            });
        }, () => {
            toast({
                title: "Could not copy",
                description: "Failed to copy address to clipboard.",
                variant: "destructive"
            });
        });
    }

    return (
        <main className="h-dvh w-screen flex p-0 m-0 overflow-hidden bg-background">
            <div className="flex-1 flex items-center justify-center p-4">
                 <Card className="w-full max-w-md text-center">
                    <CardHeader>
                        <CardTitle className="flex items-center gap-2 justify-center">
                            {!isSidebarOpen && <Button variant="ghost" size="icon" onClick={toggleSidebar} className="absolute left-4"><Menu size={20} /></Button>}
                           My Location
                        </CardTitle>
                        <CardDescription>
                           Your current address based on your geographical coordinates.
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
                            <div className="p-4 border rounded-lg bg-muted/50">
                                {addressLoading ? (
                                    <div className="space-y-2">
                                        <Skeleton className="h-5 w-3/4 mx-auto" />
                                        <Skeleton className="h-4 w-1/2 mx-auto" />
                                    </div>
                                ) : (
                                    <p className="font-semibold text-lg">{address || "Could not determine address."}</p>
                                )}
                            </div>
                        )}
                         <Button onClick={handleCopyToClipboard} variant="secondary" size="sm" disabled={!address || addressLoading}>
                            <Copy className="mr-2 h-4 w-4"/>
                            Copy Address
                        </Button>
                         <Button onClick={handleShare} disabled={!position || loading} className="w-full">
                            <Share2 className="mr-2 h-4 w-4"/>
                            Share Location Link
                        </Button>
                    </CardContent>
                 </Card>
            </div>
        </main>
    );
}
