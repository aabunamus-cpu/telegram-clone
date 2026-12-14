import { useLocalSearchParams, useRouter } from 'expo-router';
import React, { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { AppHeader } from '@/components/AppHeader';
import { Avatar } from '@/components/Avatar';
import { ConfirmDialog } from '@/components/ConfirmDialog';
import { IconButton } from '@/components/IconButton';
import { MenuSheet } from '@/components/MenuSheet';
import { Screen } from '@/components/Screen';
import { RowDivider, SettingsRow } from '@/components/SettingsRow';
import { Icon, Txt } from '@/components/Txt';
import { useIsDesktop } from '@/hooks/useIsDesktop';
import { useApp, useTheme } from '@/store/AppStore';
import { pickProfileImage } from '@/utils/attachments';
import { firstParam, formatCount, mediaForChat, subscriberLabel } from '@/utils/chat';
import { copyText } from '@/utils/files';

export default function ChannelInfoScreen() {
  const router = useRouter();
  const theme = useTheme();
  const insets = useSafeAreaInsets();
  const isDesktop = useIsDesktop();
  const params = useLocalSearchParams<{ channelId: string }>();
  const channelId = firstParam(params.channelId);
  const {
    state,
    getChannel,
    toggleNotifications,
    leaveChannel,
    updateChannel,
    showToast,
  } = useApp();
  const [menuOpen, setMenuOpen] = useState(false);
  const [confirmLeave, setConfirmLeave] = useState(false);
  const [confirmReport, setConfirmReport] = useState(false);

  const channel = getChannel(channelId);
  const notifications = state.notifications[channelId] ?? true;
  const media = mediaForChat(
    state.media,
    channelId,
    state.contacts,
    state.groups,
    state.channels,
    state.messages[channelId],
  );

  if (!channel) {
    return (
      <Screen>
        <AppHeader
          center
          title="Channel Info"
          left={<IconButton name="arrow-back" onPress={() => router.back()} />}
        />
        <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center' }}>
          <Txt color={theme.colors.textSecondary}>Channel not found.</Txt>
        </View>
      </Screen>
    );
  }

  const styles = StyleSheet.create({
    cameraBadge: {
      position: 'absolute',
      right: 0,
      bottom: 0,
      width: 34,
      height: 34,
      borderRadius: 17,
      borderWidth: 3,
      alignItems: 'center',
      justifyContent: 'center',
    },
  });

  const inviteLink = `https://t.me/${channel.username}`;

  const copyInviteLink = async () => {
    const ok = await copyText(inviteLink);
    showToast(ok ? 'Invite link copied' : 'Could not copy the link.');
  };

  const shareChannel = async () => {
    if (typeof navigator !== 'undefined' && (navigator as Navigator & { share?: unknown }).share) {
      try {
        await (navigator as Navigator & { share: (data: { title?: string; text?: string; url?: string }) => Promise<void> }).share({
          title: channel.name,
          text: `Join ${channel.name} on Telegram`,
          url: inviteLink,
        });
        return;
      } catch {
        // fall through to clipboard
      }
    }
    await copyInviteLink();
  };

  const doLeave = () => {
    setConfirmLeave(false);
    leaveChannel(channelId);
    showToast('You left the channel');
    router.dismissTo('/chats');
  };

  const choosePhoto = async () => {
    try {
      const uri = await pickProfileImage();
      if (uri) {
        updateChannel(channelId, { photo: { uri } });
        showToast('Channel photo updated');
      }
    } catch (error) {
      showToast(error instanceof Error ? error.message : 'Could not open the photo picker.');
    }
  };

  return (
    <Screen>
      <AppHeader
        center
        title="Channel Info"
        left={<IconButton name="arrow-back" onPress={() => router.back()} />}
        right={
          <IconButton
            name="ellipsis-vertical"
            size={21}
            onPress={() => setMenuOpen(true)}
            accessibilityLabel="Channel info menu"
          />
        }
      />

      <ScrollView
        style={{ flex: 1 }}
        contentContainerStyle={{
          paddingBottom: insets.bottom + 28,
          width: '100%',
          maxWidth: isDesktop ? 720 : undefined,
          alignSelf: 'center',
        }}
      >
        <View style={{ alignItems: 'center', paddingHorizontal: 20, paddingTop: 22 }}>
          <Pressable onPress={choosePhoto} accessibilityLabel="Change channel photo">
            <Avatar
              name={channel.name}
              photo={channel.photo}
              color={channel.color}
              icon={channel.photo ? undefined : 'megaphone'}
              size={122}
              borderColor={theme.colors.bg}
            />
            <View style={[styles.cameraBadge, { backgroundColor: theme.colors.accent, borderColor: theme.colors.bg }]}>
              <Icon name="camera" size={17} color="#FFFFFF" />
            </View>
          </Pressable>
          <Txt size={21.5} weight="600" style={{ marginTop: 14, textAlign: 'center' }}>
            {channel.name}
          </Txt>
          <Txt size={14} color={theme.colors.accent} style={{ marginTop: 3 }}>
            @{channel.username}
          </Txt>
          <Txt size={14} color={theme.colors.textSecondary} style={{ marginTop: 3 }}>
            {subscriberLabel(channel.subscribers)}
          </Txt>
        </View>

        <View style={{ flexDirection: 'row', justifyContent: 'center', marginTop: 18 }}>
          {[
            {
              key: 'feed',
              icon: 'megaphone-outline' as const,
              label: 'Open Feed',
              primary: true,
              onPress: () => {
                if (router.canGoBack()) router.back();
                else router.push(`/channel/${channelId}`);
              },
            },
            {
              key: 'mute',
              icon: notifications
                ? ('notifications-off-outline' as const)
                : ('notifications-outline' as const),
              label: notifications ? 'Mute' : 'Unmute',
              onPress: () => {
                toggleNotifications(channelId);
                showToast(notifications ? 'Channel muted' : 'Notifications enabled');
              },
            },
            { key: 'share', icon: 'share-social-outline' as const, label: 'Share', onPress: shareChannel },
            { key: 'link', icon: 'link-outline' as const, label: 'Copy Link', onPress: copyInviteLink },
          ].map((action) => (
            <Pressable key={action.key} onPress={action.onPress} style={{ alignItems: 'center', width: 78 }}>
              <View
                style={{
                  width: 52,
                  height: 52,
                  borderRadius: 26,
                  alignItems: 'center',
                  justifyContent: 'center',
                  backgroundColor: action.primary ? theme.colors.accent : theme.colors.accentSoft,
                }}
              >
                <Icon
                  name={action.icon}
                  size={23}
                  color={action.primary ? '#FFFFFF' : theme.colors.accent}
                />
              </View>
              <Txt size={12} color={theme.colors.textSecondary} style={{ marginTop: 5 }}>
                {action.label}
              </Txt>
            </Pressable>
          ))}
        </View>

        <View style={{ paddingHorizontal: 18, paddingTop: 20 }}>
          <Txt size={13} weight="600" color={theme.colors.accent}>
            About
          </Txt>
          <Txt size={14.5} style={{ marginTop: 5, lineHeight: 21 }}>
            {channel.about}
          </Txt>
        </View>

        <View style={{ marginTop: 18 }}>
          <RowDivider />
          <SettingsRow
            icon="notifications-outline"
            iconColor="#F0743B"
            title="Notifications"
            subtitle={notifications ? 'Enabled for this channel' : 'Muted'}
            switchValue={notifications}
            onSwitchChange={() => toggleNotifications(channelId)}
          />
          <RowDivider inset={56} />
          <SettingsRow
            icon="people-outline"
            iconColor="#3FAE6A"
            title="Subscribers"
            value={formatCount(channel.subscribers)}
            onPress={() => showToast(`${channel.subscribers.toLocaleString()} subscribers`)}
          />
          <RowDivider inset={56} />
          <SettingsRow
            icon="images-outline"
            iconColor="#8774E1"
            title="Shared Media"
            value={`${media.length}`}
            onPress={() => router.push(`/media/${channelId}`)}
          />
          <RowDivider inset={56} />
          <SettingsRow
            icon="link-outline"
            iconColor="#3B7DD8"
            title="Invite Link"
            value={`t.me/${channel.username}`}
            onPress={copyInviteLink}
          />
          <RowDivider inset={56} />
          <SettingsRow
            icon="flag-outline"
            iconColor="#E5533D"
            title="Report"
            onPress={() => setConfirmReport(true)}
          />
          <RowDivider />
        </View>

        <View style={{ marginTop: 18 }}>
          <RowDivider />
          <SettingsRow
            icon="exit-outline"
            title="Leave Channel"
            destructive
            showChevron={false}
            onPress={() => setConfirmLeave(true)}
          />
          <RowDivider />
        </View>

        <View style={{ height: 24 }} />
      </ScrollView>

      <MenuSheet
        visible={menuOpen}
        onClose={() => setMenuOpen(false)}
        title={channel.name}
        subtitle={subscriberLabel(channel.subscribers)}
        actions={[
          {
            key: 'open',
            label: 'Open channel',
            icon: 'megaphone-outline',
            onPress: () => router.push(`/channel/${channelId}`),
          },
          {
            key: 'link',
            label: 'Copy invite link',
            icon: 'link-outline',
            onPress: copyInviteLink,
          },
          {
            key: 'share',
            label: 'Share channel',
            icon: 'share-social-outline',
            onPress: shareChannel,
          },
          {
            key: 'leave',
            label: 'Leave channel',
            icon: 'exit-outline',
            destructive: true,
            onPress: () => setConfirmLeave(true),
          },
        ]}
      />

      <ConfirmDialog
        visible={confirmLeave}
        title="Leave channel"
        message={`Stop receiving posts from ${channel.name}?`}
        confirmLabel="Leave"
        destructive
        onCancel={() => setConfirmLeave(false)}
        onConfirm={doLeave}
      />

      <ConfirmDialog
        visible={confirmReport}
        title="Report channel"
        message={`Report ${channel.name} to the moderators? This is simulated locally.`}
        confirmLabel="Report"
        destructive
        onCancel={() => setConfirmReport(false)}
        onConfirm={() => {
          setConfirmReport(false);
          showToast('Channel reported');
        }}
      />
    </Screen>
  );
}
