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
import { useApp, useTheme } from '@/store/AppStore';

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
  const { state, setDraftName, resetDraft, createGroup, markRead } = useApp();
  const [photo, setPhoto] = useState<ImageSourcePropType | undefined>(undefined);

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

  return (
    <Screen>
      <AppHeader
        title="New Group"
        subtitle={`${selected.length} of ${state.contacts.length} selected`}
        left={<IconButton name="arrow-back" onPress={() => router.back()} />}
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
          contentContainerStyle={{ paddingBottom: insets.bottom + 28 }}
          keyboardShouldPersistTaps="handled"
        >
          <View style={{ alignItems: 'center', paddingTop: 22 }}>
            <Pressable
              onPress={() => setPhoto(photo ? undefined : PHOTO_CHOICES[0].photo)}
              style={{ alignItems: 'center' }}
            >
              {photo ? (
                <Image source={photo} style={{ width: 96, height: 96, borderRadius: 48 }} />
              ) : (
                <Avatar name={name || 'New Group'} color="#8774E1" icon="people" size={96} />
              )}
              <Txt size={13} color={theme.colors.accent} style={{ marginTop: 8 }}>
                {photo ? 'Remove photo' : 'Set photo'}
              </Txt>
            </Pressable>
          </View>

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
            style={{ paddingHorizontal: 18, paddingTop: 20, paddingBottom: 8 }}
          >
            Sample photos
          </Txt>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ paddingHorizontal: 14 }}>
            <Pressable onPress={() => setPhoto(undefined)} style={{ alignItems: 'center', marginRight: 12 }}>
              <View
                style={{
                  width: 54,
                  height: 54,
                  borderRadius: 27,
                  alignItems: 'center',
                  justifyContent: 'center',
                  backgroundColor: theme.colors.surface,
                  borderWidth: 2,
                  borderColor: photo ? 'transparent' : theme.colors.accent,
                }}
              >
                <Icon name="close" size={22} color={theme.colors.textSecondary} />
              </View>
              <Txt size={11} color={theme.colors.textSecondary} style={{ marginTop: 4 }}>
                None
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
                    width: 54,
                    height: 54,
                    borderRadius: 27,
                    borderWidth: 2,
                    borderColor: photo === choice.photo ? theme.colors.accent : 'transparent',
                  }}
                />
                <Txt size={11} color={theme.colors.textSecondary} style={{ marginTop: 4 }}>
                  {choice.key}
                </Txt>
              </Pressable>
            ))}
          </ScrollView>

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
            onPress={() => router.back()}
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

          <View style={{ paddingHorizontal: 18, paddingTop: 22 }}>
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
                Create Group
              </Txt>
            </Pressable>
            {!canCreate ? (
              <Txt size={13} color={theme.colors.danger} style={{ textAlign: 'center', marginTop: 10 }}>
                Select at least one member to create the group.
              </Txt>
            ) : (
              <Txt size={12.5} color={theme.colors.textTertiary} style={{ textAlign: 'center', marginTop: 10 }}>
                {selected.length} members will be added · you will be the admin
              </Txt>
            )}
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </Screen>
  );
}

const styles = StyleSheet.create({
  addCircle: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
