import { useRouter } from 'expo-router';
import React, { useMemo, useState } from 'react';
import { FlatList, Pressable, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { AppHeader } from '@/components/AppHeader';
import { ChatRow } from '@/components/ChatRow';
import { IconButton } from '@/components/IconButton';
import { Screen } from '@/components/Screen';
import { SearchField } from '@/components/SearchBar';
import { SideMenu } from '@/components/SideMenu';
import { Icon } from '@/components/Txt';
import { useApp, useTheme } from '@/store/AppStore';
import type { Chat } from '@/types';

export default function ChatListScreen() {
  const router = useRouter();
  const theme = useTheme();
  const insets = useSafeAreaInsets();
  const { state } = useApp();
  const [menuOpen, setMenuOpen] = useState(false);

  const sorted = useMemo(() => {
    const pinned = state.chats.filter((c) => c.pinned);
    const rest = state.chats.filter((c) => !c.pinned);
    return [...pinned, ...rest];
  }, [state.chats]);

  const openChat = (chat: Chat) => {
    if (chat.kind === 'group') router.push(`/group/${chat.refId}`);
    else if (chat.kind === 'channel') router.push(`/channel/${chat.refId}`);
    else router.push(`/chat/${chat.refId}`);
  };

  return (
    <Screen>
      <AppHeader
        center
        title="Telegram"
        left={<IconButton name="menu" size={26} onPress={() => setMenuOpen(true)} accessibilityLabel="Open menu" />}
        right={<IconButton name="search" size={23} onPress={() => router.push('/search')} accessibilityLabel="Search" />}
      />
      <View style={{ paddingHorizontal: 12, paddingTop: 8, paddingBottom: 6 }}>
        <SearchField onPress={() => router.push('/search')} />
      </View>

      <FlatList
        data={sorted}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => <ChatRow chat={item} onPress={() => openChat(item)} />}
        contentContainerStyle={{ paddingBottom: insets.bottom + 96 }}
        style={{ flex: 1 }}
      />

      <Pressable
        onPress={() => router.push('/new-message')}
        accessibilityLabel="New message"
        style={({ pressed }) => ({
          position: 'absolute',
          right: 18,
          bottom: insets.bottom + 20,
          width: 56,
          height: 56,
          borderRadius: 28,
          backgroundColor: theme.colors.accent,
          alignItems: 'center',
          justifyContent: 'center',
          opacity: pressed ? 0.85 : 1,
          elevation: 6,
          shadowColor: '#000',
          shadowOpacity: 0.22,
          shadowRadius: 8,
          shadowOffset: { width: 0, height: 3 },
        })}
      >
        <Icon name="pencil" size={25} color="#FFFFFF" />
      </Pressable>

      <SideMenu visible={menuOpen} onClose={() => setMenuOpen(false)} />
    </Screen>
  );
}
