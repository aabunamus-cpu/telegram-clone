import { useLocalSearchParams, useRouter } from 'expo-router';
import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { KeyboardAvoidingView, Platform, Pressable, View } from 'react-native';
import { AppHeader } from '@/components/AppHeader';
import { AttachmentSheet } from '@/components/AttachmentSheet';
import { Avatar } from '@/components/Avatar';
import { ChatActionsMenu } from '@/components/ChatActionsMenu';
import { ChatListPane } from '@/components/ChatListPane';
import { Composer } from '@/components/Composer';
import { IconButton } from '@/components/IconButton';
import { MessageActionsMenu } from '@/components/MessageActionsMenu';
import { MessageThread } from '@/components/MessageThread';
import { Screen } from '@/components/Screen';
import { Wallpaper } from '@/components/Wallpaper';
import { useIsDesktop, useSidebarWidth } from '@/hooks/useIsDesktop';
import { useApp, useTheme } from '@/store/AppStore';
import type { Message } from '@/types';
import {
  formatDurationSec,
  formatFileSize,
  pickDeviceAttachment,
  type DeviceAttachment,
} from '@/utils/attachments';
import { firstParam, mediaForChat } from '@/utils/chat';
import { downloadFile } from '@/utils/files';

export default function PrivateChatScreen() {
  const router = useRouter();
  const theme = useTheme();
  const isDesktop = useIsDesktop();
  const sidebarWidth = useSidebarWidth();
  const params = useLocalSearchParams<{ chatId: string }>();
  const chatId = firstParam(params.chatId);
  const { state, getContact, markRead, sendMessage, showToast } = useApp();
  const [attachOpen, setAttachOpen] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [actionMessage, setActionMessage] = useState<Message | null>(null);
  const [replyTo, setReplyTo] = useState<Message | null>(null);

  const contact = getContact(chatId);
  const isSaved = chatId === 'me';
  const title = isSaved ? 'Saved Messages' : contact?.name ?? 'Chat';
  const subtitle = isSaved
    ? 'your personal cloud'
    : contact?.online
      ? 'online'
      : contact?.status;
  const messages = state.messages[chatId] ?? [];

  useEffect(() => {
    markRead(chatId);
  }, [chatId, markRead]);

  const openProfile = useCallback(
    () => router.push(`/profile/${chatId}`),
    [chatId, router],
  );
  const goBack = () => {
    if (router.canGoBack()) router.back();
    else router.replace('/chats');
  };

  const openViewer = (image: unknown) => {
    const photos = mediaForChat(
      state.media,
      chatId,
      state.contacts,
      state.groups,
      state.channels,
      state.messages[chatId],
    );
    const index = photos.findIndex((item) => item.photo === image);
    router.push(`/viewer/${chatId}?index=${index >= 0 ? index : 0}`);
  };

  const handleDownload = (message: Message) => {
    const file = message.file;
    if (!file) return;
    const ok = downloadFile(file.name, file.kind, file.uri);
    showToast(
      ok
        ? `Downloading ${file.name}…`
        : `${file.name} can only be downloaded from the web build.`,
    );
  };

  const messagePreview = (message: Message) =>
    message.text ??
    message.caption ??
    (message.image ? 'Photo' : message.video ? 'Video' : message.file ? `File — ${message.file.name}` : 'Message');

  const send = (text: string, extra?: Partial<Message>) => {
    const replyExtra: Partial<Message> = replyTo
      ? {
          replyTo: {
            id: replyTo.id,
            senderName: replyTo.senderId === 'me' ? 'You' : contact?.name ?? 'Contact',
            preview: messagePreview(replyTo),
          },
        }
      : {};
    sendMessage(chatId, text, { ...replyExtra, ...extra });
    setReplyTo(null);
  };

  const attachFromDevice = async (kind: 'image' | 'video' | 'audio' | 'file') => {
    try {
      const attachment: DeviceAttachment | null = await pickDeviceAttachment(kind);
      if (!attachment) return;
      if (attachment.kind === 'image') {
        send('', { image: { uri: attachment.uri } });
      } else if (attachment.kind === 'video') {
        send('', {
          video: {
            uri: attachment.uri,
            duration: formatDurationSec(attachment.durationSec),
          },
        });
      } else if (attachment.kind === 'audio') {
        send('', {
          audio: {
            title: attachment.name,
            duration: formatDurationSec(attachment.durationSec),
            durationSec: attachment.durationSec,
            uri: attachment.uri,
          },
        });
      } else {
        send('', {
          file: {
            name: attachment.name,
            size: formatFileSize(attachment.size),
            kind: attachment.fileKind,
            uri: attachment.uri,
          },
        });
      }
    } catch (error) {
      showToast(error instanceof Error ? error.message : 'Could not open the selected attachment.');
    }
  };

  const headerRight = useMemo(
    () => (
      <>
        {isSaved ? null : (
          <>
            <IconButton
              name="call-outline"
              size={22}
              onPress={() => showToast('Calls are not available in this demo.')}
            />
            <IconButton
              name="videocam-outline"
              size={23}
              onPress={() => showToast('Video calls are not available in this demo.')}
            />
          </>
        )}
        <IconButton
          name="ellipsis-vertical"
          size={21}
          onPress={() => setMenuOpen(true)}
          accessibilityLabel="Chat menu"
        />
      </>
    ),
    [isSaved, showToast, setMenuOpen],
  );

  const conversation = (
    <KeyboardAvoidingView
      style={{ flex: 1 }}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <AppHeader
        title={title}
        subtitle={subtitle}
        subtitleColor={!isSaved && contact?.online ? theme.colors.accent : theme.colors.textSecondary}
        left={isDesktop ? null : <IconButton name="arrow-back" onPress={goBack} />}
        avatar={
          <Pressable onPress={openProfile}>
            <Avatar
              name={title}
              photo={isSaved ? undefined : contact?.photo}
              color={isSaved ? theme.colors.accent : contact?.color}
              icon={isSaved ? 'bookmark' : undefined}
              size={38}
              online={!isSaved && contact?.online}
              borderColor={theme.colors.bar}
            />
          </Pressable>
        }
        onPressTitle={openProfile}
        right={headerRight}
      />

      <View style={{ flex: 1 }}>
        <Wallpaper />
        <MessageThread
          conversationId={chatId}
          messages={messages}
          onImagePress={(message) => openViewer(message.image)}
          onFilePress={handleDownload}
          onMessageLongPress={setActionMessage}
          emptySubtitle={`Send a message to ${isSaved ? 'yourself' : contact?.name ?? 'this contact'} to start the conversation.`}
        />
      </View>

      <Composer
        onSend={(text) => send(text)}
        onAttach={() => setAttachOpen(true)}
        onVoice={(audio) => send('', { audio })}
        replyTo={
          replyTo
            ? {
                senderName: replyTo.senderId === 'me' ? 'You' : contact?.name ?? 'Contact',
                preview: messagePreview(replyTo),
              }
            : null
        }
        onCancelReply={() => setReplyTo(null)}
      />
    </KeyboardAvoidingView>
  );

  return (
    <Screen bottomInset={false}>
      {isDesktop ? (
        <View style={{ flex: 1, flexDirection: 'row' }}>
          <ChatListPane activeId={chatId} width={sidebarWidth} />
          <View style={{ flex: 1 }}>{conversation}</View>
        </View>
      ) : (
        conversation
      )}

      <AttachmentSheet
        visible={attachOpen}
        onClose={() => setAttachOpen(false)}
        onPhoto={() => attachFromDevice('image')}
        onVideo={() => attachFromDevice('video')}
        onAudio={() => attachFromDevice('audio')}
        onFile={() => attachFromDevice('file')}
      />

      <ChatActionsMenu
        visible={menuOpen}
        onClose={() => setMenuOpen(false)}
        kind="private"
        chatId={chatId}
        refId={chatId}
        title={title}
        subtitle={subtitle}
        onOpenInfo={openProfile}
      />

      <MessageActionsMenu
        visible={actionMessage !== null}
        onClose={() => setActionMessage(null)}
        message={actionMessage}
        chatId={chatId}
        chatTitle={title}
        username={isSaved ? undefined : contact?.username}
        onReply={setReplyTo}
      />
    </Screen>
  );
}
