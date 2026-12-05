import { useLocalSearchParams, useRouter } from 'expo-router';
import React from 'react';
import { Alert, Pressable, ScrollView, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { AppHeader } from '@/components/AppHeader';
import { Avatar } from '@/components/Avatar';
import { IconButton } from '@/components/IconButton';
import { Screen } from '@/components/Screen';
import { RowDivider, SettingsRow } from '@/components/SettingsRow';
import { Icon, Txt } from '@/components/Txt';
import { useApp, useTheme } from '@/store/AppStore';
import { firstParam } from '@/utils/chat';

export default function ContactProfileScreen() {
  const router = useRouter();
  const theme = useTheme();
  const insets = useSafeAreaInsets();
  const params = useLocalSearchParams<{ contactId: string }>();
  const contactId = firstParam(params.contactId);
  const { state, getContact, ensurePrivateChat, toggleNotifications } = useApp();

  const contact = getContact(contactId);
  const notifications = state.notifications[contactId] ?? true;
  const media = state.media;

  if (!contact) {
    return (
      <Screen>
        <AppHeader title="Info" left={<IconButton name="arrow-back" onPress={() => router.back()} />} />
        <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center' }}>
          <Txt color={theme.colors.textSecondary}>Contact not found.</Txt>
        </View>
      </Screen>
    );
  }

  const openChat = () => {
    ensurePrivateChat(contactId);
    router.push(`/chat/${contactId}`);
  };

  const action = (
    icon: React.ComponentProps<typeof Icon>['name'],
    label: string,
    onPress: () => void,
    primary?: boolean,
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
        <Icon name={icon} size={23} color={primary ? '#FFFFFF' : theme.colors.accent} />
      </View>
      <Txt size={12} color={theme.colors.textSecondary} style={{ marginTop: 5 }}>
        {label}
      </Txt>
    </Pressable>
  );

  return (
    <Screen>
      <AppHeader
        title="Info"
        left={<IconButton name="arrow-back" onPress={() => router.back()} />}
        right={
          <IconButton
            name="ellipsis-vertical"
            size={21}
            onPress={() =>
              Alert.alert(contact.name, 'Sample profile actions', [
                { text: 'Open chat', onPress: openChat },
                { text: 'Shared media', onPress: () => router.push(`/media/${contactId}`) },
                { text: 'Cancel', style: 'cancel' },
              ])
            }
          />
        }
      />

      <ScrollView contentContainerStyle={{ paddingBottom: insets.bottom + 28 }}>
        <View style={{ alignItems: 'center', paddingHorizontal: 20, paddingTop: 18 }}>
          <Avatar
            name={contact.name}
            photo={contact.photo}
            color={contact.color}
            size={116}
            online={contact.online}
            borderColor={theme.colors.bg}
          />
          <Txt size={22} weight="600" style={{ marginTop: 12, textAlign: 'center' }}>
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
        </View>

        <View style={{ flexDirection: 'row', justifyContent: 'center', marginTop: 20 }}>
          {action('chatbubble-ellipses-outline', 'Message', openChat, true)}
          {action('call-outline', 'Call', () =>
            Alert.alert('Call', `Calling ${contact.name} is disabled in this demo.`),
          )}
          {action('videocam-outline', 'Video', () =>
            Alert.alert('Video call', 'Video calls are disabled in this demo.'),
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
          <RowDivider />
        </View>

        <View style={{ paddingHorizontal: 16, paddingTop: 20 }}>
          <Pressable
            onPress={openChat}
            android_ripple={{ color: 'rgba(255,255,255,0.2)' }}
            style={({ pressed }) => ({
              height: 48,
              borderRadius: 12,
              backgroundColor: theme.colors.accent,
              alignItems: 'center',
              justifyContent: 'center',
              opacity: pressed ? 0.88 : 1,
            })}
          >
            <Txt size={16} weight="600" color="#FFFFFF">
              Send Message
            </Txt>
          </Pressable>
        </View>

        <Txt
          size={12.5}
          color={theme.colors.textTertiary}
          style={{ textAlign: 'center', marginTop: 18 }}
        >
          Fictional contact · demo data
        </Txt>
      </ScrollView>
    </Screen>
  );
}
