import { useRouter } from 'expo-router';
import React, { useMemo, useState } from 'react';
import { Pressable, SectionList, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { AppHeader } from '@/components/AppHeader';
import { Avatar } from '@/components/Avatar';
import { IconButton } from '@/components/IconButton';
import { Screen } from '@/components/Screen';
import { SearchInput } from '@/components/SearchBar';
import { Icon, Txt } from '@/components/Txt';
import { useHover } from '@/hooks/useHover';
import { useApp, useTheme } from '@/store/AppStore';
import type { Contact } from '@/types';

export default function NewMessageScreen() {
  const router = useRouter();
  const theme = useTheme();
  const insets = useSafeAreaInsets();
  const { state, ensurePrivateChat } = useApp();
  const [query, setQuery] = useState('');

  const sections = useMemo(() => {
    const q = query.trim().toLowerCase();
    const filtered = state.contacts
      .filter((c) => !q || c.name.toLowerCase().includes(q) || c.username.toLowerCase().includes(q))
      .sort((a, b) => a.name.localeCompare(b.name));
    const map = new Map<string, Contact[]>();
    for (const contact of filtered) {
      const letter = contact.name[0]?.toUpperCase() ?? '#';
      map.set(letter, [...(map.get(letter) ?? []), contact]);
    }
    return Array.from(map.entries()).map(([title, data]) => ({ title, data }));
  }, [state.contacts, query]);

  const openChat = (contactId: string) => {
    ensurePrivateChat(contactId);
    router.replace(`/chat/${contactId}`);
  };

  const goBack = () => {
    if (router.canGoBack()) router.back();
    else router.replace('/chats');
  };

  return (
    <Screen>
      <AppHeader
        title="New Message"
        left={<IconButton name="arrow-back" onPress={goBack} accessibilityLabel="Back" />}
        border={false}
      />

      <View style={styles.searchWrap}>
        <SearchInput value={query} onChangeText={setQuery} placeholder="Search" />
      </View>

      <SectionList
        sections={sections}
        keyExtractor={(item) => item.id}
        keyboardShouldPersistTaps="handled"
        stickySectionHeadersEnabled={false}
        contentContainerStyle={{
          paddingBottom: insets.bottom + 24,
          width: '100%',
          maxWidth: 720,
          alignSelf: 'center',
          flexGrow: 1,
        }}
        ListHeaderComponent={
          <>
            <ListRow
              onPress={() => openChat('me')}
              avatar={
                <View style={[styles.circle, { backgroundColor: theme.colors.accent }]}>
                  <Icon name="bookmark" size={25} color="#FFFFFF" />
                </View>
              }
              title="Saved Messages"
            />
            <ListRow
              onPress={() => router.push('/new-group/members')}
              avatar={
                <View style={[styles.circle, { backgroundColor: theme.colors.accent }]}>
                  <Icon name="people" size={26} color="#FFFFFF" />
                </View>
              }
              title="New Group"
            />
            <ListRow
              onPress={() => router.push('/new-channel')}
              avatar={
                <View style={[styles.circle, { backgroundColor: theme.colors.accent }]}>
                  <Icon name="megaphone" size={25} color="#FFFFFF" />
                </View>
              }
              title="New Channel"
            />
          </>
        }
        renderSectionHeader={({ section }) => (
          <Txt size={13.5} weight="600" color={theme.colors.accent} style={styles.sectionHeader}>
            {section.title}
          </Txt>
        )}
        renderItem={({ item }) => (
          <ListRow
            onPress={() => openChat(item.id)}
            avatar={
              <Avatar
                name={item.name}
                photo={item.photo}
                color={item.color}
                size={54}
                online={item.online}
                borderColor={theme.colors.bg}
              />
            }
            title={item.name}
            subtitle={item.status}
          />
        )}
        ListEmptyComponent={
          <Txt size={14} color={theme.colors.textSecondary} style={styles.empty}>
            No contacts match “{query}”.
          </Txt>
        }
      />
    </Screen>
  );
}

function ListRow({
  avatar,
  title,
  subtitle,
  onPress,
}: {
  avatar: React.ReactNode;
  title: string;
  subtitle?: string;
  onPress: () => void;
}) {
  const theme = useTheme();
  const { hovered, onHoverIn, onHoverOut } = useHover();
  return (
    <Pressable
      onPress={onPress}
      onHoverIn={onHoverIn}
      onHoverOut={onHoverOut}
      android_ripple={{ color: theme.colors.surfacePressed }}
      style={({ pressed }) => [
        styles.row,
        hovered ? { backgroundColor: theme.colors.surfaceHover } : null,
        pressed ? { backgroundColor: theme.colors.surfacePressed } : null,
      ]}
    >
      {avatar}
      <View style={styles.rowBody}>
        <Txt size={16.5} weight="600" numberOfLines={1}>
          {title}
        </Txt>
        {subtitle ? (
          <Txt size={14.5} color={theme.colors.textSecondary} numberOfLines={1} style={{ marginTop: 2 }}>
            {subtitle}
          </Txt>
        ) : null}
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  searchWrap: {
    width: '100%',
    maxWidth: 720,
    alignSelf: 'center',
    paddingHorizontal: 10,
    paddingTop: 4,
    paddingBottom: 6,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 8,
    minHeight: 72,
  },
  rowBody: {
    flex: 1,
    marginLeft: 12,
    justifyContent: 'center',
  },
  circle: {
    width: 54,
    height: 54,
    borderRadius: 27,
    alignItems: 'center',
    justifyContent: 'center',
  },
  sectionHeader: {
    paddingHorizontal: 16,
    paddingTop: 12,
    paddingBottom: 4,
  },
  empty: {
    textAlign: 'center',
    marginTop: 36,
  },
});
