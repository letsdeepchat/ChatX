import { chats } from "@/lib/data";
import { Chat } from "@/components/chat/chat";

export default function Home() {
  return (
    <div className="h-dvh w-screen flex items-center justify-center p-0 m-0 overflow-hidden bg-background">
      <Chat chats={chats} />
    </div>
  );
}
