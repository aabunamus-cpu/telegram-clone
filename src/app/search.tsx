import { useRouter } from 'expo-router';
import React, { useMemo, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Avatar } from '@/components/Avatar';
import { ChatRow } from '@/components/ChatRow';
import { EmptyState } from '@/components/EmptyState';
import { IconButton } from '@/components/IconButton';
import { Screen } from '@/components/Screen';
import { SearchInput } from '@/components/SearchBar';
import { SectionLabel } from '@/components/SettingsRow';
import { Txt } from '@/components/Txt';
import { useApp, useTheme } from '@/store/AppStore';
import type { Chat, Message } from '@/types';
import { resolveChat } from '@/utils/chat';

interface MessageResult {
  chat: Chat;
  message: Message;
}

export default function GlobalSearchScreen() {
  const router = useRouter();
  const theme = useTheme();
  const insets = useSafeAreaInsets();
  const { state } = useApp();
  const [query, setQuery] = useState('');

  const openChat = (chat: Chat) => {
    if (chat.kind === 'group') router.push(`/group/${chat.refId}`);
    else if (chat.kind === 'channel') router.push(`/channel/${chat.refId}`);
    else router.push(`/chat/${chat.refId}`);
  };

  const normalized = query.trim().toLowerCase();

  const chatResults = useMemo(() => {
    if (!normalized) return [];
    return state.chats.filter((chat) => {
      const info = resolveChat(chat, state.contacts, state.groups, state.channels);
      return info.title.toLowerCase().includes(normalized);
    });
  }, [normalized, state.chats, state.contacts, state.groups, state.channels]);

  const messageResults = useMemo<MessageResult[]>(() => {
    if (!normalized) return [];
    const results: MessageResult[] = [];
    for (const [chatId, list] of Object.entries(state.messages)) {
      const chat = state.chats.find((c) => c.id === chatId);
      if (!chat) continue;
      for (const message of list) {
        const text = `${message.text ?? ''} ${message.caption ?? ''} ${message.file?.name ?? ''}`;
        if (text.toLowerCase().includes(normalized)) {
          results.push({ chat, message });
          if (results.length >= 20) return results;
        }
      }
    }
    return results;
  }, [normalized, state.messages, state.chats]);

  const hasResults = chatResults.length > 0 || messageResults.length > 0;

  return (
    <Screen>
      <View style={styles.header}>
        <IconButton name="arrow-back" onPress={() => router.back()} accessibilityLabel="Back" />
        <SearchInput
          value={query}
          onChangeText={setQuery}
          placeholder="Search"
          autoFocus
        />
        <View style={{ width: 6 }} />
      </View>

      <ScrollView
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={{ paddingBottom: insets.bottom + 24 }}
      >
        {!normalized ? (
          <EmptyState
            icon="search-outline"
            title="Search your chats"
            subtitle="Find conversations, people and messages in the local sample data."
          />
        ) : !hasResults ? (
          <EmptyState
            icon="file-tray-outline"
            title="No results"
            subtitle={`Nothing matched “${query.trim()}”. Try another name or word.`}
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

            {messageResults.length > 0 ? (
              <>
                <SectionLabel>Messages</SectionLabel>
                {messageResults.map(({ chat, message }) => {
                  const info = resolveChat(chat, state.contacts, state.groups, state.channels);
                  const sender =
                    message.senderId === 'me'
                      ? 'You'
                      : state.contacts.find((c) => c.id === message.senderId)?.name ?? info.title;
                  const text = message.text ?? message.caption ?? message.file?.name ?? 'Attachment';
                  return (
                    <Pressable
                      key={`${chat.id}_${message.id}`}
                      onPress={() => openChat(chat)}
                      android_ripple={{ color: theme.colors.surfacePressed }}
                      style={({ pressed }) => [
                        styles.result,
                        pressed ? { backgroundColor: theme.colors.surfacePressed } : null,
                      ]}
                    >
                      <Avatar
                        name={info.title}
                        photo={info.photo}
                        color={info.color}
                        size={46}
                        icon={chat.kind === 'group' ? 'people' : chat.kind === 'channel' ? 'megaphone' : undefined}
                      />
                      <View style={{ flex: 1, marginLeft: 12 }}>
                        <View style={{ flexDirection: 'row' }}>
                          <Txt size={15.5} weight="600" numberOfLines={1} style={{ flex: 1 }}>
                            {info.title}
                          </Txt>
                          <Txt size={12} color={theme.colors.textTertiary} style={{ marginLeft: 8 }}>
                            {message.time}
                          </Txt>
                        </View>
                        <Txt size={14} color={theme.colors.textSecondary} numberOfLines={2} style={{ marginTop: 2 }}>
                          <Txt size={14} color={theme.colors.accent}>
                            {sender}:{' '}
                          </Txt>
                          {text}
                        </Txt>
                      </View>
                    </Pressable>
                  );
                })}
              </>
            ) : null}
          </>
        )}
      </ScrollView>
    </Screen>
  );
}

const styles = StyleSheet.create({
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    height: 56,
    paddingHorizontal: 4,
    paddingRight: 10,
  },
  result: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 14,
    paddingVertical: 8,
    minHeight: 62,
  },
});
