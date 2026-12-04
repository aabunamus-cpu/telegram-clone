import type { Channel, Chat, Contact, Group } from '@/types';

export function formatCount(n: number): string {
  if (n >= 1_000_000) return `${(n / 1_000_000).toFixed(1).replace(/\.0$/, '')}M`;
  if (n >= 1_000) return `${(n / 1_000).toFixed(1).replace(/\.0$/, '')}K`;
  return String(n);
}

export function subscriberLabel(n: number): string {
  return `${formatCount(n)} ${n === 1 ? 'subscriber' : 'subscribers'}`;
}

export function initials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (!parts.length) return '?';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
}

export function nowTime(): string {
  const d = new Date();
  return `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`;
}

export function firstParam(value: string | string[] | undefined): string {
  if (Array.isArray(value)) return value[0] ?? '';
  return value ?? '';
}

export interface ChatDisplay {
  title: string;
  subtitle: string;
  photo?: Chat['kind'] extends never ? never : any;
  color: string;
  online?: boolean;
  contact?: Contact;
  group?: Group;
  channel?: Channel;
}

export function resolveChat(
  chat: Chat | undefined,
  contacts: Contact[],
  groups: Group[],
  channels: Channel[],
): ChatDisplay {
  if (!chat) return { title: 'Unknown', subtitle: '', color: '#8A9299' };
  if (chat.kind === 'private') {
    const contact = contacts.find((c) => c.id === chat.refId);
    return {
      title: contact?.name ?? 'Unknown',
      subtitle: contact?.status ?? 'last seen recently',
      photo: contact?.photo,
      color: contact?.color ?? '#8A9299',
      online: contact?.online,
      contact,
    };
  }
  if (chat.kind === 'group') {
    const group = groups.find((g) => g.id === chat.refId);
    return {
      title: group?.name ?? 'Group',
      subtitle: group ? `${group.members.length} members` : 'group',
      photo: group?.photo,
      color: group?.color ?? '#8774E1',
      group,
    };
  }
  const channel = channels.find((c) => c.id === chat.refId);
  return {
    title: channel?.name ?? 'Channel',
    subtitle: channel ? subscriberLabel(channel.subscribers) : 'channel',
    photo: channel?.photo,
    color: channel?.color ?? '#3390EC',
    channel,
  };
}
