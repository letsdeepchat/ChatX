
"use client";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useToast } from "@/hooks/use-toast";
import { useRouter } from "next/navigation";
import { useState } from "react";

export default function NewContactPage() {
    const router = useRouter();
    const { toast } = useToast();
    const [name, setName] = useState("");
    const [phone, setPhone] = useState("");

    const handleSave = () => {
        if (!name || !phone) {
            toast({
                title: "Incomplete Information",
                description: "Please enter both a name and phone number.",
                variant: "destructive"
            })
            return;
        }

        // In a real app, you would save this to your contacts list/database.
        console.log("New Contact:", { name, phone });

        toast({
            title: "Contact Saved!",
            description: `${name} has been added to your contacts.`
        })
        router.back();
    }

  return (
    <div className="flex items-center justify-center min-h-screen bg-background">
      <Card className="w-full max-w-sm">
        <CardHeader>
          <CardTitle>New Contact</CardTitle>
          <CardDescription>Add a new contact to your list.</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
            <div className="space-y-2">
                <Label htmlFor="name">Name</Label>
                <Input id="name" value={name} onChange={(e) => setName(e.target.value)} placeholder="John Doe" />
            </div>
             <div className="space-y-2">
                <Label htmlFor="phone">Phone</Label>
                <Input id="phone" type="tel" value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="+1 (555) 123-4567" />
            </div>
        </CardContent>
        <div className="p-6 pt-0 flex gap-2">
           <Button variant="outline" onClick={() => router.back()} className="w-full">Cancel</Button>
           <Button onClick={handleSave} className="w-full">Save</Button>
        </div>
      </Card>
    </div>
  );
}
