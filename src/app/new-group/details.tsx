import { useRouter } from 'expo-router';
import React, { useState } from 'react';
import {
  Image,
  KeyboardAvoidingView,
  Platform,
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
import { IconButton } from '@/components/IconButton';
import { Screen } from '@/components/Screen';
import { Icon, Txt } from '@/components/Txt';
import { PHOTOS } from '@/data/seed';
import { useGoBack } from '@/hooks/useGoBack';
import { useApp, useTheme } from '@/store/AppStore';
import { pickProfileImage } from '@/utils/attachments';

const PHOTO_CHOICES: { key: string; photo: ImageSourcePropType }[] = [
  { key: 'bloom', photo: PHOTOS.bloom },
  { key: 'snow', photo: PHOTOS.snow },
  { key: 'ocean', photo: PHOTOS.ocean },
  { key: 'flowers', photo: PHOTOS.flowers },
  { key: 'city', photo: PHOTOS.city },
];

export default function NewGroupDetailsScreen() {
  const router = useRouter();
  const theme = useTheme();
  const insets = useSafeAreaInsets();
  const { state, setDraftName, resetDraft, createGroup, markRead, showToast } = useApp();
  const [photo, setPhoto] = useState<ImageSourcePropType | undefined>(undefined);
  const [pickerOpen, setPickerOpen] = useState(false);
  const goBack = useGoBack('/new-group/members');

  const selected = state.contacts.filter((c) => state.draftMemberIds.includes(c.id));
  const canCreate = selected.length > 0;
  const name = state.draftGroupName;

  const create = () => {
    if (!canCreate) return;
    const groupId = createGroup(name || 'New Group', state.draftMemberIds, photo);
    resetDraft();
    markRead(groupId);
    router.dismissTo('/chats');
    setTimeout(() => router.push(`/group/${groupId}`), 160);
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
        center
        title="New Group"
        subtitle={`${selected.length} of ${state.contacts.length} selected`}
        left={<IconButton name="arrow-back" onPress={goBack} accessibilityLabel="Back" />}
        right={
          <View style={{ paddingRight: 10 }}>
            <Pressable
              onPress={create}
              disabled={!canCreate}
              hitSlop={8}
              accessibilityRole="button"
              accessibilityLabel="Create group"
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
          contentContainerStyle={{
          paddingBottom: insets.bottom + 28,
          width: '100%',
          maxWidth: 720,
          alignSelf: 'center',
          flexGrow: 1,
        }}
          keyboardShouldPersistTaps="handled"
        >
          <View style={{ alignItems: 'center', paddingTop: 22 }}>
            <Pressable onPress={() => setPickerOpen((open) => !open)}>
              {photo ? (
                <Image source={photo} style={{ width: 112, height: 112, borderRadius: 56 }} />
              ) : (
                <Avatar name={name || 'New Group'} color="#8774E1" icon="people" size={112} />
              )}
              <View
                style={[
                  styles.cameraBadge,
                  { backgroundColor: theme.colors.accent, borderColor: theme.colors.bg },
                ]}
              >
                <Icon name="camera" size={17} color="#FFFFFF" />
              </View>
            </Pressable>
            <Txt size={12.5} color={theme.colors.textSecondary} style={{ marginTop: 8 }}>
              Tap to set a group photo
            </Txt>
          </View>

          {pickerOpen ? (
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={{
            paddingHorizontal: 14,
            paddingTop: 12,
            width: '100%',
            maxWidth: 720,
            alignSelf: 'center',
            flexGrow: 1,
          }}
            >
              <Pressable
                onPress={chooseDevicePhoto}
                style={{ alignItems: 'center', marginRight: 10 }}
              >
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
                style={{ alignItems: 'center', marginRight: 10 }}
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
                  <Icon name="people-outline" size={20} color={theme.colors.textSecondary} />
                </View>
              </Pressable>
              {PHOTO_CHOICES.map((choice) => (
                <Pressable
                  key={choice.key}
                  onPress={() => {
                    setPhoto(choice.photo);
                    setPickerOpen(false);
                  }}
                  style={{ alignItems: 'center', marginRight: 10 }}
                >
                  <Image
                    source={choice.photo}
                    style={[
                      styles.pickerOption,
                      { borderColor: photo === choice.photo ? theme.colors.accent : 'transparent' },
                    ]}
                  />
                </Pressable>
              ))}
            </ScrollView>
          ) : null}

          <View style={{ paddingHorizontal: 18, paddingTop: 16 }}>
            <TextInput
              value={name}
              onChangeText={setDraftName}
              placeholder="Group name"
              placeholderTextColor={theme.colors.textTertiary}
              maxLength={40}
              autoFocus
              allowFontScaling={false}
              style={{
                height: 50,
                fontSize: 18,
                fontWeight: '500',
                color: theme.colors.text,
                borderBottomWidth: 1,
                borderBottomColor: theme.colors.accent,
                paddingVertical: 0,
              }}
            />
            <Txt size={12.5} color={theme.colors.textTertiary} style={{ marginTop: 6 }}>
              {name.trim().length}/40 · members can change the name later
            </Txt>
          </View>

          <Txt
            size={13}
            weight="600"
            color={theme.colors.textSecondary}
            style={{ paddingHorizontal: 18, paddingTop: 22, paddingBottom: 4 }}
          >
            Members
          </Txt>
          {selected.map((contact) => (
            <View
              key={contact.id}
              style={{
                flexDirection: 'row',
                alignItems: 'center',
                paddingHorizontal: 18,
                paddingVertical: 7,
              }}
            >
              <Avatar
                name={contact.name}
                photo={contact.photo}
                color={contact.color}
                size={40}
                borderColor={theme.colors.bg}
              />
              <Txt size={15} style={{ flex: 1, marginLeft: 12 }} numberOfLines={1}>
                {contact.name}
              </Txt>
              <Txt size={12.5} color={theme.colors.textSecondary}>
                {contact.status}
              </Txt>
            </View>
          ))}
          <View
            style={{
              flexDirection: 'row',
              alignItems: 'center',
              paddingHorizontal: 18,
              paddingVertical: 7,
            }}
          >
            <Avatar name={state.user.name} photo={state.user.photo} size={40} color={state.user.color} borderColor={theme.colors.bg} />
            <Txt size={15} style={{ flex: 1, marginLeft: 12 }}>
              {state.user.name} (you)
            </Txt>
            <Txt size={12.5} color={theme.colors.accent} weight="600">
              admin
            </Txt>
          </View>

          <Pressable
            onPress={goBack}
            android_ripple={{ color: theme.colors.surfacePressed }}
            style={({ pressed }) => [
              {
                flexDirection: 'row',
                alignItems: 'center',
                marginTop: 18,
                paddingHorizontal: 18,
                height: 52,
                borderTopWidth: StyleSheet.hairlineWidth,
                borderTopColor: theme.colors.divider,
              },
              pressed ? { backgroundColor: theme.colors.surfacePressed } : null,
            ]}
          >
            <View style={[styles.addCircle, { backgroundColor: theme.colors.accent }]}>
              <Icon name="add" size={20} color="#FFFFFF" />
            </View>
            <Txt size={15} color={theme.colors.accent} weight="500" style={{ marginLeft: 12 }}>
              Add more members
            </Txt>
          </Pressable>
        </ScrollView>
      </KeyboardAvoidingView>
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
  addCircle: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
