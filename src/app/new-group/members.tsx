import { useRouter } from 'expo-router';
import React, { useMemo, useState } from 'react';
import { FlatList, Pressable, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { AppHeader } from '@/components/AppHeader';
import { Avatar } from '@/components/Avatar';
import { IconButton } from '@/components/IconButton';
import { Screen } from '@/components/Screen';
import { SearchInput } from '@/components/SearchBar';
import { Icon, Txt } from '@/components/Txt';
import { useApp, useTheme } from '@/store/AppStore';

export default function SelectMembersScreen() {
  const router = useRouter();
  const theme = useTheme();
  const insets = useSafeAreaInsets();
  const { state, setDraftMembers } = useApp();
  const [query, setQuery] = useState('');
  const selected = state.draftMemberIds;

  const contacts = useMemo(() => {
    const q = query.trim().toLowerCase();
    return state.contacts
      .filter((c) => !q || c.name.toLowerCase().includes(q) || c.username.toLowerCase().includes(q))
      .sort((a, b) => a.name.localeCompare(b.name));
  }, [state.contacts, query]);

  const toggle = (id: string) => {
    setDraftMembers(
      selected.includes(id) ? selected.filter((item) => item !== id) : [...selected, id],
    );
  };

  const selectedContacts = state.contacts.filter((c) => selected.includes(c.id));

  return (
    <Screen>
      <AppHeader
        title="New Group"
        subtitle={selected.length > 0 ? `${selected.length} selected` : 'Add members'}
        left={
          <IconButton
            name="close"
            onPress={() => {
              setDraftMembers([]);
              router.back();
            }}
          />
        }
        right={
          <View style={{ paddingRight: 10 }}>
            <Pressable
              disabled={selected.length === 0}
              onPress={() => router.push('/new-group/details')}
              hitSlop={8}
              accessibilityRole="button"
              accessibilityLabel="Next"
            >
              <Txt
                size={16}
                weight="600"
                color={selected.length === 0 ? theme.colors.textTertiary : theme.colors.accent}
              >
                Next
              </Txt>
            </Pressable>
          </View>
        }
      />

      <View style={{ paddingHorizontal: 12, paddingTop: 8 }}>
        <SearchInput value={query} onChangeText={setQuery} placeholder="Search contacts" />
      </View>

      {selectedContacts.length > 0 ? (
        <FlatList
          horizontal
          data={selectedContacts}
          keyExtractor={(item) => item.id}
          showsHorizontalScrollIndicator={false}
          style={{ maxHeight: 92, marginTop: 6 }}
          contentContainerStyle={{ paddingHorizontal: 12, paddingVertical: 6 }}
          renderItem={({ item }) => (
            <Pressable onPress={() => toggle(item.id)} style={{ alignItems: 'center', width: 66 }}>
              <Avatar
                name={item.name}
                photo={item.photo}
                color={item.color}
                size={48}
                borderColor={theme.colors.bg}
              />
              <Txt size={11.5} numberOfLines={1} style={{ marginTop: 3 }}>
                {item.name.split(' ')[0]}
              </Txt>
            </Pressable>
          )}
        />
      ) : null}

      <FlatList
        data={contacts}
        keyExtractor={(item) => item.id}
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={{ paddingBottom: insets.bottom + 24, paddingTop: 4 }}
        renderItem={({ item }) => {
          const isSelected = selected.includes(item.id);
          return (
            <Pressable
              onPress={() => toggle(item.id)}
              android_ripple={{ color: theme.colors.surfacePressed }}
              style={({ pressed }) => [
                {
                  flexDirection: 'row',
                  alignItems: 'center',
                  paddingHorizontal: 14,
                  paddingVertical: 7,
                  minHeight: 60,
                },
                pressed ? { backgroundColor: theme.colors.surfacePressed } : null,
              ]}
            >
              <Avatar
                name={item.name}
                photo={item.photo}
                color={item.color}
                size={46}
                online={item.online}
                borderColor={theme.colors.bg}
              />
              <View style={{ flex: 1, marginLeft: 12 }}>
                <Txt size={16} weight="500" numberOfLines={1}>
                  {item.name}
                </Txt>
                <Txt size={13} color={theme.colors.textSecondary} numberOfLines={1}>
                  {item.status}
                </Txt>
              </View>
              <View
                style={{
                  width: 24,
                  height: 24,
                  borderRadius: 12,
                  borderWidth: isSelected ? 0 : 1.5,
                  borderColor: theme.colors.textTertiary,
                  backgroundColor: isSelected ? theme.colors.accent : 'transparent',
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
              >
                {isSelected ? <Icon name="checkmark" size={16} color="#FFFFFF" /> : null}
              </View>
            </Pressable>
          );
        }}
        ListEmptyComponent={
          <Txt size={14} color={theme.colors.textSecondary} style={{ textAlign: 'center', marginTop: 36 }}>
            No contacts match “{query}”.
          </Txt>
        }
      />
    </Screen>
  );
}
