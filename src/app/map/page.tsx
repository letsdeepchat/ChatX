
"use client";
import { useState, useEffect, useMemo } from "react";
import { GoogleMap, useLoadScript, MarkerF } from "@react-google-maps/api";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { MainSidebar } from "@/components/main-sidebar";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Terminal } from "lucide-react";

export default function MapPage() {
    const router = useRouter();
    const [currentPosition, setCurrentPosition] = useState<{ lat: number; lng: number } | null>(null);
    const [error, setError] = useState<string | null>(null);

    const apiKey = process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY;
    const isApiKeyValid = apiKey && apiKey !== "YOUR_GOOGLE_MAPS_API_KEY";

    const { isLoaded, loadError } = useLoadScript({
        googleMapsApiKey: apiKey!,
        disabled: !isApiKeyValid,
    });

    useEffect(() => {
        if (isApiKeyValid && navigator.geolocation) {
            navigator.geolocation.getCurrentPosition(
                (position) => {
                    setCurrentPosition({
                        lat: position.coords.latitude,
                        lng: position.coords.longitude,
                    });
                },
                (error) => {
                    setError(`Error getting location: ${error.message}`);
                    console.error("Geolocation error:", error);
                     // Fallback to a default location if user denies permission
                    setCurrentPosition({ lat: 37.7749, lng: -122.4194 }); 
                }
            );
        } else if (isApiKeyValid) {
            setError("Geolocation is not supported by this browser.");
            // Fallback to a default location
            setCurrentPosition({ lat: 37.7749, lng: -122.4194 });
        }
    }, [isApiKeyValid]);

    const mapContainerStyle = {
        width: "100%",
        height: "100%",
    };

    const center = useMemo(() => currentPosition, [currentPosition]);

    const renderMap = () => {
        if (!isApiKeyValid) {
            return (
                <div className="flex items-center justify-center h-full">
                    <Card className="w-full max-w-lg">
                        <CardHeader>
                            <CardTitle>Google Maps Not Configured</CardTitle>
                            <CardDescription>
                                To use this feature, you need to provide a Google Maps API key.
                            </CardDescription>
                        </CardHeader>
                        <CardContent>
                            <Alert>
                                <Terminal className="h-4 w-4" />
                                <AlertTitle>Action Required</AlertTitle>
                                <AlertDescription>
                                    <p>1. Go to the Google Cloud Console and create a new API key with "Maps JavaScript API" enabled.</p>
                                    <p>2. Open the `.env` file in your project.</p>
                                    <p>3. Replace `"YOUR_GOOGLE_MAPS_API_KEY"` with your actual key.</p>
                                    <p className="mt-2 font-mono bg-muted p-2 rounded-md text-xs">
                                        NEXT_PUBLIC_GOOGLE_MAPS_API_KEY="YOUR_ACTUAL_API_KEY"
                                    </p>
                                </AlertDescription>
                            </Alert>
                             <Button onClick={() => router.push('/')} className="mt-4 w-full">Go Back Home</Button>
                        </CardContent>
                    </Card>
                </div>
            )
        }

        if (loadError || error) {
            return (
                <div className="text-center text-destructive">
                    <p>Sorry, the map could not be loaded.</p>
                    <p>{error || loadError?.message}</p>
                    <Button onClick={() => router.push('/')} className="mt-4">Go Home</Button>
                </div>
            )
        }

        if (!isLoaded || !center) {
            return <div>Loading Map...</div>;
        }

        return (
            <GoogleMap
                mapContainerStyle={mapContainerStyle}
                zoom={14}
                center={center}
                options={{
                  disableDefaultUI: true,
                  zoomControl: true,
                }}
            >
                <MarkerF position={center} />
            </GoogleMap>
        );
    };

    return (
        <main className="h-dvh w-screen flex p-0 m-0 overflow-hidden bg-background">
            <div className="w-16">
                 <MainSidebar activeView="map" setActiveView={() => {}} onSelectAiChat={() => {}} />
            </div>
            <div className="flex-1 relative">
                {!isApiKeyValid && (
                     <div className="absolute top-4 left-4 z-10">
                        <Button onClick={() => router.push('/')}>Back to Home</Button>
                    </div>
                )}
                {renderMap()}
            </div>
        </main>
    );
}
