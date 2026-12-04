import { useRouter } from 'expo-router';
import React, { useMemo, useState } from 'react';
import { FlatList, Pressable, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { AppHeader } from '@/components/AppHeader';
import { ContactRow } from '@/components/ContactRow';
import { IconButton } from '@/components/IconButton';
import { Screen } from '@/components/Screen';
import { SearchInput } from '@/components/SearchBar';
import { Icon, Txt } from '@/components/Txt';
import { useApp, useTheme } from '@/store/AppStore';

export default function NewMessageScreen() {
  const router = useRouter();
  const theme = useTheme();
  const insets = useSafeAreaInsets();
  const { state, ensurePrivateChat } = useApp();
  const [query, setQuery] = useState('');

  const contacts = useMemo(() => {
    const q = query.trim().toLowerCase();
    return state.contacts
      .filter((c) => !q || c.name.toLowerCase().includes(q) || c.username.toLowerCase().includes(q))
      .sort((a, b) => a.name.localeCompare(b.name));
  }, [state.contacts, query]);

  const openChat = (contactId: string) => {
    ensurePrivateChat(contactId);
    router.replace(`/chat/${contactId}`);
  };

  return (
    <Screen>
      <AppHeader
        title="New Message"
        left={<IconButton name="close" onPress={() => router.back()} accessibilityLabel="Close" />}
        border={false}
      />
      <View style={{ paddingHorizontal: 12, paddingBottom: 4 }}>
        <SearchInput value={query} onChangeText={setQuery} placeholder="Search people" autoFocus />
      </View>

      <FlatList
        data={contacts}
        keyExtractor={(item) => item.id}
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={{ paddingBottom: insets.bottom + 24 }}
        ListHeaderComponent={
          <>
            <Pressable
              onPress={() => router.push('/new-group/members')}
              android_ripple={{ color: theme.colors.surfacePressed }}
              style={({ pressed }) => [
                rowStyle,
                { borderBottomColor: theme.colors.divider },
                pressed ? { backgroundColor: theme.colors.surfacePressed } : null,
              ]}
            >
              <View style={[circle, { backgroundColor: theme.colors.accent }]}>
                <Icon name="people" size={22} color="#FFFFFF" />
              </View>
              <Txt size={16} weight="500" style={{ marginLeft: 12 }}>
                New Group
              </Txt>
            </Pressable>
            <Pressable
              onPress={() => router.push('/new-channel')}
              android_ripple={{ color: theme.colors.surfacePressed }}
              style={({ pressed }) => [
                rowStyle,
                { borderBottomColor: theme.colors.divider },
                pressed ? { backgroundColor: theme.colors.surfacePressed } : null,
              ]}
            >
              <View style={[circle, { backgroundColor: '#F0743B' }]}>
                <Icon name="megaphone" size={21} color="#FFFFFF" />
              </View>
              <Txt size={16} weight="500" style={{ marginLeft: 12 }}>
                New Channel
              </Txt>
            </Pressable>
            <Txt
              size={13}
              weight="600"
              color={theme.colors.textSecondary}
              style={{ paddingHorizontal: 16, paddingTop: 16, paddingBottom: 6 }}
            >
              Contacts
            </Txt>
          </>
        }
        renderItem={({ item, index }) => (
          <View>
            {index === 0 ? null : (
              <View
                style={{
                  height: 0.5,
                  marginLeft: 72,
                  backgroundColor: theme.colors.divider,
                }}
              />
            )}
            <ContactRow contact={item} onPress={() => openChat(item.id)} />
          </View>
        )}
        ListEmptyComponent={
          <Txt size={14} color={theme.colors.textSecondary} style={{ textAlign: 'center', marginTop: 36 }}>
            No contacts match “{query}”.
          </Txt>
        }
      />
    </Screen>
  );
}

const rowStyle = {
  flexDirection: 'row' as const,
  alignItems: 'center' as const,
  paddingHorizontal: 14,
  height: 56,
};
const circle = {
  width: 42,
  height: 42,
  borderRadius: 21,
  alignItems: 'center' as const,
  justifyContent: 'center' as const,
};
