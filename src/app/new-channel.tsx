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
import { Button } from '@/components/Button';
import { IconButton } from '@/components/IconButton';
import { Screen } from '@/components/Screen';
import { Icon, Txt } from '@/components/Txt';
import { PHOTOS } from '@/data/seed';
import { useApp, useTheme } from '@/store/AppStore';
import { pickProfileImage } from '@/utils/attachments';

const PHOTO_CHOICES: { key: string; photo: ImageSourcePropType }[] = [
  { key: 'Beach', photo: PHOTOS.sunset },
  { key: 'Ocean', photo: PHOTOS.ocean },
  { key: 'Fjord', photo: PHOTOS.forest },
  { key: 'Islands', photo: PHOTOS.city },
  { key: 'Clouds', photo: PHOTOS.desert },
  { key: 'Bloom', photo: PHOTOS.bloom },
  { key: 'Flowers', photo: PHOTOS.flowers },
  { key: 'Ice', photo: PHOTOS.snow },
  { key: 'Tulips', photo: PHOTOS.cafe },
  { key: 'Blossom', photo: PHOTOS.lavender },
];

const WebSwitch = Switch as unknown as React.ComponentType<
  React.ComponentProps<typeof Switch> & {
    activeThumbColor?: string;
    activeTrackColor?: string;
  }
>;

