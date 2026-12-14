import React, { useEffect, useRef } from 'react';
import { ScrollView, StyleSheet, View, type ScrollViewInstance } from 'react-native';
import { useApp, useTheme } from '@/store/AppStore';
import type { Group, Message } from '@/types';
import { Avatar } from './Avatar';
import { EmptyState } from './EmptyState';
import { MessageBubble } from './MessageBubble';
import { Txt } from './Txt';

interface MessageThreadProps {
  conversationId: string;
  messages: Message[];
  isGroup?: boolean;
  group?: Group;
  onImagePress?: (message: Message) => void;
  onVideoPress?: (message: Message) => void;
  onFilePress?: (message: Message) => void;
  onMessageLongPress?: (message: Message) => void;
  emptyTitle?: string;
  emptySubtitle?: string;
}

export function MessageThread({
  conversationId,
  messages,
  isGroup,
  group,
  onImagePress,
  onVideoPress,
  onFilePress,
  onMessageLongPress,
  emptyTitle = 'No messages yet',
  emptySubtitle,
}: MessageThreadProps) {
  const theme = useTheme();
  const { getContact } = useApp();
  const scrollRef = useRef<ScrollViewInstance>(null);

  useEffect(() => {
    const timer = setTimeout(() => scrollRef.current?.scrollToEnd({ animated: false }), 90);
    return () => clearTimeout(timer);
  }, [conversationId]);

  useEffect(() => {
    const timer = setTimeout(() => scrollRef.current?.scrollToEnd({ animated: true }), 80);
    return () => clearTimeout(timer);
  }, [messages.length]);

  return (
    <ScrollView
      ref={scrollRef}
      style={{ flex: 1 }}
      contentContainerStyle={{ paddingTop: 8, paddingBottom: 12, flexGrow: 1 }}
      keyboardShouldPersistTaps="handled"
      onContentSizeChange={() => scrollRef.current?.scrollToEnd({ animated: false })}
    >
      <View style={styles.column}>
      {messages.length === 0 ? (
        <View style={{ flex: 1, justifyContent: 'center' }}>
          <EmptyState icon="chatbubble-ellipses-outline" title={emptyTitle} subtitle={emptySubtitle} />
        </View>
      ) : null}

      {messages.map((message, index) => {
        const prev = messages[index - 1];
        const next = messages[index + 1];
        const outgoing = message.senderId === 'me';
        const showSender =
          !!isGroup && !outgoing && (prev?.senderId !== message.senderId || !!message.dateLabel);
        const tail = !next || next.senderId !== message.senderId || !!next.dateLabel;
        const gap = prev
          ? prev.senderId === message.senderId && !message.dateLabel
            ? 3
            : 9
          : 10;
        const sender = !outgoing ? getContact(message.senderId) : undefined;
        const memberIndex = group
          ? group.members.findIndex((m) => m.contactId === message.senderId)
          : 0;
        const nameColor =
          theme.nameColors[Math.max(0, memberIndex) % theme.nameColors.length];

        return (
          <React.Fragment key={message.id}>
            {message.dateLabel ? (
              <View
                style={[
                  styles.datePill,
                  {
                    backgroundColor: theme.isDark
                      ? 'rgba(255,255,255,0.13)'
                      : 'rgba(20,40,55,0.6)',
                  },
                ]}
              >
                <Txt size={12} weight="500" color={theme.isDark ? '#E7E7E7' : '#FFFFFF'}>
                  {message.dateLabel}
                </Txt>
              </View>
            ) : null}
            <MessageBubble
              message={message}
              outgoing={outgoing}
              gap={gap}
              tail={tail}
              showAvatarSlot={!!isGroup && !outgoing}
              avatar={
                tail && sender ? (
                  <Avatar
                    name={sender.name}
                    photo={sender.photo}
                    color={sender.color}
                    size={30}
                  />
                ) : null
              }
              showSender={showSender}
              senderName={sender?.name}
              senderColor={nameColor}
              onImagePress={
                message.image && onImagePress ? () => onImagePress(message) : undefined
              }
              onVideoPress={
                message.video && onVideoPress ? () => onVideoPress(message) : undefined
              }
              onFilePress={message.file && onFilePress ? () => onFilePress(message) : undefined}
              onLongPress={onMessageLongPress ? () => onMessageLongPress(message) : undefined}
            />
          </React.Fragment>
        );
      })}
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  column: {
    width: '100%',
    maxWidth: 760,
    alignSelf: 'center',
    flexGrow: 1,
  },
  datePill: {
    alignSelf: 'center',
    borderRadius: 10,
    paddingHorizontal: 10,
    paddingVertical: 3,
    marginTop: 12,
    marginBottom: 5,
  },
});
