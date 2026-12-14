import { useRouter } from 'expo-router';
import React, { useMemo, useState } from 'react';
import { FlatList, Pressable, SectionList, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { AppHeader } from '@/components/AppHeader';
import { Avatar } from '@/components/Avatar';
import { IconButton } from '@/components/IconButton';
import { Screen } from '@/components/Screen';
import { SearchInput } from '@/components/SearchBar';
import { Icon, Txt } from '@/components/Txt';
import { useApp, useTheme } from '@/store/AppStore';
import type { Contact } from '@/types';

export default function SelectMembersScreen() {
  const router = useRouter();
  const theme = useTheme();
  const insets = useSafeAreaInsets();
  const { state, setDraftMembers } = useApp();
  const [query, setQuery] = useState('');
  const [hoveredId, setHoveredId] = useState<string | null>(null);
  const selected = state.draftMemberIds;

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

  const toggle = (id: string) => {
    setDraftMembers(
      selected.includes(id) ? selected.filter((item) => item !== id) : [...selected, id],
    );
  };

  const cancel = () => {
    setDraftMembers([]);
    if (router.canGoBack()) router.back();
    else router.replace('/chats');
  };

  const selectedContacts = state.contacts.filter((c) => selected.includes(c.id));

  return (
    <Screen>
      <AppHeader
        title="New Group"
        subtitle={selected.length > 0 ? `${selected.length} selected` : 'Add members'}
        left={<IconButton name="arrow-back" onPress={cancel} accessibilityLabel="Back" />}
        right={
          <View style={{ paddingRight: 10 }}>
            <Pressable
              onPress={() => router.push('/new-group/details')}
              disabled={selected.length === 0}
              hitSlop={8}
              accessibilityRole="button"
              accessibilityLabel="Next"
            >
              <Txt
                size={16}
                weight="600"
                color={selected.length > 0 ? theme.colors.accent : theme.colors.textTertiary}
              >
                Next
              </Txt>
            </Pressable>
          </View>
        }
        border={false}
      />

      <View style={styles.searchWrap}>
        <SearchInput value={query} onChangeText={setQuery} placeholder="Search" />
      </View>

      {selectedContacts.length > 0 ? (
        <View style={{ height: 78 }}>
          <FlatList
            horizontal
            data={selectedContacts}
            keyExtractor={(item) => item.id}
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.selectedStrip}
            renderItem={({ item }) => (
              <Pressable onPress={() => toggle(item.id)} style={styles.selectedItem}>
                <View>
                  <Avatar
                    name={item.name}
                    photo={item.photo}
                    color={item.color}
                    size={54}
                    borderColor={theme.colors.bg}
                  />
                  <View
                    style={[
                      styles.selectedBadge,
                      { backgroundColor: theme.colors.accent, borderColor: theme.colors.bg },
                    ]}
                  >
                    <Icon name="close" size={12} color="#FFFFFF" />
                  </View>
                </View>
              </Pressable>
            )}
          />
        </View>
      ) : null}

      <SectionList
        sections={sections}
        keyExtractor={(item) => item.id}
        keyboardShouldPersistTaps="handled"
        stickySectionHeadersEnabled={false}
        contentContainerStyle={{
          paddingBottom: insets.bottom + 96,
          width: '100%',
          maxWidth: 720,
          alignSelf: 'center',
          flexGrow: 1,
        }}
        renderSectionHeader={({ section }) => (
          <Txt size={13.5} weight="600" color={theme.colors.accent} style={styles.sectionHeader}>
            {section.title}
          </Txt>
        )}
        renderItem={({ item }) => {
          const isSelected = selected.includes(item.id);
          return (
            <Pressable
              onPress={() => toggle(item.id)}
              onHoverIn={() => setHoveredId(item.id)}
              onHoverOut={() => setHoveredId(null)}
              android_ripple={{ color: theme.colors.surfacePressed }}
              style={({ pressed }) => [
                styles.row,
                hoveredId === item.id ? { backgroundColor: theme.colors.surfaceHover } : null,
                pressed ? { backgroundColor: theme.colors.surfacePressed } : null,
              ]}
            >
              <Avatar
                name={item.name}
                photo={item.photo}
                color={item.color}
                size={54}
                online={item.online}
                borderColor={theme.colors.bg}
              />
              <View style={styles.rowBody}>
                <Txt size={16.5} weight="600" numberOfLines={1}>
                  {item.name}
                </Txt>
                <Txt size={14.5} color={theme.colors.textSecondary} numberOfLines={1} style={{ marginTop: 2 }}>
                  {item.status}
                </Txt>
              </View>
              <View
                style={[
                  styles.check,
                  isSelected
                    ? { backgroundColor: theme.colors.accent }
                    : { borderWidth: 1.5, borderColor: theme.colors.textTertiary },
                ]}
              >
                {isSelected ? <Icon name="checkmark" size={17} color="#FFFFFF" /> : null}
              </View>
            </Pressable>
          );
        }}
        ListEmptyComponent={
          <Txt size={14} color={theme.colors.textSecondary} style={styles.empty}>
            No contacts match “{query}”.
          </Txt>
        }
      />

      {selected.length > 0 ? (
        <Pressable
          onPress={() => router.push('/new-group/details')}
          accessibilityRole="button"
          accessibilityLabel="Next"
          style={({ pressed }) => [
            styles.fab,
            {
              right: 18,
              bottom: insets.bottom + 18,
              backgroundColor: theme.colors.accent,
              opacity: pressed ? 0.85 : 1,
            },
          ]}
        >
          <Icon name="arrow-forward" size={26} color="#FFFFFF" />
        </Pressable>
      ) : null}
    </Screen>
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
  selectedStrip: {
    paddingHorizontal: 12,
    paddingVertical: 6,
  },
  selectedItem: {
    marginRight: 10,
  },
  selectedBadge: {
    position: 'absolute',
    right: -1,
    bottom: -1,
    width: 20,
    height: 20,
    borderRadius: 10,
    borderWidth: 2,
    alignItems: 'center',
    justifyContent: 'center',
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
  check: {
    width: 26,
    height: 26,
    borderRadius: 13,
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
  fab: {
    position: 'absolute',
    width: 56,
    height: 56,
    borderRadius: 28,
    alignItems: 'center',
    justifyContent: 'center',
    elevation: 6,
    shadowColor: '#000',
    shadowOpacity: 0.22,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 3 },
  },
});
