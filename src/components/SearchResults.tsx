import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import React, { useMemo } from 'react';
import { Pressable, ScrollView, StyleSheet, View, type ImageSourcePropType } from 'react-native';
import { useApp, useTheme } from '@/store/AppStore';
import type { Chat, Message } from '@/types';
import { chatPath, resolveChat, subscriberLabel } from '@/utils/chat';
import { Avatar } from './Avatar';
import { ChatRow } from './ChatRow';
import { EmptyState } from './EmptyState';
import { SectionLabel } from './SettingsRow';
import { Icon, Txt } from './Txt';

interface SearchResultsProps {
  query: string;
  /** Hide the empty "search your chats" state when the query is blank. */
  hideEmptyQuery?: boolean;
  /** Show the most recent chats before the user types anything. */
  recentOnEmpty?: boolean;
  bottomPadding?: number;
  onOpenChat?: (chat: Chat) => void;
}

interface MessageHit {
  key: string;
  chat: Chat;
  chatTitle: string;
  chatPhoto?: ImageSourcePropType;
  chatColor: string;
  sender?: string;
  text: string;
  time: string;
}

/** Lower-case the query and drop a leading @ so "@maya" and "maya" match the same things. */
function normalizeQuery(value: string): string {
  return value.trim().toLowerCase().replace(/^@+/, '');
}

function normalizePhoneDigits(value: string): string {
  const digits = value
    .replace(/[\u0660-\u0669]/g, (digit) => String(digit.charCodeAt(0) - 0x0660))
    .replace(/[\u06f0-\u06f9]/g, (digit) => String(digit.charCodeAt(0) - 0x06f0))
    .replace(/\D/g, '');
  return digits.startsWith('00') ? digits.slice(2) : digits;
}

/** Match a query against names, usernames and phone numbers. */
function matchesFields(fields: (string | undefined)[], needle: string): boolean {
  const haystack = fields.filter(Boolean).join(' ').toLowerCase();
  if (haystack.includes(needle)) return true;
  const needleDigits = normalizePhoneDigits(needle);
  if (needleDigits.length < 3) return false;
  return fields.some((field) => {
    if (!field) return false;
    const fieldDigits = normalizePhoneDigits(field);
    if (fieldDigits.includes(needleDigits)) return true;
    return needleDigits.length >= 7 && fieldDigits.endsWith(needleDigits);
  });
}

function previewOf(message: Message): string {
  return message.text ?? message.caption ?? message.file?.name ?? 'Attachment';
}

/**
 * Global search results: existing chats, people who are not in the chat list,
 * groups, channels and messages. Shared by the search screen and the desktop sidebar.
 */
