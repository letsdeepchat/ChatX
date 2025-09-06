
import type { User, Chat } from "@/lib/types";

export const users: User[] = [
  { id: "user1", name: "You", username: "you_user", avatar: "https://picsum.photos/seed/you/40/40", dataAiHint: 'person face' },
  { id: "user2", name: "Bob", username: "bob_the_builder", avatar: "https://picsum.photos/seed/bob/40/40", dataAiHint: 'man face' },
  { id: "user3", name: "Charlie", username: "charlie_chaplin", avatar: "https://picsum.photos/seed/charlie/40/40", dataAiHint: 'person face' },
  { id: "user4", name: "David", username: "david_goliath", avatar: "https://picsum.photos/seed/david/40/40", dataAiHint: 'man portrait' },
  { id: "user5", name: "Eve", username: "eve_online", avatar: "https://picsum.photos/seed/eve/40/40", dataAiHint: 'woman portrait' },
  { id: "ai", name: "AI Assistant", username: "ai_assistant", avatar: "https://picsum.photos/seed/ai/40/40", dataAiHint: 'robot face' },
];

const [user1, user2, user3, user4, eve, ai] = users;

export const chats: Chat[] = [
  {
    id: "ai-chat",
    users: [user1, ai],
    isGroup: false,
    messages: [
      { id: "msg-ai-1", sender: ai, text: "Hello! I'm your AI Assistant. How can I help you today?", timestamp: "now" },
    ],
  },
  {
    id: "chat1",
    users: [user1, user2],
    unreadCount: 2,
    isFavorite: true,
    messages: [
      { id: "msg1", sender: user1, text: "Hey Bob, how's it going?", timestamp: "5m ago" },
      { id: "msg2", sender: user2, text: "Hey! I'm good, just working on the ConnectSphere project. You?", timestamp: "4m ago", reactions: [{emoji: "👍", users: [{id: 'user1', name: 'You'}]}] },
      { id: "msg3", sender: user1, text: "Same here! The new UI is looking great. Love the purple.", timestamp: "3m ago" },
    ],
  },
  {
    id: "chat2",
    isGroup: true,
    groupName: "Project Team",
    groupAvatar: "https://picsum.photos/seed/team/40/40",
    dataAiHint: 'teamwork logo',
    admins: ['user1'],
    users: [
        {...user1, role: 'Admin'}, 
        {...user2, role: 'Member'}, 
        {...user3, role: 'Member'}
    ],
    messages: [
      { id: "msg4", sender: user3, text: "Hey team, what's the status on the file sharing feature?", timestamp: "1h ago" },
      { id: "msg5", sender: user2, text: "Almost done. Just need to add the final UI touches.", timestamp: "55m ago" },
      { id: "msg6", sender: user1, text: "Great! I'll test it once it's pushed.", timestamp: "50m ago" },
      { id: "msg7", sender: user1, text: "By the way, did you see the new AI summary feature? It's pretty cool.", timestamp: "45m ago" },
      { id: "msg8", sender: user3, text: "No, I haven't! I'll check it out. End-to-end encryption is also a must-have.", timestamp: "40m ago" },
      { id: "msg9", sender: user2, text: "Absolutely, security first. We have a lock icon to show it's active.", timestamp: "35m ago" },
    ],
  },
  {
    id: "chat3",
    users: [user1, user4],
    messages: [
      { id: "msg10", sender: user4, text: "Want to grab lunch?", timestamp: "2d ago" },
      { id: "msg11", sender: user1, text: "Sure, how about tomorrow?", timestamp: "2d ago" },
    ],
  },
];
