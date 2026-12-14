import { useLocalSearchParams, useRouter } from 'expo-router';
import React, { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { AppHeader } from '@/components/AppHeader';
import { Avatar } from '@/components/Avatar';
import { ChannelPostCard } from '@/components/ChannelPostCard';
import { ChatActionsMenu } from '@/components/ChatActionsMenu';
import { ChatListPane } from '@/components/ChatListPane';
import { IconButton } from '@/components/IconButton';
import { MessageActionsMenu } from '@/components/MessageActionsMenu';
import { Screen } from '@/components/Screen';
import { Icon, Txt } from '@/components/Txt';
import { Wallpaper } from '@/components/Wallpaper';
import { useIsDesktop, useSidebarWidth } from '@/hooks/useIsDesktop';
import { useApp, useTheme } from '@/store/AppStore';
import type { ChannelPost, Message } from '@/types';
import { firstParam, subscriberLabel } from '@/utils/chat';

export default function ChannelFeedScreen() {
  const router = useRouter();
  const theme = useTheme();
  const isDesktop = useIsDesktop();
  const sidebarWidth = useSidebarWidth();
  const insets = useSafeAreaInsets();
  const params = useLocalSearchParams<{ channelId: string }>();
  const channelId = firstParam(params.channelId);
  const { state, getChannel, toggleReaction, toggleNotifications, showToast } = useApp();
  const [menuOpen, setMenuOpen] = useState(false);
  const [postAction, setPostAction] = useState<ChannelPost | null>(null);

  const channel = getChannel(channelId);
  const notifications = state.notifications[channelId] ?? true;
  const chatId = state.chats.find((c) => c.refId === channelId)?.id ?? channelId;
  const goBack = () => {
    if (router.canGoBack()) router.back();
    else router.replace('/chats');
  };

  if (!channel) {
    return (
      <Screen>
        <AppHeader title="Channel" left={<IconButton name="arrow-back" onPress={goBack} />} />
        <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center' }}>
          <Txt color={theme.colors.textSecondary}>Channel not found.</Txt>
        </View>
      </Screen>
    );
  }

  const content = (
    <>
      <AppHeader
        title={channel.name}
        subtitle={`${subscriberLabel(channel.subscribers)}`}
        left={isDesktop ? null : <IconButton name="arrow-back" onPress={goBack} />}
        avatar={
          <Pressable onPress={() => router.push(`/channel-info/${channelId}`)}>
            <Avatar
              name={channel.name}
              photo={channel.photo}
              color={channel.color}
              icon={channel.photo ? undefined : 'megaphone'}
              size={38}
              borderColor={theme.colors.bar}
            />
          </Pressable>
        }
        onPressTitle={() => router.push(`/channel-info/${channelId}`)}
        right={
          <>
            <IconButton
              name="information-circle-outline"
              size={24}
              onPress={() => router.push(`/channel-info/${channelId}`)}
              accessibilityLabel="Channel info"
            />
            <IconButton
              name="ellipsis-vertical"
              size={21}
              onPress={() => setMenuOpen(true)}
              accessibilityLabel="Channel menu"
            />
          </>
        }
      />

      <View style={{ flex: 1 }}>
        <Wallpaper />
        <ScrollView
          style={{ flex: 1 }}
          contentContainerStyle={{ paddingTop: 6, paddingBottom: 18, flexGrow: 1 }}
        >
          <View style={styles.column}>
          <View
            style={[
              styles.intro,
              {
                backgroundColor: theme.colors.bubbleIn,
                borderColor: theme.isDark ? theme.colors.divider : 'transparent',
              },
            ]}
          >
            <Avatar
              name={channel.name}
              photo={channel.photo}
              color={channel.color}
              icon={channel.photo ? undefined : 'megaphone'}
              size={62}
              borderColor={theme.colors.bubbleIn}
            />
            <Txt size={18} weight="600" style={{ marginTop: 8 }}>
              {channel.name}
            </Txt>
            <Txt size={13} color={theme.colors.textSecondary} style={{ marginTop: 2 }}>
              {subscriberLabel(channel.subscribers)}
            </Txt>
            <Txt
              size={14}
              color={theme.colors.textSecondary}
              style={{ marginTop: 8, textAlign: 'center', lineHeight: 20 }}
            >
              {channel.about}
            </Txt>
          </View>

          {channel.posts.map((post) => (
            <ChannelPostCard
              key={post.id}
              post={post}
              onToggleReaction={(emoji) => toggleReaction(channelId, post.id, emoji)}
              onLongPress={() => setPostAction(post)}
            />
          ))}

          <Txt size={12.5} color={theme.colors.textTertiary} style={{ textAlign: 'center', marginTop: 16 }}>
            End of sample broadcast · posts are stored locally
          </Txt>
          </View>
        </ScrollView>
      </View>

      <View
        style={[
          styles.bottomBar,
          {
            backgroundColor: theme.colors.bar,
            borderTopColor: theme.colors.divider,
            paddingBottom: Math.max(insets.bottom, 8),
          },
        ]}
      >
        <Pressable
          onPress={() => toggleNotifications(channelId)}
          style={({ pressed }) => [
            styles.bottomAction,
            pressed ? { backgroundColor: theme.colors.surfacePressed } : null,
          ]}
        >
          <Icon
            name={notifications ? 'notifications-off-outline' : 'notifications-outline'}
            size={21}
            color={theme.colors.textSecondary}
          />
          <Txt size={14} weight="500" color={theme.colors.textSecondary} style={{ marginLeft: 8 }}>
            {notifications ? 'Mute' : 'Unmute'}
          </Txt>
        </Pressable>

        <View style={{ flex: 1 }} />

        <Pressable
          onPress={() => showToast('Only channel owners can post — this is a demo channel.')}
          style={({ pressed }) => [
            styles.publish,
            { backgroundColor: theme.colors.accent, opacity: pressed ? 0.85 : 1 },
          ]}
        >
          <Icon name="create-outline" size={18} color="#FFFFFF" />
          <Txt size={14.5} weight="600" color="#FFFFFF" style={{ marginLeft: 7 }}>
            Publish
          </Txt>
        </Pressable>
      </View>
    </>
  );

  return (
    <Screen bottomInset={false}>
      {isDesktop ? (
        <View style={{ flex: 1, flexDirection: 'row' }}>
          <ChatListPane activeId={channelId} width={sidebarWidth} />
          <View style={{ flex: 1 }}>{content}</View>
        </View>
      ) : (
        content
      )}

      <ChatActionsMenu
        visible={menuOpen}
        onClose={() => setMenuOpen(false)}
        kind="channel"
        chatId={chatId}
        refId={channelId}
        title={channel.name}
        subtitle={subscriberLabel(channel.subscribers)}
        onOpenInfo={() => router.push(`/channel-info/${channelId}`)}
      />

      <MessageActionsMenu
        visible={postAction !== null}
        onClose={() => setPostAction(null)}
        message={
          postAction
            ? ({
                id: postAction.id,
                senderId: channelId,
                text: postAction.text,
                caption: postAction.caption,
                image: postAction.photo,
                time: postAction.time,
              } as Message)
            : null
        }
        chatId={chatId}
        chatTitle={channel.name}
        username={channel.username}
        allowReply={false}
        onReply={() => showToast('Replies are disabled in broadcast channels.')}
      />
    </Screen>
  );
}

const styles = StyleSheet.create({
  column: {
    width: '100%',
    maxWidth: 760,
    alignSelf: 'center',
  },
  intro: {
    marginHorizontal: 10,
    marginTop: 8,
    borderRadius: 12,
    padding: 16,
    alignItems: 'center',
    borderWidth: StyleSheet.hairlineWidth,
  },
  bottomBar: {
    flexDirection: 'row',
    alignItems: 'center',
    borderTopWidth: StyleSheet.hairlineWidth,
    paddingHorizontal: 10,
    paddingTop: 8,
  },
  bottomAction: {
    flexDirection: 'row',
    alignItems: 'center',
    height: 40,
    borderRadius: 8,
    paddingHorizontal: 8,
  },
  publish: {
    flexDirection: 'row',
    alignItems: 'center',
    height: 40,
    borderRadius: 20,
    paddingHorizontal: 16,
    marginRight: 2,
  },
});
