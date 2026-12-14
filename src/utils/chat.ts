import type { Channel, Chat, Contact, Group, MediaItem, Message } from '@/types';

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

/** Route for opening a chat row. */
export function chatPath(chat: Chat): string {
  if (chat.kind === 'group') return `/group/${chat.refId}`;
  if (chat.kind === 'channel') return `/channel/${chat.refId}`;
  return `/chat/${chat.refId}`;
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
    if (chat.refId === 'me') {
      return { title: 'Saved Messages', subtitle: 'your personal cloud', color: '#3390EC' };
    }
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

/**
 * Title used to scope shared media to a single conversation. The demo data has
 * no chat id on media items, so the sender name is the link back to the chat.
 */
export function chatDisplayTitle(
  refId: string,
  contacts: Contact[],
  groups: Group[],
  channels: Channel[],
): string {
  const contact = contacts.find((c) => c.id === refId);
  if (contact) return contact.name;
  const group = groups.find((g) => g.id === refId);
  if (group) return group.name;
  const channel = channels.find((c) => c.id === refId);
  if (channel) return channel.name;
  if (refId === 'me') return 'Saved Messages';
  return '';
}

/** Gallery items that belong to the conversation identified by refId. */
export function mediaForChat(
  media: MediaItem[],
  refId: string,
  contacts: Contact[],
  groups: Group[],
  channels: Channel[],
  chatMessages: Message[] = [],
): MediaItem[] {
  const fromMessages: MediaItem[] = chatMessages
    .filter((m) => !!m.image)
    .map((m) => ({
      id: `msg_${m.id}`,
      photo: m.image!,
      caption: m.caption ?? m.text,
      sender:
        m.senderId === 'me'
          ? 'You'
          : contacts.find((c) => c.id === m.senderId)?.name ?? 'Member',
      date: m.dateLabel ?? m.time,
    }));

  const dedupeAppend = (base: MediaItem[], extra: MediaItem[]) => {
    const seen = new Set(base.map((item) => item.photo));
    return [...base, ...extra.filter((item) => !seen.has(item.photo))];
  };

  if (refId === 'me') {
    return dedupeAppend(
      fromMessages,
      media.filter((item) => item.sender === 'You'),
    );
  }

  const group = groups.find((g) => g.id === refId);
  if (group) {
    const memberNames = new Set(
      group.members.map((m) =>
        m.contactId === 'me'
          ? 'You'
          : contacts.find((c) => c.id === m.contactId)?.name ?? '',
      ),
    );
    return dedupeAppend(
      fromMessages,
      media.filter((item) => memberNames.has(item.sender)),
    );
  }

  const channel = channels.find((c) => c.id === refId);
  if (channel) {
    const fromPosts: MediaItem[] = channel.posts
      .filter((p) => !!p.photo)
      .map((p) => ({
        id: `post_${p.id}`,
        photo: p.photo!,
        caption: p.caption ?? p.text,
        sender: channel.name,
        date: p.date,
      }));
    return dedupeAppend(fromMessages, fromPosts);
  }

  const contact = contacts.find((c) => c.id === refId);
  if (contact) {
    return dedupeAppend(
      fromMessages,
      media.filter((item) => item.sender === contact.name || item.sender === 'You'),
    );
  }

  return dedupeAppend(fromMessages, media);
}
