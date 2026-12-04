import { useRouter } from 'expo-router';
import React, { useState } from 'react';
import {
  Image,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Switch,
  TextInput,
  View,
  type ImageSourcePropType,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { AppHeader } from '@/components/AppHeader';
import { Avatar } from '@/components/Avatar';
import { IconButton } from '@/components/IconButton';
import { Screen } from '@/components/Screen';
import { Icon, Txt } from '@/components/Txt';
import { PHOTOS } from '@/data/seed';
import { useApp, useTheme } from '@/store/AppStore';

const PHOTO_CHOICES: { key: string; photo: ImageSourcePropType }[] = [
  { key: 'city', photo: PHOTOS.city },
  { key: 'forest', photo: PHOTOS.forest },
  { key: 'ocean', photo: PHOTOS.ocean },
  { key: 'desert', photo: PHOTOS.desert },
  { key: 'lavender', photo: PHOTOS.lavender },
];

export default function NewChannelScreen() {
  const router = useRouter();
  const theme = useTheme();
  const insets = useSafeAreaInsets();
  const { createChannel, markRead } = useApp();
  const [name, setName] = useState('');
  const [about, setAbout] = useState('');
  const [photo, setPhoto] = useState<ImageSourcePropType | undefined>(PHOTOS.city);
  const [isPublic, setIsPublic] = useState(true);

  const canCreate = name.trim().length >= 2;

  const create = () => {
    if (!canCreate) return;
    const channelId = createChannel(name, about, photo);
    markRead(channelId);
    router.dismissTo('/chats');
    setTimeout(() => router.push(`/channel/${channelId}`), 160);
  };

  return (
    <Screen>
      <AppHeader
        title="New Channel"
        left={<IconButton name="close" onPress={() => router.back()} />}
        right={
          <View style={{ paddingRight: 10 }}>
            <Pressable
              onPress={create}
              disabled={!canCreate}
              hitSlop={8}
              accessibilityRole="button"
              accessibilityLabel="Create channel"
            >
              <Txt
                size={16}
                weight="600"
                color={canCreate ? theme.colors.accent : theme.colors.textTertiary}
              >
                Create
              </Txt>
            </Pressable>
          </View>
        }
      />

      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <ScrollView
          contentContainerStyle={{ paddingBottom: insets.bottom + 28 }}
          keyboardShouldPersistTaps="handled"
        >
          <View style={{ alignItems: 'center', paddingTop: 22 }}>
            {photo ? (
              <Image source={photo} style={{ width: 96, height: 96, borderRadius: 48 }} />
            ) : (
              <Avatar name={name || 'Channel'} color="#3390EC" icon="megaphone" size={96} />
            )}
          </View>

          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={{ paddingHorizontal: 14, paddingTop: 12 }}
          >
            <Pressable onPress={() => setPhoto(undefined)} style={{ alignItems: 'center', marginRight: 12 }}>
              <View
                style={{
                  width: 46,
                  height: 46,
                  borderRadius: 23,
                  alignItems: 'center',
                  justifyContent: 'center',
                  backgroundColor: theme.colors.surface,
                  borderWidth: 2,
                  borderColor: photo ? 'transparent' : theme.colors.accent,
                }}
              >
                <Icon name="megaphone-outline" size={19} color={theme.colors.textSecondary} />
              </View>
              <Txt size={10.5} color={theme.colors.textSecondary} style={{ marginTop: 4 }}>
                Icon
              </Txt>
            </Pressable>
            {PHOTO_CHOICES.map((choice) => (
              <Pressable
                key={choice.key}
                onPress={() => setPhoto(choice.photo)}
                style={{ alignItems: 'center', marginRight: 12 }}
              >
                <Image
                  source={choice.photo}
                  style={{
                    width: 46,
                    height: 46,
                    borderRadius: 23,
                    borderWidth: 2,
                    borderColor: photo === choice.photo ? theme.colors.accent : 'transparent',
                  }}
                />
                <Txt size={10.5} color={theme.colors.textSecondary} style={{ marginTop: 4 }}>
                  {choice.key}
                </Txt>
              </Pressable>
            ))}
          </ScrollView>

          <View style={{ paddingHorizontal: 18, paddingTop: 18 }}>
            <TextInput
              value={name}
              onChangeText={setName}
              placeholder="Channel name"
              placeholderTextColor={theme.colors.textTertiary}
              maxLength={40}
              allowFontScaling={false}
              style={[
                styles.input,
                {
                  color: theme.colors.text,
                  borderBottomColor: theme.colors.accent,
                },
              ]}
            />
            <Txt size={12.5} color={theme.colors.textTertiary} style={{ marginTop: 5 }}>
              {name.trim().length}/40
            </Txt>

            <TextInput
              value={about}
              onChangeText={setAbout}
              placeholder="Description (optional)"
              placeholderTextColor={theme.colors.textTertiary}
              multiline
              maxLength={120}
              allowFontScaling={false}
              style={[
                styles.input,
                {
                  color: theme.colors.text,
                  borderBottomColor: theme.colors.divider,
                  height: 74,
                  textAlignVertical: 'top',
                },
              ]}
            />
            <Txt size={12.5} color={theme.colors.textTertiary} style={{ marginTop: 5 }}>
              {about.trim().length}/120 · what is this channel about?
            </Txt>
          </View>

          <View style={{ marginTop: 22 }}>
            <View
              style={[
                styles.row,
                { borderTopColor: theme.colors.divider, borderBottomColor: theme.colors.divider },
              ]}
            >
              <View style={{ flex: 1 }}>
                <Txt size={15.5} weight="500">
                  Public channel
                </Txt>
                <Txt size={12.5} color={theme.colors.textSecondary} style={{ marginTop: 2 }}>
                  {isPublic
                    ? `Anyone can find it at t.me/${(name.trim() || 'newchannel').toLowerCase().replace(/[^a-z0-9]+/g, '') || 'newchannel'}`
                    : 'Only people you invite can join'}
                </Txt>
              </View>
              <Switch
                value={isPublic}
                onValueChange={setIsPublic}
                trackColor={{ false: theme.colors.switchTrackOff, true: theme.colors.accent }}
                thumbColor="#FFFFFF"
                ios_backgroundColor={theme.colors.switchTrackOff}
              />
            </View>
          </View>

          <View style={{ paddingHorizontal: 18, paddingTop: 24 }}>
            <Pressable
              onPress={create}
              disabled={!canCreate}
              style={({ pressed }) => ({
                height: 50,
                borderRadius: 12,
                alignItems: 'center',
                justifyContent: 'center',
                backgroundColor: theme.colors.accent,
                opacity: !canCreate ? 0.45 : pressed ? 0.86 : 1,
              })}
            >
              <Txt size={16} weight="600" color="#FFFFFF">
                Create Channel
              </Txt>
            </Pressable>
            <Txt size={12.5} color={theme.colors.textTertiary} style={{ textAlign: 'center', marginTop: 10 }}>
              {canCreate
                ? 'A welcome post will be published automatically.'
                : 'Enter a channel name with at least 2 characters.'}
            </Txt>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </Screen>
  );
}

const styles = StyleSheet.create({
  input: {
    fontSize: 17,
    fontWeight: '500',
    borderBottomWidth: 1,
    paddingVertical: 8,
    paddingHorizontal: 0,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 18,
    paddingVertical: 12,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
});
