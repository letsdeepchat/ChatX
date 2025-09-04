"use client";

import { useFormStatus, useActionState, useEffect, useState, forwardRef } from "react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { BrainCircuit } from "lucide-react";
import type { Message } from "@/lib/types";
import { getSummaryAction } from "@/app/actions";
import { useToast } from "@/hooks/use-toast";
import { ScrollArea } from "./ui/scroll-area";
import { DropdownMenuItem } from "./ui/dropdown-menu";

interface SummaryModalProps {
  chatHistory: Message[];
}

const initialState = {
  message: "",
};

function SubmitButton() {
  const { pending } = useFormStatus();
  return (
    <Button type="submit" disabled={pending}>
      {pending ? "Generating..." : "Generate Summary"}
    </Button>
  );
}

export function SummaryModal({ chatHistory }: SummaryModalProps) {
  const [state, formAction] = useActionState(getSummaryAction, initialState);
  const { toast } = useToast();
  const [open, setOpen] = useState(false);

  const formattedHistory = chatHistory
    .map((msg) => `${msg.sender.name}: ${msg.text}`)
    .join("\n");

  useEffect(() => {
    if (state.message && state.message !== initialState.message) {
      if (
        state.message.includes("Failed") ||
        state.message.includes("Invalid")
      ) {
        toast({
          title: "Error",
          description: state.message,
          variant: "destructive",
        });
      }
    }
  }, [state, toast]);
  
  const TriggerItem = forwardRef<HTMLDivElement, {children: React.ReactNode}>(({children}, ref) => (
      <div ref={ref} onClick={() => setOpen(true)}>{children}</div>
    ))
  TriggerItem.displayName = 'TriggerItem';


  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
         <TriggerItem>
            <DropdownMenuItem onSelect={(e) => e.preventDefault()}>
                <BrainCircuit className="mr-2 h-4 w-4" />
                <span>Summarize</span>
            </DropdownMenuItem>
         </TriggerItem>
      </DialogTrigger>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Chat Summary</DialogTitle>
          <DialogDescription>
            Generate an AI-powered summary of the conversation.
          </DialogDescription>
        </DialogHeader>
        <form action={formAction} className="space-y-4">
            <input type="hidden" name="chatHistory" value={formattedHistory} />
            <div className="text-sm text-muted-foreground">
              <p className="font-semibold text-foreground mb-2">Full Conversation:</p>
              <ScrollArea className="h-32 rounded-md border p-2">
                <p className="whitespace-pre-wrap">{formattedHistory}</p>
              </ScrollArea>
            </div>
            {state?.message &&
              !state.message.includes("Failed") &&
              !state.message.includes("Invalid") && (
                <div className="p-3 bg-muted rounded-md border text-sm">
                  <h3 className="font-semibold mb-2 text-foreground">Summary:</h3>
                  <p>{state.message}</p>
                </div>
              )}
          <DialogFooter>
            <SubmitButton />
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
