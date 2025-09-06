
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

interface SetReminderModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSetReminder: (date: Date) => void;
}

const timeSlots = [
  "09:00 AM", "12:00 PM", "03:00 PM", "06:00 PM"
];

export function SetReminderModal({ isOpen, onClose, onSetReminder }: SetReminderModalProps) {
  const [date, setDate] = useState<Date | undefined>(new Date());
  const [selectedTime, setSelectedTime] = useState<string>("09:00 AM");

  const handleSetReminder = () => {
    if (date) {
      const [time, period] = selectedTime.split(" ");
      let [hours, minutes] = time.split(":").map(Number);
      if (period === 'PM' && hours < 12) {
        hours += 12;
      }
      if (period === 'AM' && hours === 12) {
        hours = 0;
      }
      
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
        <div className="py-4 flex flex-col items-center">
            <Calendar
                mode="single"
                selected={date}
                onSelect={setDate}
                className="rounded-md border"
            />
            <div className="grid grid-cols-4 gap-2 mt-4 w-full">
                {timeSlots.map(time => (
                    <Button 
                        key={time}
                        variant={selectedTime === time ? "default" : "outline"}
                        onClick={() => setSelectedTime(time)}
                    >
                        {time}
                    </Button>
                ))}
            </div>
        </div>
        <DialogFooter>
          <Button variant="ghost" onClick={onClose}>Cancel</Button>
          <Button onClick={handleSetReminder} disabled={!date}>Set Reminder</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
