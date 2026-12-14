import { useRouter } from 'expo-router';
import React, { useMemo, useState } from 'react';
import { FlatList, Pressable, StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useIsDesktop } from '@/hooks/useIsDesktop';
import { useApp, useTheme } from '@/store/AppStore';
import type { Chat } from '@/types';
import { chatPath, resolveChat } from '@/utils/chat';
import { AppHeader } from './AppHeader';
import { ChatRow } from './ChatRow';
import { ConfirmDialog } from './ConfirmDialog';
import { IconButton } from './IconButton';
import { MenuSheet } from './MenuSheet';
import { SearchField, SearchInput } from './SearchBar';
import { SearchResults } from './SearchResults';
import { SideMenu } from './SideMenu';
import { Icon, Txt } from './Txt';

interface ChatListPaneProps {
  /** Ref id of the conversation currently open, highlighted in the list. */
  activeId?: string;
  width?: number;
  style?: StyleProp<ViewStyle>;
}

/** Items for the compose popover that opens above the floating action button. */
const COMPOSE_ACTIONS: {
  key: string;
  label: string;
  icon: React.ComponentProps<typeof Icon>['name'];
  href: string;
}[] = [
  { key: 'message', label: 'New Message', icon: 'chatbubble-outline', href: '/new-message' },
  { key: 'group', label: 'New Group', icon: 'people-outline', href: '/new-group/members' },
  { key: 'channel', label: 'New Channel', icon: 'megaphone-outline', href: '/new-channel' },
];

/**
 * The chat list column shared by the main chats screen and the conversation
 * screens. On desktop it stays visible as a Telegram Web-style sidebar.
 */
