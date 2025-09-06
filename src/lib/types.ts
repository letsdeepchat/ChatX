
import type { StaticImageData } from "next/image";

export type User = {
  id: string;
  avatar: string;
  name: string;
  username?: string;
  dataAiHint?: string;
  isTyping?: boolean;
  role?: 'Admin' | 'Member';
};

export type Story = {
    id: string;
    type: 'image' | 'video';
    url: string;
    duration: number; // in seconds
    timestamp: string;
    header?: string;
    text?: string;
}

export type StatusUpdate = {
    userId: string;
    user: Pick<User, 'id' | 'name' | 'avatar' | 'dataAiHint'>;
    stories: Story[];
    allViewed?: boolean;
}

export type LinkPreview = {
  url: string;
  title: string;
  description: string;
  imageUrl?: string;
}

export type Attachment = {
  name: string;
  type: string;
  url: string;
  size?: number;
};

export type Message = {
  id: string;
  sender: User;
  text: string;
  timestamp: string;
  reactions?: { emoji: string; users: Pick<User, 'id' | 'name'>[] }[];
  isPinned?: boolean;
  audioSrc?: string;
  linkPreview?: LinkPreview;
  attachment?: Attachment;
  replyTo?: Message;
  isBookmarked?: boolean;
  reminder?: string;
};

export type Chat = {
  id:string;
  users: User[];
  messages: Message[];
  isGroup?: boolean;
  groupName?: string;
  groupAvatar?: string;
  admins?: string[];
  dataAiHint?: string;
  pinnedMessage?: Message;
  unreadCount?: number;
  isFavorite?: boolean;
};
