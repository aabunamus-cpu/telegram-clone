import { useLocalSearchParams, useRouter } from 'expo-router';
import React from 'react';
import { Alert, Pressable, ScrollView, View, useWindowDimensions } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { AppHeader } from '@/components/AppHeader';
import { Avatar } from '@/components/Avatar';
import { IconButton } from '@/components/IconButton';
import { Screen } from '@/components/Screen';
import { RowDivider, SettingsRow } from '@/components/SettingsRow';
import { Icon, Txt } from '@/components/Txt';
import { useApp, useTheme } from '@/store/AppStore';
import { firstParam, subscriberLabel } from '@/utils/chat';

export default function ChannelInfoScreen() {
  const router = useRouter();
  const theme = useTheme();
  const insets = useSafeAreaInsets();
  const { width } = useWindowDimensions();
  const params = useLocalSearchParams<{ channelId: string }>();
  const channelId = firstParam(params.channelId);
  const { state, getChannel, toggleNotifications, leaveChannel } = useApp();

  const channel = getChannel(channelId);
  const notifications = state.notifications[channelId] ?? true;
  const avatarSize = Math.min(260, Math.round(width * 0.56));

  if (!channel) {
    return (
      <Screen>
        <AppHeader title="Channel Info" left={<IconButton name="arrow-back" onPress={() => router.back()} />} />
        <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center' }}>
          <Txt color={theme.colors.textSecondary}>Channel not found.</Txt>
        </View>
      </Screen>
    );
  }

  const leave = () => {
    Alert.alert('Leave channel', `Stop receiving posts from ${channel.name}?`, [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Leave',
        style: 'destructive',
        onPress: () => {
          leaveChannel(channelId);
          router.dismissTo('/chats');
        },
      },
    ]);
  };

  return (
    <Screen>
      <AppHeader
        title="Channel Info"
        left={<IconButton name="arrow-back" onPress={() => router.back()} />}
      />

      <ScrollView contentContainerStyle={{ paddingBottom: insets.bottom + 28 }}>
        <View style={{ alignItems: 'center', paddingHorizontal: 20, paddingTop: 18 }}>
          <Avatar
            name={channel.name}
            photo={channel.photo}
            color={channel.color}
            icon={channel.photo ? undefined : 'megaphone'}
            size={avatarSize}
          />
          <Txt size={22} weight="600" style={{ marginTop: 14, textAlign: 'center' }}>
            {channel.name}
          </Txt>
          <Txt size={14} color={theme.colors.accent} style={{ marginTop: 4 }}>
            @{channel.username}
          </Txt>
          <Txt size={14} color={theme.colors.textSecondary} style={{ marginTop: 4 }}>
            {subscriberLabel(channel.subscribers)}
          </Txt>
        </View>

        <View style={{ flexDirection: 'row', justifyContent: 'center', marginTop: 18 }}>
          {[
            { icon: 'chatbubble-ellipses-outline' as const, label: 'Open' },
            { icon: 'notifications-outline' as const, label: 'Mute' },
            { icon: 'share-social-outline' as const, label: 'Share' },
          ].map((action) => (
            <Pressable
              key={action.label}
              onPress={() => {
                if (action.label === 'Open') router.push(`/channel/${channelId}`);
                else if (action.label === 'Mute') toggleNotifications(channelId);
                else Alert.alert('Share', 'Sharing links is outside the demo scope.');
              }}
              style={{ alignItems: 'center', width: 84 }}
            >
              <View
                style={{
                  width: 52,
                  height: 52,
                  borderRadius: 26,
                  alignItems: 'center',
                  justifyContent: 'center',
                  backgroundColor: action.label === 'Open' ? theme.colors.accent : theme.colors.accentSoft,
                }}
              >
                <Icon
                  name={action.icon}
                  size={23}
                  color={action.label === 'Open' ? '#FFFFFF' : theme.colors.accent}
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
            icon="images-outline"
            iconColor="#8774E1"
            title="Shared Media"
            value={`${state.media.length}`}
            onPress={() => router.push(`/media/${channelId}`)}
          />
          <RowDivider inset={56} />
          <SettingsRow
            icon="link-outline"
            iconColor="#3B7DD8"
            title="Invite Link"
            value={`t.me/${channel.username}`}
            onPress={() => Alert.alert('Invite link', 'Copying invite links is outside the demo scope.')}
          />
          <RowDivider inset={56} />
          <SettingsRow
            icon="flag-outline"
            iconColor="#E5533D"
            title="Report"
            onPress={() => Alert.alert('Report', 'Reporting is disabled in this local prototype.')}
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
            onPress={leave}
          />
          <RowDivider />
        </View>

        <Txt size={12} color={theme.colors.textTertiary} style={{ textAlign: 'center', marginTop: 16 }}>
          Broadcast channel · local sample data
        </Txt>
      </ScrollView>
    </Screen>
  );
}
