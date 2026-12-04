import { useRouter } from 'expo-router';
import React, { useState } from 'react';
import { Alert, Modal, Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { AppHeader } from '@/components/AppHeader';
import { Avatar } from '@/components/Avatar';
import { IconButton } from '@/components/IconButton';
import { Screen } from '@/components/Screen';
import { RowDivider, SectionLabel, SettingsRow } from '@/components/SettingsRow';
import { Icon, Txt } from '@/components/Txt';
import { useApp, useTheme } from '@/store/AppStore';
import { ACCENTS } from '@/theme/palette';

export default function SettingsScreen() {
  const router = useRouter();
  const theme = useTheme();
  const insets = useSafeAreaInsets();
  const { state, signOut, setAppearance } = useApp();
  const [confirmOpen, setConfirmOpen] = useState(false);

  const doSignOut = () => {
    setConfirmOpen(false);
    signOut();
    router.replace('/');
  };

  return (
    <Screen>
      <AppHeader
        title="Settings"
        left={<IconButton name="arrow-back" onPress={() => router.back()} />}
        right={
          <IconButton
            name="create-outline"
            size={22}
            onPress={() => Alert.alert('Edit profile', 'Profile editing is disabled in this demo.')}
            accessibilityLabel="Edit profile"
          />
        }
      />

      <ScrollView contentContainerStyle={{ paddingBottom: insets.bottom + 28 }}>
        <Pressable
          onPress={() => Alert.alert('Profile', 'Profile editing is disabled in the local prototype.')}
          android_ripple={{ color: theme.colors.surfacePressed }}
          style={({ pressed }) => [
            styles.profile,
            pressed ? { backgroundColor: theme.colors.surfacePressed } : null,
          ]}
        >
          <Avatar
            name={state.user.name}
            photo={state.user.photo}
            color={state.user.color}
            size={66}
            online
            borderColor={theme.colors.bg}
          />
          <View style={{ flex: 1, marginLeft: 14 }}>
            <Txt size={19} weight="600" numberOfLines={1}>
              {state.user.name}
            </Txt>
            <Txt size={14} color={theme.colors.textSecondary} numberOfLines={1} style={{ marginTop: 2 }}>
              {state.user.phone} · @{state.user.username}
            </Txt>
            <Txt size={13} color={theme.colors.accent} style={{ marginTop: 4 }}>
              Tap to preview your profile
            </Txt>
          </View>
          <Icon name="chevron-forward" size={18} color={theme.colors.textTertiary} />
        </Pressable>

        <SectionLabel>General</SectionLabel>
        <RowDivider />
        <SettingsRow
          icon="bookmark-outline"
          iconColor="#3390EC"
          title="Saved Messages"
          subtitle="Your personal cloud storage"
          onPress={() => Alert.alert('Saved Messages', 'Open a private chat with yourself in the full app.')}
        />
        <RowDivider inset={56} />
        <SettingsRow
          icon="time-outline"
          iconColor="#3FAE6A"
          title="Recent Calls"
          onPress={() => Alert.alert('Recent Calls', 'Call history is empty in this demo.')}
        />
        <RowDivider inset={56} />
        <SettingsRow
          icon="laptop-outline"
          iconColor="#8774E1"
          title="Devices"
          subtitle="1 active session"
          onPress={() => Alert.alert('Devices', 'This prototype runs in a single local session.')}
        />
        <RowDivider inset={56} />
        <SettingsRow
          icon="notifications-outline"
          iconColor="#F0743B"
          title="Notifications and Sounds"
          onPress={() => Alert.alert('Notifications', 'Notification settings are mocked for this demo.')}
        />
        <RowDivider inset={56} />
        <SettingsRow
          icon="lock-closed-outline"
          iconColor="#707579"
          title="Privacy and Security"
          onPress={() => Alert.alert('Privacy', 'Two-step verification is simulated locally.')}
        />
        <RowDivider inset={56} />
        <SettingsRow
          icon="folder-open-outline"
          iconColor="#2E9E5B"
          title="Data and Storage"
          onPress={() => Alert.alert('Data and Storage', 'Sample media lives inside the app bundle.')}
        />
        <RowDivider inset={56} />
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
          value={ACCENTS.find((a) => a.key === theme.accentKey)?.name ?? 'Blue'}
          onPress={() => router.push('/appearance')}
        />
        <RowDivider />

        <SectionLabel>Support</SectionLabel>
        <RowDivider />
        <SettingsRow
          icon="help-circle-outline"
          iconColor="#3390EC"
          title="Ask a Question"
          onPress={() => Alert.alert('Support', 'This is a student project — no live support channel.')}
        />
        <RowDivider inset={56} />
        <SettingsRow
          icon="information-circle-outline"
          iconColor="#707579"
          title="Telegram FAQ"
          value="v1.0"
          onPress={() => Alert.alert('Telegram Clone', 'A local recreation of Telegram for Android.')}
        />
        <RowDivider />

        <View style={{ paddingTop: 20 }}>
          <SettingsRow
            icon="log-out-outline"
            title="Sign Out"
            destructive
            showChevron={false}
            onPress={() => setConfirmOpen(true)}
          />
        </View>

        <View style={{ alignItems: 'center', paddingTop: 22 }}>
          <Txt size={12.5} color={theme.colors.textTertiary}>
            Telegram Clone 1.0 · Expo SDK 58
          </Txt>
          <Txt size={12} color={theme.colors.textTertiary} style={{ marginTop: 3 }}>
            Fictional data · built for a coursework demo
          </Txt>
        </View>
      </ScrollView>

      <Modal
        visible={confirmOpen}
        transparent
        animationType="fade"
        onRequestClose={() => setConfirmOpen(false)}
        statusBarTranslucent
      >
        <View style={styles.modalRoot}>
          <Pressable style={StyleSheet.absoluteFill} onPress={() => setConfirmOpen(false)}>
            <View style={[StyleSheet.absoluteFill, { backgroundColor: theme.colors.overlay }]} />
          </Pressable>
          <View style={[styles.dialog, { backgroundColor: theme.colors.bar }]}>
            <Txt size={18} weight="600">
              Sign out?
            </Txt>
            <Txt size={14} color={theme.colors.textSecondary} style={{ marginTop: 8, lineHeight: 20 }}>
              You will return to the welcome screen. Local demo data and appearance settings stay on
              the device.
            </Txt>
            <View style={{ flexDirection: 'row', justifyContent: 'flex-end', marginTop: 20 }}>
              <Pressable
                onPress={() => setConfirmOpen(false)}
                style={({ pressed }) => [styles.dialogButton, pressed ? { opacity: 0.6 } : null]}
              >
                <Txt size={15} weight="600" color={theme.colors.textSecondary}>
                  Cancel
                </Txt>
              </Pressable>
              <Pressable
                onPress={doSignOut}
                style={({ pressed }) => [styles.dialogButton, pressed ? { opacity: 0.6 } : null]}
              >
                <Txt size={15} weight="600" color={theme.colors.danger}>
                  Sign Out
                </Txt>
              </Pressable>
            </View>
          </View>
        </View>
      </Modal>
    </Screen>
  );
}

const styles = StyleSheet.create({
  profile: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 14,
  },
  modalRoot: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: 28 },
  dialog: {
    width: '100%',
    maxWidth: 360,
    borderRadius: 14,
    padding: 20,
  },
  dialogButton: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    marginLeft: 6,
  },
});
