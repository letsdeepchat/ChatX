"use client";

import { useAuth } from "@/context/auth-context";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Skeleton } from "@/components/ui/skeleton";
import { auth } from "@/firebase";
import { users } from "@/lib/data";
import type { User } from "@/lib/types";

export default function ProfilePage() {
  const { user, loading } = useAuth();
  const router = useRouter();
  const [appUser, setAppUser] = useState<User | null>(null);

  useEffect(() => {
    if (!loading && !user) {
      router.push("/login");
    } else if (user) {
      // In a real app, you'd fetch this from your database
      // For now, we find the user in our mock data
      const loggedInUser = users.find(u => u.id === 'user1');
      setAppUser(loggedInUser || null);
    }
  }, [user, loading, router]);

  const handleLogout = async () => {
    await auth.signOut();
    router.push("/login");
  };

  if (loading || !user) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-background">
        <Card className="w-full max-w-sm">
          <CardHeader className="items-center text-center">
            <Skeleton className="w-24 h-24 rounded-full" />
            <div className="space-y-2 mt-4">
              <Skeleton className="h-6 w-40" />
              <Skeleton className="h-4 w-60" />
            </div>
          </CardHeader>
          <CardContent className="space-y-4">
            <Skeleton className="h-10 w-full" />
             <Skeleton className="h-10 w-full" />
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="flex items-center justify-center min-h-screen bg-background">
      <Card className="w-full max-w-sm">
        <CardHeader className="items-center text-center">
          <Avatar className="w-24 h-24">
            <AvatarImage src={user.photoURL || ""} alt={user.displayName || "User"} />
            <AvatarFallback>{user.displayName?.charAt(0)}</AvatarFallback>
          </Avatar>
          <div className="p-4">
            <CardTitle className="text-2xl">{user.displayName}</CardTitle>
            {appUser?.username && (
              <CardDescription>@{appUser.username}</CardDescription>
            )}
            <CardDescription className="pt-2">{user.email}</CardDescription>
          </div>
        </CardHeader>
        <CardContent className="space-y-4">
          <Button onClick={() => router.push('/')} variant="outline" className="w-full">Back to Chat</Button>
          <Button onClick={handleLogout} variant="destructive" className="w-full">Log Out</Button>
        </CardContent>
      </Card>
    </div>
  );
}
