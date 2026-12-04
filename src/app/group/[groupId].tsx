import { useLocalSearchParams, useRouter } from 'expo-router';
import React, { useEffect, useState } from 'react';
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

export default function GroupChatScreen() {
  const router = useRouter();
  const theme = useTheme();
  const params = useLocalSearchParams<{ groupId: string }>();
  const groupId = firstParam(params.groupId);
  const { state, getGroup, markRead, sendMessage } = useApp();
  const [attachOpen, setAttachOpen] = useState(false);

  const group = getGroup(groupId);
  const messages = state.messages[groupId] ?? [];

  useEffect(() => {
    markRead(groupId);
  }, [groupId, markRead]);

  const openInfo = () => router.push(`/group-info/${groupId}`);

  const openViewer = (image: unknown) => {
    const index = state.media.findIndex((item) => item.photo === image);
    router.push(`/viewer/${groupId}?index=${index >= 0 ? index : 0}`);
  };

  return (
    <Screen bottomInset={false}>
      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <AppHeader
          title={group?.name ?? 'Group'}
          subtitle={group ? `${group.members.length} members` : ''}
          left={<IconButton name="arrow-back" onPress={() => router.back()} />}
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
                onPress={() => Alert.alert('Group call', 'Group calls are disabled in this demo.')}
              />
              <IconButton
                name="ellipsis-vertical"
                size={21}
                onPress={() =>
                  Alert.alert(group?.name ?? 'Group', 'Choose an action', [
                    { text: 'Group info', onPress: openInfo },
                    { text: 'Shared media', onPress: () => router.push(`/media/${groupId}`) },
                    { text: 'Cancel', style: 'cancel' },
                  ])
                }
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
            onFilePress={(message) =>
              Alert.alert(message.file?.name ?? 'File', 'Sample attachment — preview is outside the demo scope.')
            }
            emptyTitle="No messages yet"
            emptySubtitle={group ? `Say hello to ${group.name} 👋` : undefined}
          />
        </View>

        <Composer onSend={(text) => sendMessage(groupId, text)} onAttach={() => setAttachOpen(true)} />
      </KeyboardAvoidingView>

      <AttachmentSheet
        visible={attachOpen}
        onClose={() => setAttachOpen(false)}
        onPhoto={() =>
          sendMessage(groupId, '', { image: PHOTOS.bloom, caption: 'New colour exploration for the team 🎨' })
        }
        onFile={() =>
          sendMessage(groupId, '', {
            file: { name: 'Onboarding-v3.pdf', size: '2.4 MB', kind: 'pdf' },
          })
        }
      />
    </Screen>
  );
}
