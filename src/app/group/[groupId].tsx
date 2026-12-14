import { useLocalSearchParams, useRouter } from 'expo-router';
import React, { useEffect, useState } from 'react';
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

export default function GroupChatScreen() {
  const router = useRouter();
  const theme = useTheme();
  const isDesktop = useIsDesktop();
  const sidebarWidth = useSidebarWidth();
  const params = useLocalSearchParams<{ groupId: string }>();
  const groupId = firstParam(params.groupId);
  const { state, getGroup, getContact, markRead, sendMessage, showToast } = useApp();
  const [attachOpen, setAttachOpen] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [actionMessage, setActionMessage] = useState<Message | null>(null);
  const [replyTo, setReplyTo] = useState<Message | null>(null);

  const group = getGroup(groupId);
  const messages = state.messages[groupId] ?? [];

  useEffect(() => {
    markRead(groupId);
  }, [groupId, markRead]);

  const openInfo = () => router.push(`/group-info/${groupId}`);
  const goBack = () => {
    if (router.canGoBack()) router.back();
    else router.replace('/chats');
  };

  const openViewer = (image: unknown) => {
    const photos = mediaForChat(
      state.media,
      groupId,
      state.contacts,
      state.groups,
      state.channels,
      state.messages[groupId],
    );
    const index = photos.findIndex((item) => item.photo === image);
    router.push(`/viewer/${groupId}?index=${index >= 0 ? index : 0}`);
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
            senderName:
              replyTo.senderId === 'me'
                ? 'You'
                : getContact(replyTo.senderId)?.name ?? 'Member',
            preview: messagePreview(replyTo),
          },
        }
      : {};
    sendMessage(groupId, text, { ...replyExtra, ...extra });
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

  const conversation = (
    <KeyboardAvoidingView
      style={{ flex: 1 }}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <AppHeader
        title={group?.name ?? 'Group'}
        subtitle={group ? `${group.members.length} members` : ''}
        left={isDesktop ? null : <IconButton name="arrow-back" onPress={goBack} />}
        avatar={
          <Pressable onPress={openInfo}>
            <Avatar
              name={group?.name ?? 'Group'}
              photo={group?.photo}
              color={group?.color}
              icon={group?.photo ? undefined : 'people'}
              size={38}
              borderColor={theme.colors.bar}
            />
          </Pressable>
        }
        onPressTitle={openInfo}
        right={
          <>
            <IconButton
              name="call-outline"
              size={22}
              onPress={() => showToast('Group calls are not available in this demo.')}
            />
            <IconButton
              name="ellipsis-vertical"
              size={21}
              onPress={() => setMenuOpen(true)}
              accessibilityLabel="Group menu"
            />
          </>
        }
      />

      <View style={{ flex: 1 }}>
        <Wallpaper />
        <MessageThread
          conversationId={groupId}
          messages={messages}
          isGroup
          group={group}
          onImagePress={(message) => openViewer(message.image)}
          onFilePress={handleDownload}
          onMessageLongPress={setActionMessage}
          emptyTitle="No messages yet"
          emptySubtitle={group ? `Say hello to ${group.name} 👋` : undefined}
        />
      </View>

      <Composer
        onSend={(text) => send(text)}
        onAttach={() => setAttachOpen(true)}
        onVoice={(audio) => send('', { audio })}
        replyTo={
          replyTo
            ? {
                senderName:
                  replyTo.senderId === 'me'
                    ? 'You'
                    : getContact(replyTo.senderId)?.name ?? 'Member',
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
          <ChatListPane activeId={groupId} width={sidebarWidth} />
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
        kind="group"
        chatId={groupId}
        refId={groupId}
        title={group?.name}
        subtitle={group ? `${group.members.length} members` : undefined}
        onOpenInfo={openInfo}
      />

      <MessageActionsMenu
        visible={actionMessage !== null}
        onClose={() => setActionMessage(null)}
        message={actionMessage}
        chatId={groupId}
        chatTitle={group?.name}
        onReply={setReplyTo}
      />
    </Screen>
  );
}
