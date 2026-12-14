import { useLocalSearchParams, useRouter } from 'expo-router';
import React, { useState } from 'react';
import {
  Image,
  Pressable,
  ScrollView,
  StyleSheet,
  TextInput,
  View,
  type ImageSourcePropType,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { AppHeader } from '@/components/AppHeader';
import { Avatar } from '@/components/Avatar';
import { ConfirmDialog } from '@/components/ConfirmDialog';
import { IconButton } from '@/components/IconButton';
import { MenuSheet } from '@/components/MenuSheet';
import { Screen } from '@/components/Screen';
import { RowDivider, SectionLabel, SettingsRow } from '@/components/SettingsRow';
import { Icon, Txt } from '@/components/Txt';
import { AVATARS } from '@/data/seed';
import { useIsDesktop } from '@/hooks/useIsDesktop';
import { useApp, useTheme } from '@/store/AppStore';
import { pickProfileImage } from '@/utils/attachments';
import { firstParam, mediaForChat } from '@/utils/chat';

const PHOTO_CHOICES: { key: string; photo: ImageSourcePropType }[] = [
  { key: 'alex', photo: AVATARS.alex },
  { key: 'maya', photo: AVATARS.maya },
  { key: 'omar', photo: AVATARS.omar },
  { key: 'nadia', photo: AVATARS.nadia },
  { key: 'sara', photo: AVATARS.sara },
  { key: 'dana', photo: AVATARS.dana },
  { key: 'hala', photo: AVATARS.hala },
  { key: 'rana', photo: AVATARS.rana },
];

export default function ContactProfileScreen() {
  const router = useRouter();
  const theme = useTheme();
  const insets = useSafeAreaInsets();
  const isDesktop = useIsDesktop();
  const params = useLocalSearchParams<{ contactId: string }>();
  const contactId = firstParam(params.contactId);
  const isMe = contactId === 'me';
  const {
    state,
    getContact,
    ensurePrivateChat,
    toggleNotifications,
    updateUser,
    setAppearance,
    signOut,
    showToast,
  } = useApp();
  const [menuOpen, setMenuOpen] = useState(false);
  const [confirmBlock, setConfirmBlock] = useState(false);
  const [confirmSignOut, setConfirmSignOut] = useState(false);
  const [photoPickerOpen, setPhotoPickerOpen] = useState(false);
  const [editName, setEditName] = useState(state.user.name);
  const [editUsername, setEditUsername] = useState(state.user.username);
  const [editBio, setEditBio] = useState(state.user.bio ?? '');
  const [editPhoto, setEditPhoto] = useState<ImageSourcePropType | undefined>(state.user.photo);

  const contact = getContact(contactId);
  const notifications = state.notifications[contactId] ?? true;
  const media = mediaForChat(
    state.media,
    contactId,
    state.contacts,
    state.groups,
    state.channels,
    state.messages[contactId],
  );

  if (!contact) {
    return (
      <Screen>
        <AppHeader
          center
          title="Info"
          left={<IconButton name="arrow-back" onPress={() => router.back()} />}
        />
        <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center' }}>
          <Txt color={theme.colors.textSecondary}>Contact not found.</Txt>
        </View>
      </Screen>
    );
  }

  const contentStyle = {
    paddingBottom: insets.bottom + 28,
    width: '100%' as const,
    maxWidth: isDesktop ? 720 : undefined,
    alignSelf: 'center' as const,
  };

  const action = (
    icon: React.ComponentProps<typeof Icon>['name'],
    label: string,
    onPress: () => void,
    primary?: boolean,
    active?: boolean,
  ) => (
    <Pressable onPress={onPress} style={{ alignItems: 'center', width: 76 }}>
      <View
        style={{
          width: 52,
          height: 52,
          borderRadius: 26,
          alignItems: 'center',
          justifyContent: 'center',
          backgroundColor: primary ? theme.colors.accent : theme.colors.accentSoft,
        }}
      >
        <Icon
          name={icon}
          size={23}
          color={primary ? '#FFFFFF' : active === false ? theme.colors.textTertiary : theme.colors.accent}
        />
      </View>
      <Txt size={12} color={theme.colors.textSecondary} style={{ marginTop: 5 }}>
        {label}
      </Txt>
    </Pressable>
  );

  const saveProfile = () => {
    const name = editName.trim();
    const username = editUsername.trim().replace(/^@/, '');
    if (name.length < 2) {
      showToast('Please enter a name with at least 2 characters.');
      return;
    }
    if (!/^[a-zA-Z0-9_]{3,}$/.test(username)) {
      showToast('Username must be at least 3 letters, numbers or underscores.');
      return;
    }
    updateUser({
      name,
      username,
      bio: editBio.trim(),
      photo: editPhoto,
    });
    setPhotoPickerOpen(false);
    showToast('Profile updated');
  };

  const chooseProfilePhoto = async () => {
    try {
      const uri = await pickProfileImage();
      if (uri) setEditPhoto({ uri });
      setPhotoPickerOpen(false);
    } catch (error) {
      showToast(error instanceof Error ? error.message : 'Could not open the photo picker.');
    }
  };

  const doSignOut = () => {
    setConfirmSignOut(false);
    signOut();
    router.replace('/');
  };

  if (isMe) {
    return (
      <Screen>
        <AppHeader
          center
          title="My Profile"
          left={<IconButton name="arrow-back" onPress={() => router.back()} />}
          right={
            <Pressable
              onPress={saveProfile}
              hitSlop={8}
              accessibilityRole="button"
              accessibilityLabel="Save profile"
              style={{ paddingHorizontal: 10 }}
            >
              <Txt size={16} weight="600" color={theme.colors.accent}>
                Save
              </Txt>
            </Pressable>
          }
        />

        <ScrollView style={{ flex: 1 }} contentContainerStyle={contentStyle}>
          <View style={{ alignItems: 'center', paddingHorizontal: 20, paddingTop: 20 }}>
            <Pressable onPress={() => setPhotoPickerOpen((open) => !open)}>
              <Avatar
                name={editName || state.user.name}
                photo={editPhoto}
                color={state.user.color}
                size={118}
                borderColor={theme.colors.bg}
              />
              <View
                style={[
                  styles.cameraBadge,
                  { backgroundColor: theme.colors.accent, borderColor: theme.colors.bg },
                ]}
              >
                <Icon name="camera" size={18} color="#FFFFFF" />
              </View>
            </Pressable>
            <Txt size={12.5} color={theme.colors.textSecondary} style={{ marginTop: 8 }}>
              Tap the photo to change it
            </Txt>
          </View>

          {photoPickerOpen ? (
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={{ paddingHorizontal: 14, paddingTop: 14, gap: 10 }}
            >
              <Pressable
                onPress={chooseProfilePhoto}
                style={{ alignItems: 'center' }}
              >
                <View
                  style={[
                    styles.pickerOption,
                    {
                      backgroundColor: theme.colors.surface,
                      borderColor: theme.colors.accent,
                    },
                  ]}
                >
                  <Icon name="image-outline" size={22} color={theme.colors.accent} />
                </View>
                <Txt size={10.5} color={theme.colors.textSecondary} style={{ marginTop: 4 }}>
                  Device
                </Txt>
              </Pressable>
              {PHOTO_CHOICES.map((choice) => (
                <Pressable
                  key={choice.key}
                  onPress={() => setEditPhoto(choice.photo)}
                  style={{ alignItems: 'center' }}
                >
                  <Image
                    source={choice.photo}
                    style={{
                      width: 52,
                      height: 52,
                      borderRadius: 26,
                      borderWidth: 2,
                      borderColor: editPhoto === choice.photo ? theme.colors.accent : 'transparent',
                    }}
                  />
                </Pressable>
              ))}
            </ScrollView>
          ) : null}

          <View style={{ paddingHorizontal: 18, paddingTop: 18 }}>
            <Txt size={12.5} weight="600" color={theme.colors.accent}>
              Name
            </Txt>
            <TextInput
              value={editName}
              onChangeText={setEditName}
              placeholder="Your name"
              placeholderTextColor={theme.colors.textTertiary}
              maxLength={64}
              allowFontScaling={false}
              style={[styles.input, { color: theme.colors.text, borderBottomColor: theme.colors.divider }]}
            />

            <Txt size={12.5} weight="600" color={theme.colors.accent} style={{ marginTop: 16 }}>
              Bio
            </Txt>
            <TextInput
              value={editBio}
              onChangeText={setEditBio}
              placeholder="Add a few words about yourself"
              placeholderTextColor={theme.colors.textTertiary}
              multiline
              maxLength={120}
              allowFontScaling={false}
              style={[
                styles.input,
                {
                  color: theme.colors.text,
                  borderBottomColor: theme.colors.divider,
                  height: 64,
                  textAlignVertical: 'top',
                },
              ]}
            />
            <Txt size={12} color={theme.colors.textTertiary} style={{ marginTop: 4 }}>
              {editBio.trim().length}/120
            </Txt>

            <Txt size={12.5} weight="600" color={theme.colors.accent} style={{ marginTop: 16 }}>
              Username
            </Txt>
            <View style={[styles.usernameRow, { borderBottomColor: theme.colors.divider }]}>
              <Txt size={17} color={theme.colors.textSecondary}>
                @
              </Txt>
              <TextInput
                value={editUsername}
                onChangeText={(value) => setEditUsername(value.replace(/^@/, ''))}
                placeholder="username"
                placeholderTextColor={theme.colors.textTertiary}
                autoCapitalize="none"
                maxLength={32}
                allowFontScaling={false}
                style={[styles.usernameInput, { color: theme.colors.text }]}
              />
            </View>

            <Txt size={12.5} weight="600" color={theme.colors.accent} style={{ marginTop: 16 }}>
              Phone
            </Txt>
            <Txt size={17} style={{ paddingVertical: 9 }}>
              {state.user.phone}
            </Txt>
          </View>

          <SectionLabel>Settings</SectionLabel>
          <RowDivider />
          <SettingsRow
            icon="moon-outline"
            iconColor="#5D6BC4"
            title="Night Mode"
            subtitle={theme.isDark ? 'Dark theme enabled' : 'Light theme enabled'}
            switchValue={theme.isDark}
            onSwitchChange={(value) => setAppearance({ mode: value ? 'dark' : 'light' })}
          />
          <RowDivider inset={56} />
          <SettingsRow
            icon="color-palette-outline"
            iconColor="#E8588D"
            title="Chat Appearance"
            subtitle="Theme, accent colour and text size"
            onPress={() => router.push('/appearance')}
          />
          <RowDivider inset={56} />
          <SettingsRow
            icon="notifications-outline"
            iconColor="#F0743B"
            title="Notifications and Sounds"
            subtitle="Muted chats stay quiet"
            onPress={() => showToast('Mute any chat from its ⋮ menu.')}
          />
          <RowDivider inset={56} />
          <SettingsRow
            icon="lock-closed-outline"
            iconColor="#707579"
            title="Privacy and Security"
            onPress={() => showToast('Two-step verification is simulated locally.')}
          />
          <RowDivider inset={56} />
          <SettingsRow
            icon="laptop-outline"
            iconColor="#8774E1"
            title="Devices"
            subtitle="1 active session"
            onPress={() => showToast('You are signed in on this device only.')}
          />
          <RowDivider />

          <View style={{ paddingTop: 20 }}>
            <RowDivider />
            <SettingsRow
              icon="log-out-outline"
              title="Sign Out"
              destructive
              showChevron={false}
              onPress={() => setConfirmSignOut(true)}
            />
            <RowDivider />
          </View>

          <View style={{ height: 24 }} />
        </ScrollView>

        <ConfirmDialog
          visible={confirmSignOut}
          title="Sign out?"
          message="You will return to the welcome screen. Local demo data stays on the device."
          confirmLabel="Sign Out"
          destructive
          onCancel={() => setConfirmSignOut(false)}
          onConfirm={doSignOut}
        />
      </Screen>
    );
  }

  const openChat = () => {
    ensurePrivateChat(contactId);
    router.push(`/chat/${contactId}`);
  };

  return (
    <Screen>
      <AppHeader
        center
        title="Info"
        left={<IconButton name="arrow-back" onPress={() => router.back()} />}
        right={
          <IconButton
            name="ellipsis-vertical"
            size={21}
            onPress={() => setMenuOpen(true)}
            accessibilityLabel="Profile menu"
          />
        }
      />

      <ScrollView style={{ flex: 1 }} contentContainerStyle={contentStyle}>
        <View style={{ alignItems: 'center', paddingHorizontal: 20, paddingTop: 20 }}>
          <Avatar
            name={contact.name}
            photo={contact.photo}
            color={contact.color}
            size={118}
            online={contact.online}
            borderColor={theme.colors.bg}
          />
          <Txt size={21.5} weight="600" style={{ marginTop: 12, textAlign: 'center' }}>
            {contact.name}
          </Txt>
          <Txt
            size={14}
            color={contact.online ? theme.colors.accent : theme.colors.textSecondary}
            style={{ marginTop: 3 }}
          >
            {contact.status}
          </Txt>
          <Txt size={14} color={theme.colors.accent} style={{ marginTop: 3 }}>
            @{contact.username}
          </Txt>
          {contact.bio ? (
            <Txt
              size={13.5}
              color={theme.colors.textSecondary}
              style={{ marginTop: 8, textAlign: 'center', lineHeight: 19, maxWidth: 330 }}
            >
              {contact.bio}
            </Txt>
          ) : null}
        </View>

        <View style={{ flexDirection: 'row', justifyContent: 'center', marginTop: 18 }}>
          {action('chatbubble-ellipses-outline', 'Message', openChat, true)}
          {action('call-outline', 'Call', () =>
            showToast('Calls are not available in this demo.'),
          )}
          {action('videocam-outline', 'Video', () =>
            showToast('Video calls are not available in this demo.'),
          )}
          {action(
            notifications ? 'notifications-off-outline' : 'notifications-outline',
            notifications ? 'Mute' : 'Unmute',
            () => toggleNotifications(contactId),
          )}
        </View>

        <View style={{ marginTop: 22 }}>
          <RowDivider />
          <SettingsRow icon="call-outline" iconColor="#3FAE6A" title="Phone" value={contact.phone} />
          <RowDivider inset={56} />
          <SettingsRow icon="at-outline" iconColor="#3B7DD8" title="Username" value={`@${contact.username}`} />
          <RowDivider inset={56} />
          <SettingsRow
            icon="notifications-outline"
            iconColor="#F0743B"
            title="Notifications"
            switchValue={notifications}
            onSwitchChange={() => toggleNotifications(contactId)}
          />
          <RowDivider inset={56} />
          <SettingsRow
            icon="images-outline"
            iconColor="#8774E1"
            title="Shared Media"
            value={`${media.length}`}
            onPress={() => router.push(`/media/${contactId}`)}
          />
          <RowDivider inset={56} />
          <SettingsRow
            icon="person-circle-outline"
            iconColor="#2C7FB8"
            title="Groups in Common"
            value="2"
            onPress={() => showToast('You share 2 groups with this contact.')}
          />
          <RowDivider />
        </View>

        <View style={{ paddingTop: 20 }}>
          <RowDivider />
          <SettingsRow
            icon="ban-outline"
            title="Block User"
            destructive
            showChevron={false}
            onPress={() => setConfirmBlock(true)}
          />
          <RowDivider />
        </View>

        <View style={{ height: 24 }} />
      </ScrollView>

      <MenuSheet
        visible={menuOpen}
        onClose={() => setMenuOpen(false)}
        title={contact.name}
        subtitle={contact.status}
        actions={[
          {
            key: 'chat',
            label: 'Open chat',
            icon: 'chatbubble-outline',
            onPress: openChat,
          },
          {
            key: 'media',
            label: 'Shared media',
            icon: 'images-outline',
            onPress: () => router.push(`/media/${contactId}`),
          },
          {
            key: 'mute',
            label: notifications ? 'Mute' : 'Unmute',
            icon: notifications ? 'notifications-off-outline' : 'notifications-outline',
            onPress: () => toggleNotifications(contactId),
          },
          {
            key: 'block',
            label: 'Block user',
            icon: 'ban-outline',
            destructive: true,
            onPress: () => setConfirmBlock(true),
          },
        ]}
      />

      <ConfirmDialog
        visible={confirmBlock}
        title="Block user"
        message={`Block ${contact.name}? This is simulated locally in the demo.`}
        confirmLabel="Block"
        destructive
        onCancel={() => setConfirmBlock(false)}
        onConfirm={() => {
          setConfirmBlock(false);
          showToast(`${contact.name} blocked`);
        }}
      />
    </Screen>
  );
}

const styles = StyleSheet.create({
  cameraBadge: {
    position: 'absolute',
    right: 0,
    bottom: 0,
    width: 36,
    height: 36,
    borderRadius: 18,
    borderWidth: 3,
    alignItems: 'center',
    justifyContent: 'center',
  },
  pickerOption: {
    width: 52,
    height: 52,
    borderRadius: 26,
    borderWidth: 2,
    alignItems: 'center',
    justifyContent: 'center',
  },
  input: {
    fontSize: 17,
    fontWeight: '500',
    borderBottomWidth: StyleSheet.hairlineWidth,
    paddingVertical: 8,
    paddingHorizontal: 0,
  },
  usernameRow: {
    flexDirection: 'row',
    alignItems: 'center',
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
  usernameInput: {
    flex: 1,
    fontSize: 17,
    fontWeight: '500',
    paddingVertical: 8,
    paddingHorizontal: 0,
    marginLeft: 2,
  },
});
