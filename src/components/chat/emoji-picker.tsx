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
  asChild?: boolean;
}

export function EmojiPicker({ onSelect, asChild }: EmojiPickerProps) {
  const trigger = (
    <Button variant="ghost" size="icon" className="h-10 w-10 shrink-0">
        <Smile size={24} className="text-muted-foreground" />
    </Button>
  );
  
  return (
    <Popover>
      <PopoverTrigger asChild={asChild}>
        {asChild ? (
            <Button variant="ghost" size="icon" className="h-8 w-8">
              <Smile size={20} />
            </Button>
          ) : (
            <Button variant="ghost" size="icon" className="h-10 w-10 shrink-0">
              <Smile size={24} className="text-muted-foreground" />
            </Button>
          )
        }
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
