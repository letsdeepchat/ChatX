
"use client";

import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogFooter
} from "@/components/ui/dialog";
import { Button } from "../ui/button";
import { Calendar } from "../ui/calendar";
import { useState } from "react";
import { BellPlus } from "lucide-react";
import { Input } from "../ui/input";
import { Label } from "../ui/label";

interface SetReminderModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSetReminder: (date: Date) => void;
}

export function SetReminderModal({ isOpen, onClose, onSetReminder }: SetReminderModalProps) {
  const [date, setDate] = useState<Date | undefined>(new Date());
  const [time, setTime] = useState<string>("09:00");

  const handleSetReminder = () => {
    if (date && time) {
      const [hours, minutes] = time.split(":").map(Number);
      
      const newDate = new Date(date);
      newDate.setHours(hours, minutes, 0, 0);

      onSetReminder(newDate);
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2"><BellPlus size={20}/> Set a reminder</DialogTitle>
          <DialogDescription>
            You will be notified at the selected date and time.
          </DialogDescription>
        </DialogHeader>
        <div className="py-4 flex flex-col items-center gap-4">
            <Calendar
                mode="single"
                selected={date}
                onSelect={setDate}
                className="rounded-md border"
            />
             <div className="w-full max-w-xs">
                <Label htmlFor="reminder-time">Time</Label>
                <Input 
                    id="reminder-time"
                    type="time"
                    value={time}
                    onChange={(e) => setTime(e.target.value)}
                />
            </div>
        </div>
        <DialogFooter>
          <Button variant="ghost" onClick={onClose}>Cancel</Button>
          <Button onClick={handleSetReminder} disabled={!date || !time}>Set Reminder</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
