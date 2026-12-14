import React from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { useApp } from '@/store/AppStore';
import { useHover } from '@/hooks/useHover';
import type { Chat } from '@/types';
import { resolveChat } from '@/utils/chat';
import { Avatar } from './Avatar';
import { Icon, Txt } from './Txt';

interface ChatRowProps {
  chat: Chat;
  active?: boolean;
  onPress: () => void;
  onLongPress?: () => void;
}

export function ChatRow({ chat, active, onPress, onLongPress }: ChatRowProps) {
  const { state, theme } = useApp();
  const { hovered, onHoverIn, onHoverOut } = useHover();
  const info = resolveChat(chat, state.contacts, state.groups, state.channels);
  const unread = chat.unread ?? 0;
  const icon =
    chat.kind === 'private' && chat.refId === 'me'
      ? 'bookmark'
      : chat.kind === 'group'
        ? 'people'
        : chat.kind === 'channel'
          ? 'megaphone'
          : undefined;

  return (
    <Pressable
      onPress={onPress}
      onLongPress={onLongPress}
      onHoverIn={onHoverIn}
      onHoverOut={onHoverOut}
      delayLongPress={360}
      android_ripple={{ color: theme.colors.surfacePressed }}
      style={({ pressed }) => [
        styles.row,
        active ? { backgroundColor: theme.colors.accentSoft } : null,
        hovered && !active ? { backgroundColor: theme.colors.surfaceHover } : null,
        pressed ? { backgroundColor: theme.colors.surfacePressed } : null,
      ]}
    >
      {active ? <View style={[styles.activeBar, { backgroundColor: theme.colors.accent }]} /> : null}
      <Avatar
        name={info.title}
        photo={info.photo}
        color={info.color}
        size={54}
        online={chat.kind === 'private' ? info.contact?.online : undefined}
        icon={icon}
        borderColor={active ? theme.colors.accentSoft : theme.colors.bg}
      />
      <View style={styles.body}>
        <View style={styles.line}>
          <Txt
            size={16.5}
            weight="600"
            numberOfLines={1}
            color={active ? theme.colors.accent : undefined}
            style={{ flex: 1, marginRight: 6 }}
          >
            {info.title}
          </Txt>
          {chat.muted ? (
            <Icon
              name="notifications-off"
              size={14}
              color={theme.colors.textTertiary}
              style={{ marginRight: 3, marginTop: 1 }}
            />
          ) : null}
          {chat.pinned ? (
            <Icon
              name="pin"
              size={13}
              color={theme.colors.textTertiary}
              style={{ marginRight: 4, marginTop: 1 }}
            />
          ) : null}
          <Txt size={12.5} color={theme.colors.textSecondary}>
            {chat.time}
          </Txt>
        </View>
        <View style={[styles.line, { marginTop: 2 }]}>
          <Txt
            size={14.5}
            color={theme.colors.textSecondary}
            numberOfLines={1}
            style={{ flex: 1, marginRight: 8 }}
          >
            {chat.preview}
          </Txt>
          {unread > 0 ? (
            <View
              style={[
                styles.badge,
                {
                  backgroundColor: chat.muted ? theme.colors.textTertiary : theme.colors.badge,
                  minWidth: unread > 9 ? 24 : 21,
                },
              ]}
            >
              <Txt size={12} weight="600" color={theme.colors.badgeText}>
                {unread > 99 ? '99+' : unread}
              </Txt>
            </View>
          ) : null}
        </View>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 8,
    minHeight: 72,
  },
  activeBar: {
    position: 'absolute',
    left: 0,
    top: 10,
    bottom: 10,
    width: 3,
    borderRadius: 2,
  },
  body: { flex: 1, marginLeft: 12, justifyContent: 'center' },
  line: { flexDirection: 'row', alignItems: 'center' },
  badge: {
    height: 21,
    borderRadius: 11,
    paddingHorizontal: 6,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
