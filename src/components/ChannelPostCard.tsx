import React, { useEffect, useRef } from 'react';
import { Image, Platform, Pressable, StyleSheet, View } from 'react-native';
import { useTheme } from '@/store/AppStore';
import type { ChannelPost } from '@/types';
import { Icon, Txt } from './Txt';

interface ChannelPostCardProps {
  post: ChannelPost;
  onToggleReaction: (emoji: string) => void;
  /** Long-press (mobile) or right-click (web) opens the post actions menu. */
  onLongPress?: () => void;
}

export function ChannelPostCard({ post, onToggleReaction, onLongPress }: ChannelPostCardProps) {
  const theme = useTheme();
  const cardRef = useRef<React.ComponentRef<typeof Pressable>>(null);

  useEffect(() => {
    if (Platform.OS !== 'web' || !onLongPress) return;
    const node = cardRef.current as unknown as HTMLElement | null;
    if (!node?.addEventListener) return;
    const handler = (event: Event) => {
      event.preventDefault();
      onLongPress();
    };
    node.addEventListener('contextmenu', handler);
    return () => node.removeEventListener('contextmenu', handler);
  }, [onLongPress]);

  return (
    <Pressable
      ref={cardRef}
      onLongPress={onLongPress}
      delayLongPress={320}
      style={[
        styles.card,
        {
          backgroundColor: theme.colors.bubbleIn,
          shadowColor: theme.colors.bubbleShadow,
          borderColor: theme.isDark ? theme.colors.divider : 'transparent',
          borderWidth: theme.isDark ? StyleSheet.hairlineWidth : 0,
        },
      ]}
    >
      {post.photo ? <Image source={post.photo} style={styles.photo} /> : null}
      {post.text ? (
        <Txt scalable size={15.5} style={{ marginTop: post.photo ? 8 : 0 }}>
          {post.text}
        </Txt>
      ) : null}
      {post.caption ? (
        <Txt scalable size={15.5} style={{ marginTop: 8 }}>
          {post.caption}
        </Txt>
      ) : null}

      {post.reactions.length > 0 ? (
        <View style={styles.reactions}>
          {post.reactions.map((reaction) => (
            <Pressable
              key={reaction.emoji}
              onPress={() => onToggleReaction(reaction.emoji)}
              style={({ pressed }) => [
                styles.chip,
                {
                  backgroundColor: reaction.active
                    ? theme.colors.accentSoft
                    : theme.isDark
                      ? theme.colors.surface
                      : '#F4F6F8',
                  borderColor: reaction.active ? theme.colors.accentBorder : 'transparent',
                  opacity: pressed ? 0.8 : 1,
                },
              ]}
            >
              <Txt size={13}>{reaction.emoji}</Txt>
              <Txt
                size={13}
                weight="500"
                color={reaction.active ? theme.colors.accent : theme.colors.textSecondary}
                style={{ marginLeft: 4 }}
              >
                {reaction.count}
              </Txt>
            </Pressable>
          ))}
        </View>
      ) : null}

      <View style={styles.footer}>
        <Icon name="eye-outline" size={15} color={theme.colors.textTertiary} />
        <Txt size={12.5} color={theme.colors.textTertiary} style={{ marginLeft: 4 }}>
          {post.views}
        </Txt>
        <Txt size={12.5} color={theme.colors.textTertiary} style={{ marginLeft: 'auto' }}>
          {post.date} · {post.time}
        </Txt>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    marginHorizontal: 10,
    marginTop: 8,
    borderRadius: 12,
    padding: 12,
    shadowOpacity: 0.32,
    shadowRadius: 1.5,
    shadowOffset: { width: 0, height: 1 },
    elevation: 1,
  },
  photo: { width: '100%', height: 210, borderRadius: 9, backgroundColor: '#00000022' },
  reactions: { flexDirection: 'row', flexWrap: 'wrap', marginTop: 10 },
  chip: {
    flexDirection: 'row',
    alignItems: 'center',
    height: 30,
    borderRadius: 15,
    paddingHorizontal: 10,
    marginRight: 6,
    marginBottom: 4,
    borderWidth: 1,
  },
  footer: { flexDirection: 'row', alignItems: 'center', marginTop: 10 },
});