export default function NewChannelScreen() {
  const router = useRouter();
  const theme = useTheme();
  const insets = useSafeAreaInsets();
  const { createChannel, markRead, showToast } = useApp();
  const [name, setName] = useState('');
  const [about, setAbout] = useState('');
  const [photo, setPhoto] = useState<ImageSourcePropType | undefined>(undefined);
  const [isPublic, setIsPublic] = useState(true);
  const [pickerOpen, setPickerOpen] = useState(false);
  const [focused, setFocused] = useState<'name' | 'about' | null>('name');

  const canCreate = name.trim().length >= 2;
  const slug = (name.trim() || 'newchannel').toLowerCase().replace(/[^a-z0-9]+/g, '') || 'newchannel';

  const goBack = () => {
    if (router.canGoBack()) router.back();
    else router.replace('/chats');
  };

  const create = () => {
    if (!canCreate) return;
    const channelId = createChannel(name, about, photo);
    markRead(channelId);
    showToast(`Channel “${name.trim()}” created`);
    router.dismissTo('/chats');
    setTimeout(() => router.push(`/channel/${channelId}`), 160);
  };

  const chooseDevicePhoto = async () => {
    try {
      const uri = await pickProfileImage();
      if (uri) {
        setPhoto({ uri });
        setPickerOpen(false);
      }
    } catch (error) {
      showToast(error instanceof Error ? error.message : 'Could not open the photo picker.');
    }
  };

  return (
    <Screen>
      <AppHeader
        title="New Channel"
        left={<IconButton name="arrow-back" onPress={goBack} accessibilityLabel="Back" />}
        border={false}
      />

      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <ScrollView
          contentContainerStyle={{
            paddingBottom: insets.bottom + 96,
            width: '100%',
            maxWidth: 720,
            alignSelf: 'center',
            flexGrow: 1,
          }}
          keyboardShouldPersistTaps="handled"
        >
          <View style={styles.photoWrap}>
            <Pressable onPress={() => setPickerOpen((open) => !open)}>
              {photo ? (
                <Image source={photo} style={styles.photo} />
              ) : (
                <Avatar name={name || 'Channel'} color="#3390EC" icon="megaphone" size={112} />
              )}
              <View
                style={[
                  styles.cameraBadge,
                  { backgroundColor: theme.colors.accent, borderColor: theme.colors.bg },
                ]}
              >
                <Icon name="camera" size={18} color="#FFFFFF" />
              </View>
            </Pressable>
          </View>

          {pickerOpen ? (
            <View style={styles.picker}>
              <Pressable onPress={chooseDevicePhoto} style={styles.pickerItem}>
                <View
                  style={[
                    styles.pickerOption,
                    styles.emptyOption,
                    { backgroundColor: theme.colors.surface, borderColor: theme.colors.accent },
                  ]}
                >
                  <Icon name="image-outline" size={20} color={theme.colors.accent} />
                </View>
                <Txt size={10.5} color={theme.colors.textSecondary} style={{ marginTop: 4 }}>
                  Device
                </Txt>
              </Pressable>
              <Pressable
                onPress={() => {
                  setPhoto(undefined);
                  setPickerOpen(false);
                }}
                style={styles.pickerItem}
              >
                <View
                  style={[
                    styles.pickerOption,
                    styles.emptyOption,
                    {
                      backgroundColor: theme.colors.surface,
                      borderColor: photo ? 'transparent' : theme.colors.accent,
                    },
                  ]}
                >
                  <Icon name="megaphone-outline" size={20} color={theme.colors.textSecondary} />
                </View>
                <Txt size={10.5} color={theme.colors.textSecondary} style={{ marginTop: 4 }}>
                  Icon
                </Txt>
              </Pressable>
              {PHOTO_CHOICES.map((choice) => (
                <Pressable
                  key={choice.key}
                  onPress={() => {
                    setPhoto(choice.photo);
                    setPickerOpen(false);
                  }}
                  style={styles.pickerItem}
                >
                  <Image
                    source={choice.photo}
                    style={[
                      styles.pickerOption,
                      {
                        borderColor: photo === choice.photo ? theme.colors.accent : 'transparent',
                      },
                    ]}
                  />
                  <Txt size={10.5} color={theme.colors.textSecondary} style={{ marginTop: 4 }}>
                    {choice.key}
                  </Txt>
                </Pressable>
              ))}
            </View>
          ) : null}

          <View style={styles.form}>
            <Txt
              size={12.5}
              weight="600"
              color={focused === 'name' ? theme.colors.accent : theme.colors.textSecondary}
            >
              Channel name
            </Txt>
            <TextInput
              value={name}
              onChangeText={setName}
              placeholder=""
              maxLength={40}
              autoFocus
              allowFontScaling={false}
              onFocus={() => setFocused('name')}
              onBlur={() => setFocused(null)}
              style={[
                styles.input,
                {
                  color: theme.colors.text,
                  borderBottomColor:
                    focused === 'name' ? theme.colors.accent : theme.colors.divider,
                },
              ]}
            />

            <Txt
              size={12.5}
              weight="600"
              color={focused === 'about' ? theme.colors.accent : theme.colors.textSecondary}
              style={{ marginTop: 18 }}
            >
              Description (optional)
            </Txt>
            <TextInput
              value={about}
              onChangeText={setAbout}
              placeholder=""
              multiline
              maxLength={120}
              allowFontScaling={false}
              onFocus={() => setFocused('about')}
              onBlur={() => setFocused(null)}
              style={[
                styles.input,
                {
                  color: theme.colors.text,
                  borderBottomColor:
                    focused === 'about' ? theme.colors.accent : theme.colors.divider,
                  height: 64,
                  textAlignVertical: 'top',
                },
              ]}
            />
          </View>

          <View style={{ marginTop: 22 }}>
            <RowDividerLine />
            <View style={styles.switchRow}>
              <View style={{ flex: 1, paddingRight: 12 }}>
                <Txt size={16} weight="500">
                  Public channel
                </Txt>
                <Txt size={14} color={theme.colors.textSecondary} style={{ marginTop: 2 }}>
                  {isPublic ? `Anyone can find it at t.me/${slug}` : 'Only people you invite can join'}
                </Txt>
              </View>
              <WebSwitch
                value={isPublic}
                onValueChange={setIsPublic}
                trackColor={{ false: theme.colors.switchTrackOff, true: theme.colors.accent }}
                thumbColor="#FFFFFF"
                ios_backgroundColor={theme.colors.switchTrackOff}
                {...(Platform.OS === 'web'
                  ? { activeThumbColor: '#FFFFFF', activeTrackColor: theme.colors.accent }
                  : {})}
              />
            </View>
            <RowDividerLine />
          </View>
          <View style={{ paddingHorizontal: 16, paddingTop: 24 }}>
            <Button title="Create Channel" disabled={!canCreate} onPress={create} />
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </Screen>
  );
}

function RowDividerLine() {
  const theme = useTheme();
  return <View style={{ height: StyleSheet.hairlineWidth, backgroundColor: theme.colors.divider }} />;
}

const styles = StyleSheet.create({
  photoWrap: {
    alignItems: 'center',
    paddingTop: 20,
  },
  photo: {
    width: 112,
    height: 112,
    borderRadius: 56,
  },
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
  picker: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'center',
    paddingHorizontal: 16,
    paddingTop: 14,
  },
  pickerItem: {
    alignItems: 'center',
    marginRight: 10,
    marginBottom: 10,
  },
  pickerOption: {
    width: 48,
    height: 48,
    borderRadius: 24,
    borderWidth: 2,
  },
  emptyOption: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  form: {
    paddingHorizontal: 16,
    paddingTop: 18,
  },
  input: {
    fontSize: 17,
    fontWeight: '500',
    borderBottomWidth: StyleSheet.hairlineWidth,
    paddingVertical: 8,
    paddingHorizontal: 0,
  },
  switchRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
});
