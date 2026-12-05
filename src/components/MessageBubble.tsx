import React from 'react';
import { Image, Pressable, StyleSheet, View } from 'react-native';
import { useTheme } from '@/store/AppStore';
import type { Message } from '@/types';
import { Icon, Txt } from './Txt';

interface MessageBubbleProps {
  message: Message;
  outgoing: boolean;
  senderName?: string;
  senderColor?: string;
  avatar?: React.ReactNode;
  showAvatarSlot?: boolean;
  showSender?: boolean;
  tail?: boolean;
  gap?: number;
  onImagePress?: () => void;
  onFilePress?: () => void;
}

const FILE_META: Record<string, { icon: React.ComponentProps<typeof Icon>['name']; color: string }> = {
  pdf: { icon: 'document-text', color: '#E5533D' },
  doc: { icon: 'document-text', color: '#3B7DD8' },
  sheet: { icon: 'grid-outline', color: '#2E9E5B' },
  ppt: { icon: 'albums-outline', color: '#E07B39' },
  img: { icon: 'image-outline', color: '#7B5BB5' },
};

/**
 * Reusable Telegram-style message bubble.
 * Handles text, photo + caption and file attachments in one component.
 */
export function MessageBubble({
  message,
  outgoing,
  senderName,
  senderColor,
  avatar,
  showAvatarSlot,
  showSender,
  tail,
  gap = 3,
  onImagePress,
  onFilePress,
}: MessageBubbleProps) {
  const theme = useTheme();
  const metaColor = theme.colors.bubbleMeta;
  const isRead = message.status === 'read';

  const meta = (
    <View style={styles.meta}>
      <Txt size={11} color={metaColor}>
        {message.time}
      </Txt>
      {outgoing ? (
        <Icon
          name={isRead ? 'checkmark-done' : 'checkmark'}
          size={15}
          color={isRead ? theme.colors.accent : metaColor}
          style={{ marginLeft: 2 }}
        />
      ) : null}
    </View>
  );

  const fileInfo = message.file ? FILE_META[message.file.kind] ?? FILE_META.doc : undefined;

  return (
    <View
      style={[
        styles.row,
        {
          justifyContent: outgoing ? 'flex-end' : 'flex-start',
          marginTop: gap,
        },
      ]}
    >
      {showAvatarSlot ? (
        <View style={styles.avatarSlot}>{avatar}</View>
      ) : null}
      <View
        style={[
          styles.bubble,
          {
            backgroundColor: outgoing ? theme.colors.bubbleOut : theme.colors.bubbleIn,
            borderBottomRightRadius: outgoing && tail ? 4 : 14,
            borderBottomLeftRadius: !outgoing && tail ? 4 : 14,
            shadowColor: theme.colors.bubbleShadow,
          },
        ]}
      >
        {showSender && senderName ? (
          <Txt size={13.5} weight="600" color={senderColor ?? theme.colors.accent} style={{ marginBottom: 2 }}>
            {senderName}
          </Txt>
        ) : null}

        {message.image ? (
          <Pressable onPress={onImagePress} disabled={!onImagePress}>
            <Image source={message.image} style={styles.image} />
            <View style={styles.imageMeta}>{meta}</View>
          </Pressable>
        ) : null}

        {message.file && fileInfo ? (
          <Pressable onPress={onFilePress} disabled={!onFilePress} style={styles.fileRow}>
            <View style={[styles.fileIcon, { backgroundColor: fileInfo.color }]}>
              <Icon name={fileInfo.icon} size={22} color="#FFFFFF" />
            </View>
            <View style={{ flex: 1, marginLeft: 10 }}>
              <Txt size={14.5} weight="500" numberOfLines={1}>
                {message.file.name}
              </Txt>
              <Txt size={12} color={theme.colors.textSecondary}>
                {message.file.size} ·{' '}
                {message.file.name.split('.').pop()?.toUpperCase() ?? message.file.kind.toUpperCase()}
              </Txt>
            </View>
            <Icon name="download-outline" size={20} color={theme.colors.textSecondary} />
          </Pressable>
        ) : null}

        {message.text || message.caption ? (
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', alignItems: 'flex-end' }}>
            <Txt
              scalable
              size={15.5}
              color={theme.colors.bubbleText}
              style={{ flexShrink: 1, marginRight: 8, marginTop: message.image ? 4 : 0 }}
            >
              {message.text ?? message.caption}
            </Txt>
            {!message.image ? meta : null}
          </View>
        ) : null}

        {!message.text && !message.caption && !message.image ? meta : null}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'flex-end', paddingHorizontal: 8 },
  avatarSlot: { width: 34, alignItems: 'center', paddingBottom: 2 },
  bubble: {
    maxWidth: '78%',
    borderRadius: 14,
    paddingHorizontal: 9,
    paddingVertical: 6,
    shadowOpacity: 0.35,
    shadowRadius: 1.2,
    shadowOffset: { width: 0, height: 1 },
    elevation: 1,
  },
  meta: { flexDirection: 'row', alignItems: 'center', alignSelf: 'flex-end', marginLeft: 'auto' },
  image: { width: 232, height: 164, borderRadius: 9, backgroundColor: '#00000022' },
  imageMeta: {
    position: 'absolute',
    right: 6,
    bottom: 6,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(0,0,0,0.42)',
    borderRadius: 8,
    paddingHorizontal: 6,
    paddingVertical: 1,
  },
  fileRow: { flexDirection: 'row', alignItems: 'center', width: 236, paddingVertical: 3 },
  fileIcon: {
    width: 42,
    height: 42,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
