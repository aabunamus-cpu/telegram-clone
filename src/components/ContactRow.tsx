import React from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { useTheme } from '@/store/AppStore';
import { useHover } from '@/hooks/useHover';
import type { Contact } from '@/types';
import { Avatar } from './Avatar';
import { Txt } from './Txt';

interface ContactRowProps {
  contact: Contact;
  onPress?: () => void;
  right?: React.ReactNode;
  subtitle?: string;
  avatarSize?: number;
  showOnline?: boolean;
}

export function ContactRow({
  contact,
  onPress,
  right,
  subtitle,
  avatarSize = 46,
  showOnline = true,
}: ContactRowProps) {
  const theme = useTheme();
  const { hovered, onHoverIn, onHoverOut } = useHover();
  return (
    <Pressable
      onPress={onPress}
      disabled={!onPress}
      onHoverIn={onHoverIn}
      onHoverOut={onHoverOut}
      android_ripple={{ color: theme.colors.surfacePressed }}
      style={({ pressed }) => [
        styles.row,
        hovered && onPress ? { backgroundColor: theme.colors.surfaceHover } : null,
        pressed && onPress ? { backgroundColor: theme.colors.surfacePressed } : null,
      ]}
    >
      <Avatar
        name={contact.name}
        photo={contact.photo}
        color={contact.color}
        size={avatarSize}
        online={showOnline ? contact.online : undefined}
        borderColor={theme.colors.bg}
      />
      <View style={styles.body}>
        <Txt size={16} weight="500" numberOfLines={1}>
          {contact.name}
        </Txt>
        <Txt size={13.5} color={theme.colors.textSecondary} numberOfLines={1} style={{ marginTop: 1 }}>
          {subtitle ?? contact.status}
        </Txt>
      </View>
      {right}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 14,
    paddingVertical: 7,
    minHeight: 60,
  },
  body: { flex: 1, marginLeft: 12 },
});
