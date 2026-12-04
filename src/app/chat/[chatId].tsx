import { useLocalSearchParams, useRouter } from 'expo-router';
import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { Alert, KeyboardAvoidingView, Platform, Pressable, View } from 'react-native';
import { AppHeader } from '@/components/AppHeader';
import { AttachmentSheet } from '@/components/AttachmentSheet';
import { Avatar } from '@/components/Avatar';
import { Composer } from '@/components/Composer';
import { IconButton } from '@/components/IconButton';
import { MessageThread } from '@/components/MessageThread';
import { Screen } from '@/components/Screen';
import { Wallpaper } from '@/components/Wallpaper';
import { PHOTOS } from '@/data/seed';
import { useApp, useTheme } from '@/store/AppStore';
import { firstParam } from '@/utils/chat';

export default function PrivateChatScreen() {
  const router = useRouter();
  const theme = useTheme();
  const params = useLocalSearchParams<{ chatId: string }>();
  const chatId = firstParam(params.chatId);
  const { state, getContact, markRead, sendMessage } = useApp();
  const [attachOpen, setAttachOpen] = useState(false);

  const contact = getContact(chatId);
  const messages = state.messages[chatId] ?? [];

  useEffect(() => {
    markRead(chatId);
  }, [chatId, markRead]);

  const openProfile = useCallback(
    () => router.push(`/profile/${chatId}`),
    [chatId, router],
  );

  const openViewer = (image: unknown) => {
    const index = state.media.findIndex((item) => item.photo === image);
    router.push(`/viewer/${chatId}?index=${index >= 0 ? index : 0}`);
  };

  const headerRight = useMemo(
    () => (
      <>
        <IconButton
          name="call-outline"
          size={22}
          onPress={() => Alert.alert('Call', `Calling ${contact?.name ?? 'contact'} is disabled in this demo.`)}
        />
        <IconButton
          name="videocam-outline"
          size={23}
          onPress={() => Alert.alert('Video call', 'Video calls are disabled in this demo.')}
        />
        <IconButton
          name="ellipsis-vertical"
          size={21}
          onPress={() =>
            Alert.alert(contact?.name ?? 'Chat', 'Choose an action', [
              { text: 'View profile', onPress: openProfile },
              { text: 'Shared media', onPress: () => router.push(`/media/${chatId}`) },
              { text: 'Cancel', style: 'cancel' },
            ])
          }
        />
      </>
    ),
    [chatId, contact?.name, openProfile, router],
  );

  return (
    <Screen bottomInset={false}>
      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <AppHeader
          title={contact?.name ?? 'Chat'}
          subtitle={contact?.online ? 'online' : contact?.status}
          subtitleColor={contact?.online ? theme.colors.accent : theme.colors.textSecondary}
          left={<IconButton name="arrow-back" onPress={() => router.back()} />}
          avatar={
            <Pressable onPress={openProfile}>
              <Avatar
                name={contact?.name ?? '?'}
                photo={contact?.photo}
                color={contact?.color}
                size={38}
                online={contact?.online}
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
            onFilePress={(message) =>
              Alert.alert(message.file?.name ?? 'File', 'Sample attachment — preview is outside the demo scope.')
            }
            emptySubtitle={`Send a message to ${contact?.name ?? 'this contact'} to start the conversation.`}
          />
        </View>

        <Composer
          onSend={(text) => sendMessage(chatId, text)}
          onAttach={() => setAttachOpen(true)}
        />
      </KeyboardAvoidingView>

      <AttachmentSheet
        visible={attachOpen}
        onClose={() => setAttachOpen(false)}
        onPhoto={() =>
          sendMessage(chatId, '', {
            image: PHOTOS.ocean,
            caption: 'Sending the view from here 📷',
          })
        }
        onFile={() =>
          sendMessage(chatId, '', {
            file: { name: 'Project-Brief.pdf', size: '2.4 MB', kind: 'pdf' },
          })
        }
      />
    </Screen>
  );
}
