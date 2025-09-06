
"use client";

import { useAuth } from "@/context/auth-context";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { useForm, Controller } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Button, buttonVariants } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Skeleton } from "@/components/ui/skeleton";
import { auth } from "@/firebase";
import { users } from "@/lib/data";
import type { User } from "@/lib/types";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useToast } from "@/hooks/use-toast";
import { PenSquare } from "lucide-react";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog"


const profileSchema = z.object({
  displayName: z.string().min(2, "Name must be at least 2 characters."),
  username: z.string().min(3, "Username must be at least 3 characters.").regex(/^[a-zA-Z0-9_]+$/, "Username can only contain letters, numbers, and underscores."),
});

type ProfileFormData = z.infer<typeof profileSchema>;

export default function ProfilePage() {
  const { user, loading } = useAuth();
  const router = useRouter();
  const [appUser, setAppUser] = useState<User | null>(null);
  const [isEditing, setIsEditing] = useState(false);
  const { toast } = useToast();

  const { control, handleSubmit, reset, formState: { errors } } = useForm<ProfileFormData>({
    resolver: zodResolver(profileSchema),
    defaultValues: {
      displayName: "",
      username: "",
    }
  });

  useEffect(() => {
    if (!loading && !user) {
      router.push("/login");
    } else if (user) {
      const loggedInUser = users.find(u => u.id === 'user1'); // Mock finding user
      const userData = {
        ...loggedInUser,
        name: user.displayName || loggedInUser?.name || "",
        avatar: user.photoURL || loggedInUser?.avatar || "",
      }
      setAppUser(userData as User);
      reset({
        displayName: user.displayName || loggedInUser?.name || "",
        username: loggedInUser?.username || ""
      });
    }
  }, [user, loading, router, reset]);

  const handleLogout = async () => {
    await auth.signOut();
    router.push("/login");
  };

  const handleDeleteAccount = async () => {
    // In a real app, you would also delete user data from your database.
    try {
      await auth.signOut();
      toast({
        title: "Account Deleted",
        description: "Your account has been successfully deleted.",
      });
      router.push("/login");
    } catch (error) {
       toast({
        title: "Error",
        description: "Failed to delete account. Please try again.",
        variant: "destructive",
      });
    }
  };
  
  const onSubmit = (data: ProfileFormData) => {
    if (!user) return;
    
    const userIndex = users.findIndex(u => u.id === 'user1');
    if (userIndex !== -1) {
      users[userIndex].name = data.displayName;
      users[userIndex].username = data.username;
    }
    
    setAppUser(prev => prev ? { ...prev, name: data.displayName, username: data.username } : null);
    
    toast({
      title: "Profile Updated",
      description: "Your changes have been saved successfully.",
    });

    setIsEditing(false);
  }

  const handleCancel = () => {
    if (appUser) {
        reset({ displayName: appUser.name, username: appUser.username });
    }
    setIsEditing(false);
  }

  if (loading || !user || !appUser) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-background p-4">
        <Card className="w-full max-w-md">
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
    <div className="flex items-center justify-center min-h-screen bg-background p-4">
      <form onSubmit={handleSubmit(onSubmit)} className="w-full max-w-md">
        <Card>
          <CardHeader className="items-center text-center relative">
            {!isEditing && (
              <Button 
                variant="ghost" 
                size="icon" 
                className="absolute top-4 right-4"
                onClick={() => setIsEditing(true)}
              >
                <PenSquare size={20} />
              </Button>
            )}
             <Avatar className="w-24 h-24">
                <AvatarImage src={user.photoURL || ""} alt={user.displayName || "User"} />
                <AvatarFallback>{user.displayName?.charAt(0)}</AvatarFallback>
              </Avatar>
          </CardHeader>
          <CardContent className="space-y-4">
             {isEditing ? (
              <div className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="displayName">Display Name</Label>
                  <Controller
                    name="displayName"
                    control={control}
                    render={({ field }) => <Input id="displayName" {...field} />}
                  />
                  {errors.displayName && <p className="text-sm text-destructive">{errors.displayName.message}</p>}
                </div>
                 <div className="space-y-2">
                  <Label htmlFor="username">Username</Label>
                   <Controller
                    name="username"
                    control={control}
                    render={({ field }) => <Input id="username" {...field} />}
                  />
                  {errors.username && <p className="text-sm text-destructive">{errors.username.message}</p>}
                </div>
              </div>
             ) : (
              <div className="text-center">
                <CardTitle className="text-2xl">{appUser.name}</CardTitle>
                <CardDescription>@{appUser.username}</CardDescription>
                <CardDescription className="pt-2">{user.email}</CardDescription>
              </div>
             )}
          </CardContent>
          <CardFooter className="flex flex-col gap-2">
            {isEditing ? (
              <div className="w-full flex gap-2">
                <Button variant="outline" className="w-full" onClick={handleCancel}>Cancel</Button>
                <Button type="submit" className="w-full">Save</Button>
              </div>
            ) : (
                <>
                  <Button onClick={() => router.push('/')} variant="outline" className="w-full">Back to Chat</Button>
                  <Button onClick={handleLogout} className="w-full">Log Out</Button>
                   <AlertDialog>
                    <AlertDialogTrigger asChild>
                       <Button variant="destructive" className="w-full">Delete Account</Button>
                    </AlertDialogTrigger>
                    <AlertDialogContent>
                      <AlertDialogHeader>
                        <AlertDialogTitle>Are you absolutely sure?</AlertDialogTitle>
                        <AlertDialogDescription>
                          This action cannot be undone. This will permanently delete your
                          account and remove your data from our servers.
                        </AlertDialogDescription>
                      </AlertDialogHeader>
                      <AlertDialogFooter>
                        <AlertDialogCancel>Cancel</AlertDialogCancel>
                        <AlertDialogAction onClick={handleDeleteAccount} className={buttonVariants({ variant: "destructive" })}>
                          Continue
                        </AlertDialogAction>
                      </AlertDialogFooter>
                    </AlertDialogContent>
                  </AlertDialog>
                </>
            )}
          </CardFooter>
        </Card>
      </form>
    </div>
  );
}
