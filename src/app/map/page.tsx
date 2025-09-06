
"use client";
import { useState, useEffect, useMemo } from "react";
import { GoogleMap, useLoadScript, MarkerF } from "@react-google-maps/api";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { MainSidebar } from "@/components/main-sidebar";

export default function MapPage() {
    const router = useRouter();
    const [currentPosition, setCurrentPosition] = useState<{ lat: number; lng: number } | null>(null);
    const [error, setError] = useState<string | null>(null);

    const { isLoaded, loadError } = useLoadScript({
        googleMapsApiKey: process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY!,
    });

    useEffect(() => {
        if (navigator.geolocation) {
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
        } else {
            setError("Geolocation is not supported by this browser.");
            // Fallback to a default location
            setCurrentPosition({ lat: 37.7749, lng: -122.4194 });
        }
    }, []);

    const mapContainerStyle = {
        width: "100%",
        height: "100%",
    };

    const center = useMemo(() => currentPosition, [currentPosition]);

    const renderMap = () => {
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
                <div className="absolute top-4 left-4 z-10">
                    <Button onClick={() => router.push('/')}>Back to Home</Button>
                </div>
                {renderMap()}
            </div>
        </main>
    );
}