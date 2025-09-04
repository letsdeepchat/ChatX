import Image from "next/image";
import { cn } from "@/lib/utils";
import type { Message as MessageType, User } from "@/lib/types";
import { Lock } from "lucide-react";
import { EmojiPicker } from "./emoji-picker";

interface MessageProps {
  message: MessageType;
  isCurrentUser: boolean;
  isGroupMessage: boolean;
  isNextMessageFromSameSender: boolean;
}

export function Message({ message, isCurrentUser, isGroupMessage, isNextMessageFromSameSender }: MessageProps) {
  return (
    <div
      className={cn(
        "flex items-start gap-2 group",
        { "justify-end": isCurrentUser },
        isNextMessageFromSameSender ? "mb-0.5" : "mb-2"
      )}
    >
      {!isCurrentUser && (
        <div className="w-8 h-8 flex-shrink-0">
          {!isNextMessageFromSameSender && (
            <Image
              src={message.sender.avatar}
              alt={message.sender.name}
              width={32}
              height={32}
              className="rounded-full"
              data-ai-hint={message.sender.dataAiHint}
            />
          )}
        </div>
      )}
      <div
        className={cn(
          "max-w-xs md:max-w-md p-2 rounded-lg relative shadow",
          isCurrentUser
            ? "bg-[#dcf8c6] text-black rounded-br-none"
            : "bg-white text-black rounded-bl-none dark:bg-neutral-700 dark:text-white"
        )}
      >
        {!isCurrentUser && isGroupMessage && !isNextMessageFromSameSender && (
          <p className="text-xs font-semibold text-accent mb-1">
            {message.sender.name}
          </p>
        )}
        <p className="text-sm">{message.text}</p>
        <div className="flex items-center gap-1 mt-1 text-xs opacity-70 justify-end">
          <Lock size={10} className="flex-shrink-0"/>
          <span>{message.timestamp}</span>
        </div>
        {message.reactions && message.reactions.length > 0 && (
          <div className="absolute -bottom-3 right-2 flex items-center gap-1">
            {message.reactions.map((r, i) => (
              <div
                key={i}
                className="bg-card border rounded-full px-1.5 py-0.5 text-xs shadow-sm"
              >
                {r.emoji} {r.users.length > 1 ? r.users.length : ''}
              </div>
            ))}
          </div>
        )}

        <div
          className={cn(
            "absolute top-1/2 -translate-y-1/2 opacity-0 group-hover:opacity-100 transition-opacity",
            isCurrentUser ? "-left-10" : "-right-10"
          )}
        >
          <EmojiPicker onSelect={(emoji) => console.log(emoji)} />
        </div>
      </div>
    </div>
  );
}
