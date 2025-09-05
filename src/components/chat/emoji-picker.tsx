"use client";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { Button } from "@/components/ui/button";
import { Smile } from "lucide-react";
import { AnimatePresence, motion } from "framer-motion";

const EMOJIS = ["👍", "❤️", "😂", "😮", "😢", "🙏", "🔥", "🎉", "😊", "🤔", "🙌", "💯"];

interface EmojiPickerProps {
  onSelect: (emoji: string) => void;
  children?: React.ReactNode;
}

export function EmojiPicker({ onSelect, children }: EmojiPickerProps) {
  // If children are provided, this component will act as a trigger wrapper
  if (children) {
    return (
      <Popover>
        <PopoverTrigger asChild>{children}</PopoverTrigger>
        <PopoverContent className="w-auto p-2 border bg-card shadow-xl rounded-xl mb-2">
          <div className="grid grid-cols-6 gap-1">
            {EMOJIS.map((emoji) => (
              <Button
                key={emoji}
                variant="ghost"
                size="icon"
                className="text-2xl hover:bg-accent/50 rounded-full w-10 h-10"
                onClick={() => onSelect(emoji)}
              >
                {emoji}
              </Button>
            ))}
          </div>
        </PopoverContent>
      </Popover>
    );
  }

  // Default implementation with its own button trigger
  return (
    <Popover>
      <PopoverTrigger asChild>
        <Button variant="ghost" size="icon" className="h-10 w-10 shrink-0">
          <Smile size={24} className="text-muted-foreground" />
        </Button>
      </PopoverTrigger>
      <PopoverContent className="w-auto p-2 border bg-card shadow-xl rounded-xl mb-2">
        <AnimatePresence>
          <motion.div 
            className="grid grid-cols-6 gap-1"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 10 }}
          >
            {EMOJIS.map((emoji, index) => (
              <motion.div
                key={emoji}
                initial={{ opacity: 0, scale: 0.5 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: index * 0.02 }}
              >
                <Button
                  variant="ghost"
                  size="icon"
                  className="text-2xl hover:bg-accent/50 rounded-full w-10 h-10"
                  onClick={() => onSelect(emoji)}
                >
                  {emoji}
                </Button>
              </motion.div>
            ))}
          </motion.div>
        </AnimatePresence>
      </PopoverContent>
    </Popover>
  );
}
