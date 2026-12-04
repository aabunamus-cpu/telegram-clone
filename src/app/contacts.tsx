import { useRouter } from 'expo-router';
import React, { useMemo } from 'react';
import { SectionList, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { AppHeader } from '@/components/AppHeader';
import { ContactRow } from '@/components/ContactRow';
import { IconButton } from '@/components/IconButton';
import { Screen } from '@/components/Screen';
import { SearchField } from '@/components/SearchBar';
import { Txt } from '@/components/Txt';
import { useApp, useTheme } from '@/store/AppStore';
import type { Contact } from '@/types';

export default function ContactsScreen() {
  const router = useRouter();
  const theme = useTheme();
  const insets = useSafeAreaInsets();
  const { state, ensurePrivateChat } = useApp();

  const sections = useMemo(() => {
    const filtered = [...state.contacts].sort((a, b) => a.name.localeCompare(b.name));
    const map = new Map<string, Contact[]>();
    for (const contact of filtered) {
      const letter = contact.name[0].toUpperCase();
      map.set(letter, [...(map.get(letter) ?? []), contact]);
    }
    return Array.from(map.entries()).map(([title, data]) => ({ title, data }));
  }, [state.contacts]);

  const openContact = (contact: Contact) => {
    ensurePrivateChat(contact.id);
    router.push(`/chat/${contact.id}`);
  };

  return (
    <Screen>
      <AppHeader
        center
        title="Contacts"
        left={<IconButton name="arrow-back" onPress={() => router.back()} />}
        right={<IconButton name="search" onPress={() => router.push('/search')} />}
      />
      <View style={{ paddingHorizontal: 12, paddingTop: 8, paddingBottom: 4 }}>
        <SearchField placeholder="Search contacts" onPress={() => router.push('/search')} />
      </View>

      <SectionList
        sections={sections}
        keyExtractor={(item) => item.id}
        stickySectionHeadersEnabled={false}
        renderSectionHeader={({ section }) => (
          <Txt
            size={13}
            weight="600"
            color={theme.colors.textSecondary}
            style={{ paddingHorizontal: 16, paddingTop: 14, paddingBottom: 4 }}
          >
            {section.title}
          </Txt>
        )}
        renderItem={({ item }) => <ContactRow contact={item} onPress={() => openContact(item)} />}
        ListEmptyComponent={
          <Txt size={14} color={theme.colors.textSecondary} style={{ textAlign: 'center', marginTop: 40 }}>
            No contacts found.
          </Txt>
        }
        contentContainerStyle={{ paddingBottom: insets.bottom + 20 }}
        keyboardShouldPersistTaps="handled"
      />
    </Screen>
  );
}
