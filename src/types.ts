import type { ImageSourcePropType } from 'react-native';

export type AccentKey = 'blue' | 'green' | 'purple' | 'orange' | 'pink';
export type ThemeMode = 'light' | 'dark';

export interface Appearance {
  mode: ThemeMode;
  accent: AccentKey;
  textScale: number;
}

export interface User {
  name: string;
  username: string;
  phone: string;
  bio?: string;
  photo?: ImageSourcePropType;
  color: string;
}

export interface Contact {
  id: string;
  name: string;
  username: string;
  phone: string;
  status: string;
  bio?: string;
  color: string;
  photo?: ImageSourcePropType;
  online?: boolean;
}

export interface GroupMember {
  contactId: string;
  role: 'admin' | 'member';
}

export interface Group {
  id: string;
  name: string;
  about: string;
  photo?: ImageSourcePropType;
  color: string;
  members: GroupMember[];
}

export interface Reaction {
  emoji: string;
  count: number;
  active?: boolean;
}

export interface ChannelPost {
  id: string;
  text?: string;
  photo?: ImageSourcePropType;
  caption?: string;
  time: string;
  date: string;
  views: string;
  reactions: Reaction[];
}

export interface Channel {
  id: string;
  name: string;
  username: string;
  about: string;
  photo?: ImageSourcePropType;
  color: string;
  subscribers: number;
  posts: ChannelPost[];
}

export type ChatKind = 'private' | 'group' | 'channel';

export interface Chat {
  id: string;
  kind: ChatKind;
  refId: string;
  preview: string;
  time: string;
  pinned?: boolean;
  muted?: boolean;
  unread?: number;
}

export type AttachmentKind = 'pdf' | 'doc' | 'sheet' | 'ppt' | 'img' | 'other';

export interface Attachment {
  name: string;
  size: string;
  kind: AttachmentKind;
  uri?: string;
}

export interface VideoAttachment {
  photo?: ImageSourcePropType;
  duration: string;
  uri?: string;
}

export interface AudioAttachment {
  title?: string;
  duration: string;
  durationSec?: number;
  voice?: boolean;
  uri?: string;
  waveform?: number[];
}

export interface ReplyContext {
  id: string;
  senderName: string;
  preview: string;
}

export interface Message {
  id: string;
  senderId: 'me' | string;
  text?: string;
  time: string;
  status?: 'sent' | 'read';
  image?: ImageSourcePropType;
  caption?: string;
  file?: Attachment;
  video?: VideoAttachment;
  audio?: AudioAttachment;
  dateLabel?: string;
  replyTo?: ReplyContext;
}

export interface MediaItem {
  id: string;
  photo: ImageSourcePropType;
  caption?: string;
  sender: string;
  date: string;
}

export interface SharedFile {
  id: string;
  name: string;
  size: string;
  date: string;
  kind: AttachmentKind;
  uri?: string;
}

export interface SharedLink {
  id: string;
  title: string;
  domain: string;
  url: string;
  photo?: ImageSourcePropType;
}

export interface Country {
  name: string;
  flag: string;
  dialCode: string;
  iso: string;
}
