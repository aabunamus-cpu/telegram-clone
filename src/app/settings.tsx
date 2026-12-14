import { useRouter } from 'expo-router';
import React, { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { AppHeader } from '@/components/AppHeader';
import { Avatar } from '@/components/Avatar';
import { ConfirmDialog } from '@/components/ConfirmDialog';
import { IconButton } from '@/components/IconButton';
import { Screen } from '@/components/Screen';
import { RowDivider, SectionLabel, SettingsRow } from '@/components/SettingsRow';
import { Icon, Txt } from '@/components/Txt';
import { useIsDesktop } from '@/hooks/useIsDesktop';
import { useApp, useTheme } from '@/store/AppStore';
import { ACCENTS } from '@/theme/palette';

export default function SettingsScreen() {
  const router = useRouter();
  const theme = useTheme();
  const insets = useSafeAreaInsets();
  const isDesktop = useIsDesktop();
  const { state, signOut, setAppearance, ensurePrivateChat, showToast } = useApp();
  const [confirmOpen, setConfirmOpen] = useState(false);

  const doSignOut = () => {
    setConfirmOpen(false);
    signOut();
    router.replace('/');
  };

  const openSavedMessages = () => {
    ensurePrivateChat('me');
    router.push('/chat/me');
  };

  return (
    <Screen>
      <AppHeader
        center
        title="Settings"
        left={<IconButton name="arrow-back" onPress={() => router.back()} />}
        right={
          <IconButton
            name="create-outline"
            size={22}
            onPress={() => router.push('/profile/me')}
            accessibilityLabel="Edit profile"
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
        <Pressable
          onPress={() => router.push('/profile/me')}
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
            borderColor={theme.colors.bg}
          />
          <View style={{ flex: 1, marginLeft: 14 }}>
            <Txt size={19} weight="600" numberOfLines={1}>
              {state.user.name}
            </Txt>
            <Txt size={14} color={theme.colors.textSecondary} numberOfLines={1} style={{ marginTop: 2 }}>
              {state.user.phone}
            </Txt>
            <Txt size={13.5} color={theme.colors.accent} numberOfLines={1} style={{ marginTop: 2 }}>
              @{state.user.username}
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
          onPress={openSavedMessages}
        />
        <RowDivider inset={56} />
        <SettingsRow
          icon="time-outline"
          iconColor="#3FAE6A"
          title="Recent Calls"
          onPress={() => showToast('No recent calls in this demo.')}
        />
        <RowDivider inset={56} />
        <SettingsRow
          icon="laptop-outline"
          iconColor="#8774E1"
          title="Devices"
          subtitle="1 active session"
          onPress={() => showToast('You are signed in on this device only.')}
        />
        <RowDivider inset={56} />
        <SettingsRow
          icon="notifications-outline"
          iconColor="#F0743B"
          title="Notifications and Sounds"
          onPress={() => showToast('Notifications can be muted per chat from its ⋮ menu.')}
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
          icon="folder-open-outline"
          iconColor="#2E9E5B"
          title="Data and Storage"
          onPress={() => showToast('All sample media is bundled locally in this demo.')}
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
          onPress={() => showToast('Support is not available in this offline demo.')}
        />
        <RowDivider inset={56} />
        <SettingsRow
          icon="information-circle-outline"
          iconColor="#707579"
          title="Telegram FAQ"
          value="v1.0"
          onPress={() => showToast('Telegram Clone v1.0 — built with Expo.')}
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

        <Txt size={12.5} color={theme.colors.textTertiary} style={{ textAlign: 'center', marginTop: 22 }}>
          Telegram Clone 1.0 · Expo SDK 58
        </Txt>
      </ScrollView>

      <ConfirmDialog
        visible={confirmOpen}
        title="Sign out?"
        message="You will return to the welcome screen. Local demo data and appearance settings stay on the device."
        confirmLabel="Sign Out"
        destructive
        onCancel={() => setConfirmOpen(false)}
        onConfirm={doSignOut}
      />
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
});
