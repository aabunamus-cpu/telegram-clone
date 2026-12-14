import { useLocalSearchParams, useRouter } from 'expo-router';
import React, { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, View, useWindowDimensions } from 'react-native';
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
import { firstParam, mediaForChat } from '@/utils/chat';

export default function GroupInfoScreen() {
  const router = useRouter();
  const theme = useTheme();
  const insets = useSafeAreaInsets();
  const isDesktop = useIsDesktop();
  const { width } = useWindowDimensions();
  const params = useLocalSearchParams<{ groupId: string }>();
  const groupId = firstParam(params.groupId);
  const {
    state,
    getGroup,
    getContact,
    toggleNotifications,
    leaveGroup,
    updateGroup,
    showToast,
  } = useApp();
  const [menuOpen, setMenuOpen] = useState(false);
  const [confirmLeave, setConfirmLeave] = useState(false);

  const group = getGroup(groupId);
  const notifications = state.notifications[groupId] ?? true;
  const media = mediaForChat(
    state.media,
    groupId,
    state.contacts,
    state.groups,
    state.channels,
    state.messages[groupId],
  );
  const adminCount = group?.members.filter((m) => m.role === 'admin').length ?? 0;
  const photoSize = Math.min(122, Math.round(width * 0.34));

  if (!group) {
    return (
      <Screen>
        <AppHeader title="Group Info" left={<IconButton name="arrow-back" onPress={() => router.back()} />} />
        <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center' }}>
          <Txt color={theme.colors.textSecondary}>Group not found.</Txt>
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

  const doLeave = () => {
    setConfirmLeave(false);
    leaveGroup(groupId);
    router.dismissTo('/chats');
  };

  const choosePhoto = async () => {
    try {
      const uri = await pickProfileImage();
      if (uri) {
        updateGroup(groupId, { photo: { uri } });
        showToast('Group photo updated');
      }
    } catch (error) {
      showToast(error instanceof Error ? error.message : 'Could not open the photo picker.');
    }
  };

  return (
    <Screen>
      <AppHeader
        center
        title="Group Info"
        left={<IconButton name="arrow-back" onPress={() => router.back()} />}
        right={
          <IconButton
            name="ellipsis-vertical"
            size={21}
            onPress={() => setMenuOpen(true)}
            accessibilityLabel="Group info menu"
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
        <View style={{ alignItems: 'center', paddingHorizontal: 20, paddingTop: 16 }}>
          <Pressable onPress={choosePhoto} accessibilityLabel="Change group photo">
            <Avatar
              name={group.name}
              photo={group.photo}
              color={group.color}
              icon={group.photo ? undefined : 'people'}
              size={photoSize}
              style={{ borderRadius: photoSize / 2 }}
            />
            <View style={[styles.cameraBadge, { backgroundColor: theme.colors.accent, borderColor: theme.colors.bg }]}>
              <Icon name="camera" size={17} color="#FFFFFF" />
            </View>
          </Pressable>
          <Txt size={22} weight="600" style={{ marginTop: 14, textAlign: 'center' }}>
            {group.name}
          </Txt>
          <Txt size={14} color={theme.colors.textSecondary} style={{ marginTop: 3 }}>
            Group · {group.members.length} members
          </Txt>
        </View>

        <View style={{ flexDirection: 'row', justifyContent: 'center', marginTop: 18 }}>
          {[
            { key: 'message', icon: 'chatbubble-ellipses-outline' as const, label: 'Message', primary: true },
            {
              key: 'notify',
              icon: notifications ? ('notifications-off-outline' as const) : ('notifications-outline' as const),
              label: notifications ? 'Mute' : 'Unmute',
            },
            { key: 'media', icon: 'images-outline' as const, label: 'Media' },
            { key: 'add', icon: 'person-add-outline' as const, label: 'Add' },
          ].map((action) => (
            <Pressable
              key={action.key}
              onPress={() => {
                if (action.key === 'message') router.push(`/group/${groupId}`);
                else if (action.key === 'media') router.push(`/media/${groupId}`);
                else if (action.key === 'notify') toggleNotifications(groupId);
                else showToast('Member management is read-only in this demo.');
              }}
              style={{ alignItems: 'center', width: 76 }}
            >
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

        <View style={{ paddingHorizontal: 18, paddingTop: 18 }}>
          <Txt size={13} weight="600" color={theme.colors.accent}>
            About
          </Txt>
          <Txt size={14.5} style={{ marginTop: 5, lineHeight: 21 }}>
            {group.about}
          </Txt>
        </View>

        <View style={{ marginTop: 18 }}>
          <RowDivider />
          <SettingsRow
            icon="notifications-outline"
            iconColor="#F0743B"
            title="Notifications"
            subtitle={notifications ? 'Enabled for this group' : 'Muted'}
            switchValue={notifications}
            onSwitchChange={() => toggleNotifications(groupId)}
          />
          <RowDivider inset={56} />
          <SettingsRow
            icon="images-outline"
            iconColor="#8774E1"
            title="Shared Media"
            value={`${media.length}`}
            onPress={() => router.push(`/media/${groupId}`)}
          />
          <RowDivider inset={56} />
          <SettingsRow
            icon="link-outline"
            iconColor="#3B7DD8"
            title="Group Link"
            value={`t.me/${group.name.toLowerCase().replace(/[^a-z0-9]+/g, '')}`}
            onPress={() => showToast('Invite links are not available in this demo.')}
          />
          <RowDivider />
        </View>

        <View style={{ paddingHorizontal: 18, paddingTop: 18 }}>
          <Txt size={13} weight="600" color={theme.colors.accent}>
            {group.members.length} Members
          </Txt>
          <Txt size={12.5} color={theme.colors.textTertiary} style={{ marginTop: 2 }}>
            {adminCount} {adminCount === 1 ? 'admin' : 'admins'}
          </Txt>
        </View>

        {group.members.map((member) => {
          const contact = getContact(member.contactId);
          if (!contact) return null;
          const isMe = member.contactId === 'me';
          return (
            <Pressable
              key={member.contactId}
              onPress={() =>
                isMe ? router.push('/settings') : router.push(`/profile/${member.contactId}`)
              }
              android_ripple={{ color: theme.colors.surfacePressed }}
              style={({ pressed }) => [
                {
                  flexDirection: 'row',
                  alignItems: 'center',
                  paddingHorizontal: 16,
                  paddingVertical: 7,
                  minHeight: 58,
                },
                pressed ? { backgroundColor: theme.colors.surfacePressed } : null,
              ]}
            >
              <Avatar
                name={contact.name}
                photo={contact.photo}
                color={contact.color}
                size={44}
                online={contact.online}
                borderColor={theme.colors.bg}
              />
              <View style={{ flex: 1, marginLeft: 12 }}>
                <Txt size={15.5} weight="500" numberOfLines={1}>
                  {isMe ? `${contact.name} (you)` : contact.name}
                </Txt>
                <Txt size={13} color={theme.colors.textSecondary} numberOfLines={1}>
                  {contact.status}
                </Txt>
              </View>
              {member.role === 'admin' ? (
                <Txt size={12} color={theme.colors.accent} weight="600">
                  admin
                </Txt>
              ) : null}
            </Pressable>
          );
        })}

        <View style={{ marginTop: 18 }}>
          <RowDivider />
          <SettingsRow
            icon="exit-outline"
            title="Leave Group"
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
        title={group.name}
        subtitle={`${group.members.length} members`}
        actions={[
          {
            key: 'message',
            label: 'Open chat',
            icon: 'chatbubble-outline',
            onPress: () => router.push(`/group/${groupId}`),
          },
          {
            key: 'media',
            label: 'Shared media',
            icon: 'images-outline',
            onPress: () => router.push(`/media/${groupId}`),
          },
          {
            key: 'mute',
            label: notifications ? 'Mute' : 'Unmute',
            icon: notifications ? 'notifications-off-outline' : 'notifications-outline',
            onPress: () => toggleNotifications(groupId),
          },
          {
            key: 'leave',
            label: 'Leave group',
            icon: 'exit-outline',
            destructive: true,
            onPress: () => setConfirmLeave(true),
          },
        ]}
      />

      <ConfirmDialog
        visible={confirmLeave}
        title="Leave group"
        message={`Are you sure you want to leave ${group.name}?`}
        confirmLabel="Leave"
        destructive
        onCancel={() => setConfirmLeave(false)}
        onConfirm={doLeave}
      />
    </Screen>
  );
}