export function ChatListPane({ activeId, width, style }: ChatListPaneProps) {
  const router = useRouter();
  const theme = useTheme();
  const insets = useSafeAreaInsets();
  const isDesktop = useIsDesktop();
  const { state, markRead, togglePin, toggleMute, deleteChat } = useApp();
  const [menuOpen, setMenuOpen] = useState(false);
  const [searching, setSearching] = useState(false);
  const [query, setQuery] = useState('');
  const [rowMenuChat, setRowMenuChat] = useState<Chat | null>(null);
  const [composeOpen, setComposeOpen] = useState(false);
  const [composeHovered, setComposeHovered] = useState<string | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<Chat | null>(null);

  const sorted = useMemo(() => {
    const pinned = state.chats.filter((c) => c.pinned);
    const rest = state.chats.filter((c) => !c.pinned);
    return [...pinned, ...rest];
  }, [state.chats]);

  const openChat = (chat: Chat) => {
    const path = chatPath(chat);
    // When a conversation is already open, swap it in place instead of
    // stacking another conversation screen behind the sidebar.
    if (activeId !== undefined) router.replace(path as never);
    else router.push(path as never);
    setSearching(false);
    setQuery('');
  };

  const startSearch = () => {
    if (!isDesktop) {
      router.push('/search');
      return;
    }
    setSearching(true);
  };

  const rowMenu = rowMenuChat
    ? resolveChat(rowMenuChat, state.contacts, state.groups, state.channels)
    : undefined;

  return (
    <View
      style={[
        styles.pane,
        width !== undefined ? { width, borderRightWidth: StyleSheet.hairlineWidth } : null,
        { backgroundColor: theme.colors.bg, borderRightColor: theme.colors.divider },
        style,
      ]}
    >
      {searching ? (
        <View style={styles.searchHeader}>
          <IconButton
            name="arrow-back"
            onPress={() => {
              setSearching(false);
              setQuery('');
            }}
            accessibilityLabel="Close search"
          />
          <SearchInput value={query} onChangeText={setQuery} placeholder="Search" autoFocus flex />
          <View style={{ width: 6 }} />
        </View>
      ) : (
        <AppHeader
          center
          title="Telegram"
          left={<IconButton name="menu" size={26} onPress={() => setMenuOpen(true)} accessibilityLabel="Open menu" />}
          right={<IconButton name="search" size={23} onPress={startSearch} accessibilityLabel="Search" />}
        />
      )}

      {!searching ? (
        <View style={{ paddingHorizontal: 12, paddingTop: 8, paddingBottom: 6 }}>
          <SearchField onPress={startSearch} />
        </View>
      ) : null}

      {searching ? (
        <SearchResults
          query={query}
          recentOnEmpty
          bottomPadding={insets.bottom + 24}
          onOpenChat={openChat}
        />
      ) : (
        <FlatList
          data={sorted}
          keyExtractor={(item) => item.id}
          renderItem={({ item }) => (
            <ChatRow
              chat={item}
              active={activeId !== undefined && item.refId === activeId}
              onPress={() => openChat(item)}
              onLongPress={() => setRowMenuChat(item)}
            />
          )}
          contentContainerStyle={{ paddingBottom: insets.bottom + 96 }}
          style={{ flex: 1 }}
        />
      )}

      {searching ? null : (
        <Pressable
          onPress={() => (isDesktop ? setComposeOpen(true) : router.push('/new-message'))}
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
      )}

      <SideMenu visible={menuOpen} onClose={() => setMenuOpen(false)} />

      <MenuSheet
        visible={rowMenuChat !== null}
        onClose={() => setRowMenuChat(null)}
        title={rowMenu?.title}
        subtitle={rowMenu?.subtitle}
        actions={
          rowMenuChat
            ? [
                {
                  key: 'pin',
                  label: rowMenuChat.pinned ? 'Unpin' : 'Pin',
                  icon: 'pin-outline',
                  onPress: () => togglePin(rowMenuChat.id),
                },
                {
                  key: 'mute',
                  label: rowMenuChat.muted ? 'Unmute' : 'Mute',
                  icon: rowMenuChat.muted ? 'notifications-outline' : 'notifications-off-outline',
                  onPress: () => toggleMute(rowMenuChat.id),
                },
                {
                  key: 'read',
                  label: 'Mark as read',
                  icon: 'checkmark-done-outline',
                  onPress: () => markRead(rowMenuChat.id),
                },
                {
                  key: 'delete',
                  label: 'Delete chat',
                  icon: 'trash-outline',
                  destructive: true,
                  onPress: () => setDeleteTarget(rowMenuChat),
                },
              ]
            : []
        }
      />

      {composeOpen ? (
        <>
          <Pressable
            style={StyleSheet.absoluteFill}
            onPress={() => setComposeOpen(false)}
            accessibilityLabel="Close compose menu"
          />
          <View
            style={[
              styles.composeCard,
              {
                bottom: insets.bottom + 88,
                backgroundColor: theme.colors.bar,
                borderColor: theme.colors.divider,
              },
            ]}
          >
            {COMPOSE_ACTIONS.map((action) => (
              <Pressable
                key={action.key}
                onPress={() => {
                  setComposeOpen(false);
                  router.push(action.href as never);
                }}
                onHoverIn={() => setComposeHovered(action.key)}
                onHoverOut={() => setComposeHovered(null)}
                accessibilityRole="button"
                accessibilityLabel={action.label}
                style={({ pressed }) => [
                  styles.composeItem,
                  composeHovered === action.key
                    ? { backgroundColor: theme.colors.surfaceHover }
                    : null,
                  pressed ? { backgroundColor: theme.colors.surfacePressed } : null,
                ]}
              >
                <Icon
                  name={action.icon}
                  size={20}
                  color={theme.colors.textSecondary}
                  style={styles.composeIcon}
                />
                <Txt size={15} weight="500" numberOfLines={1}>
                  {action.label}
                </Txt>
              </Pressable>
            ))}
          </View>
        </>
      ) : null}

      <ConfirmDialog
        visible={deleteTarget !== null}
        title="Delete chat"
        message={
          deleteTarget
            ? `Are you sure you want to delete the conversation with ${
                resolveChat(deleteTarget, state.contacts, state.groups, state.channels).title
              }?`
            : undefined
        }
        confirmLabel="Delete"
        destructive
        onCancel={() => setDeleteTarget(null)}
        onConfirm={() => {
          if (!deleteTarget) return;
          const wasOpen = activeId !== undefined && deleteTarget.refId === activeId;
          deleteChat(deleteTarget.id);
          setDeleteTarget(null);
          if (wasOpen) router.replace('/chats');
        }}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  pane: {
    position: 'relative',
  },
  searchHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    height: 56,
    paddingHorizontal: 4,
    paddingRight: 10,
  },
  composeCard: {
    position: 'absolute',
    right: 16,
    width: 232,
    paddingVertical: 6,
    borderRadius: 12,
    borderWidth: StyleSheet.hairlineWidth,
    boxShadow: '0 12px 28px rgba(15, 35, 50, 0.22)',
    elevation: 18,
    zIndex: 30,
  },
  composeItem: {
    flexDirection: 'row',
    alignItems: 'center',
    minHeight: 46,
    paddingHorizontal: 14,
  },
  composeIcon: { width: 26 },
});