export function SearchResults({ query, hideEmptyQuery, recentOnEmpty, bottomPadding = 24, onOpenChat }: SearchResultsProps) {
  const router = useRouter();
  const theme = useTheme();
  const { state, dispatch, ensurePrivateChat } = useApp();
  const needle = normalizeQuery(query);

  const chatResults = useMemo(() => {
    if (!needle) return [];
    return state.chats.filter((chat) => {
      const info = resolveChat(chat, state.contacts, state.groups, state.channels);
      const contact =
        chat.kind === 'private' ? state.contacts.find((c) => c.id === chat.refId) : undefined;
      const group = chat.kind === 'group' ? state.groups.find((g) => g.id === chat.refId) : undefined;
      const channel =
        chat.kind === 'channel' ? state.channels.find((c) => c.id === chat.refId) : undefined;
      return matchesFields(
        [info.title, contact?.username, contact?.phone, group?.about, channel?.username, channel?.about],
        needle,
      );
    });
  }, [needle, state.chats, state.contacts, state.groups, state.channels]);

  /** People from the contacts list that don't have a conversation yet. */
  const contactResults = useMemo(() => {
    if (!needle) return [];
    const existing = new Set(state.chats.filter((c) => c.kind === 'private').map((c) => c.refId));
    return state.contacts.filter(
      (contact) =>
        !existing.has(contact.id) &&
        matchesFields([contact.name, contact.username, contact.phone], needle),
    );
  }, [needle, state.chats, state.contacts]);

  const groupResults = useMemo(() => {
    if (!needle) return [];
    const existing = new Set(state.chats.filter((c) => c.kind === 'group').map((c) => c.refId));
    return state.groups.filter(
      (group) => !existing.has(group.id) && matchesFields([group.name, group.about], needle),
    );
  }, [needle, state.chats, state.groups]);

  const channelResults = useMemo(() => {
    if (!needle) return [];
    const existing = new Set(state.chats.filter((c) => c.kind === 'channel').map((c) => c.refId));
    return state.channels.filter(
      (channel) =>
        !existing.has(channel.id) &&
        matchesFields([channel.name, channel.username, channel.about], needle),
    );
  }, [needle, state.chats, state.channels]);

  const messageResults = useMemo<MessageHit[]>(() => {
    if (!needle) return [];
    const hits: MessageHit[] = [];

    for (const [chatId, list] of Object.entries(state.messages)) {
      const existingChat = state.chats.find((c) => c.id === chatId);
      const kind = state.groups.some((g) => g.id === chatId)
        ? 'group'
        : state.channels.some((c) => c.id === chatId)
          ? 'channel'
          : state.contacts.some((c) => c.id === chatId) || chatId === 'me'
            ? 'private'
            : null;
      if (!existingChat && !kind) continue;
      const chat: Chat =
        existingChat ?? { id: chatId, kind: kind!, refId: chatId, preview: '', time: '' };
      const info = resolveChat(chat, state.contacts, state.groups, state.channels);
      for (const message of list) {
        if (!previewOf(message).toLowerCase().includes(needle)) continue;
        const sender =
          message.senderId === 'me'
            ? 'You'
            : state.contacts.find((c) => c.id === message.senderId)?.name ?? info.title;
        hits.push({
          key: `${chatId}_${message.id}`,
          chat,
          chatTitle: info.title,
          chatPhoto: info.photo,
          chatColor: info.color,
          sender,
          text: previewOf(message),
          time: message.time,
        });
        if (hits.length >= 20) return hits;
      }
    }

    // Channel posts are broadcast-only, but they should still be discoverable.
    for (const channel of state.channels) {
      const chat =
        state.chats.find((c) => c.kind === 'channel' && c.refId === channel.id) ??
        ({ id: channel.id, kind: 'channel', refId: channel.id, preview: '', time: '' } as Chat);
      for (const post of channel.posts) {
        const text = post.text ?? post.caption ?? (post.photo ? 'Photo' : 'Post');
        if (!text.toLowerCase().includes(needle)) continue;
        hits.push({
          key: `${channel.id}_${post.id}`,
          chat,
          chatTitle: channel.name,
          chatPhoto: channel.photo,
          chatColor: channel.color,
          text,
          time: post.time,
        });
        if (hits.length >= 20) return hits;
      }
    }

    return hits;
  }, [needle, state.messages, state.chats, state.channels, state.contacts, state.groups]);

  const hasResults =
    chatResults.length > 0 ||
    contactResults.length > 0 ||
    groupResults.length > 0 ||
    channelResults.length > 0 ||
    messageResults.length > 0;
  const phoneDigits = normalizePhoneDigits(query);
  const canCreatePhoneContact = !hasResults && phoneDigits.length >= 7;

  const openChat = (chat: Chat) => {
    if (onOpenChat) onOpenChat(chat);
    else router.push(chatPath(chat) as never);
  };

  const startPhoneContact = () => {
    const id = `c_phone_${phoneDigits}`;
    const contact = {
      id,
      name: query.trim(),
      username: '',
      phone: query.trim(),
      status: 'new contact',
      color: '#3390EC',
    };
    const chat: Chat = {
      id,
      kind: 'private',
      refId: id,
      preview: 'Start a conversation',
      time: 'now',
    };
    dispatch({ type: 'ADD_PHONE_CONTACT', contact, chat });
    openChat(chat);
  };

  /** Open a contact, group or channel that may not be in the chat list yet. */
  const openEntity = (kind: 'private' | 'group' | 'channel', refId: string, preview: string) => {
    if (kind === 'private') {
      ensurePrivateChat(refId);
    } else if (!state.chats.some((c) => c.kind === kind && c.refId === refId)) {
      dispatch({ type: 'ADD_CHAT', chat: { id: refId, kind, refId, preview, time: 'now' } });
    }
    openChat({ id: refId, kind, refId, preview, time: 'now' });
  };

  if (!needle && hideEmptyQuery) return null;

  if (!needle && recentOnEmpty) {
    return (
      <ScrollView
        style={{ flex: 1 }}
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={{ paddingBottom: bottomPadding, width: '100%', maxWidth: 720, alignSelf: 'center', flexGrow: 1 }}
      >
        <SectionLabel>Recent</SectionLabel>
        {state.chats.slice(0, 8).map((chat) => (
          <ChatRow key={chat.id} chat={chat} onPress={() => openChat(chat)} />
        ))}
      </ScrollView>
    );
  }

  return (
    <ScrollView
      style={{ flex: 1 }}
      keyboardShouldPersistTaps="handled"
      contentContainerStyle={{ paddingBottom: bottomPadding, width: '100%', maxWidth: 720, alignSelf: 'center', flexGrow: 1 }}
    >
      {!needle ? (
        <EmptyState
          icon="search-outline"
          title="Search everything"
          subtitle="Find chats, people, groups, channels and messages in the local sample data."
        />
      ) : !hasResults && !canCreatePhoneContact ? (
        <EmptyState
          icon="file-tray-outline"
          title="No results"
          subtitle={`Nothing matched “${query.trim()}”. Try another name, @username or word.`}
        />
      ) : (
        <>
          {chatResults.length > 0 ? (
            <>
              <SectionLabel>Chats</SectionLabel>
              {chatResults.map((chat) => (
                <ChatRow key={chat.id} chat={chat} onPress={() => openChat(chat)} />
              ))}
            </>
          ) : null}

          {contactResults.length > 0 ? (
            <>
              <SectionLabel>Contacts</SectionLabel>
              {contactResults.map((contact) => (
                <EntityRow
                  key={contact.id}
                  name={contact.name}
                  photo={contact.photo}
                  color={contact.color}
                  online={contact.online}
                  subtitle={`@${contact.username}`}
                  onPress={() =>
                    openEntity('private', contact.id, `Start a conversation with ${contact.name}`)
                  }
                />
              ))}
            </>
          ) : null}

          {groupResults.length > 0 ? (
            <>
              <SectionLabel>Groups</SectionLabel>
              {groupResults.map((group) => (
                <EntityRow
                  key={group.id}
                  name={group.name}
                  photo={group.photo}
                  color={group.color}
                  icon="people"
                  subtitle={`Group · ${group.members.length} members`}
                  onPress={() => openEntity('group', group.id, group.about || 'Group')}
                />
              ))}
            </>
          ) : null}

          {channelResults.length > 0 ? (
            <>
              <SectionLabel>Channels</SectionLabel>
              {channelResults.map((channel) => (
                <EntityRow
                  key={channel.id}
                  name={channel.name}
                  photo={channel.photo}
                  color={channel.color}
                  icon="megaphone"
                  subtitle={`Channel · ${subscriberLabel(channel.subscribers)}`}
                  onPress={() => openEntity('channel', channel.id, channel.about || 'Channel')}
                />
              ))}
            </>
          ) : null}

          {messageResults.length > 0 ? (
            <>
              <SectionLabel>Messages</SectionLabel>
              {messageResults.map((hit) => (
                <Pressable
                  key={hit.key}
                  onPress={() => openEntity(hit.chat.kind, hit.chat.refId, hit.text)}
                  android_ripple={{ color: theme.colors.surfacePressed }}
                  style={({ pressed }) => [
                    styles.result,
                    pressed ? { backgroundColor: theme.colors.surfacePressed } : null,
                  ]}
                >
                  <Avatar
                    name={hit.chatTitle}
                    photo={hit.chatPhoto}
                    color={hit.chatColor}
                    size={46}
                    icon={hit.chat.kind === 'group' ? 'people' : hit.chat.kind === 'channel' ? 'megaphone' : undefined}
                  />
                  <View style={{ flex: 1, marginLeft: 12 }}>
                    <View style={{ flexDirection: 'row' }}>
                      <Txt size={15.5} weight="600" numberOfLines={1} style={{ flex: 1 }}>
                        {hit.chatTitle}
                      </Txt>
                      <Txt size={12} color={theme.colors.textTertiary} style={{ marginLeft: 8 }}>
                        {hit.time}
                      </Txt>
                    </View>
                    <Txt size={14} color={theme.colors.textSecondary} numberOfLines={2} style={{ marginTop: 2 }}>
                      {hit.sender ? (
                        <Txt size={14} color={theme.colors.accent}>
                          {hit.sender}:{' '}
                        </Txt>
                      ) : null}
                      {hit.text}
                    </Txt>
                  </View>
                </Pressable>
              ))}
            </>
          ) : null}

          {canCreatePhoneContact ? (
            <>
              <SectionLabel>New contact</SectionLabel>
              <EntityRow
                name={query.trim()}
                color="#3390EC"
                icon="person-add"
                subtitle="Start a chat with this phone number"
                onPress={startPhoneContact}
              />
            </>
          ) : null}
        </>
      )}
    </ScrollView>
  );
}

function EntityRow({
  name,
  photo,
  color,
  icon,
  online,
  subtitle,
  onPress,
}: {
  name: string;
  photo?: ImageSourcePropType;
  color?: string;
  icon?: React.ComponentProps<typeof Ionicons>['name'];
  online?: boolean;
  subtitle: string;
  onPress: () => void;
}) {
  const theme = useTheme();
  return (
    <Pressable
      onPress={onPress}
      android_ripple={{ color: theme.colors.surfacePressed }}
      style={({ pressed }) => [
        styles.result,
        pressed ? { backgroundColor: theme.colors.surfacePressed } : null,
      ]}
    >
      <Avatar name={name} photo={photo} color={color} size={46} icon={icon} online={online} />
      <View style={{ flex: 1, marginLeft: 12 }}>
        <Txt size={15.5} weight="600" numberOfLines={1}>
          {name}
        </Txt>
        <Txt size={13.5} color={theme.colors.textSecondary} numberOfLines={1} style={{ marginTop: 2 }}>
          {subtitle}
        </Txt>
      </View>
      <Icon name="chevron-forward" size={16} color={theme.colors.textTertiary} />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  result: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 14,
    paddingVertical: 8,
    minHeight: 62,
  },
});
