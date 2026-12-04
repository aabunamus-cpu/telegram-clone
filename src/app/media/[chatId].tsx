import { useLocalSearchParams, useRouter } from 'expo-router';
import React, { useState } from 'react';
import {
  Alert,
  Image,
  Pressable,
  ScrollView,
  StyleSheet,
  View,
  useWindowDimensions,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { AppHeader } from '@/components/AppHeader';
import { IconButton } from '@/components/IconButton';
import { Screen } from '@/components/Screen';
import { Icon, Txt } from '@/components/Txt';
import { useApp, useTheme } from '@/store/AppStore';
import type { AttachmentKind } from '@/types';
import { firstParam } from '@/utils/chat';

type Tab = 'media' | 'files' | 'links';

const FILE_COLORS: Record<AttachmentKind, string> = {
  pdf: '#E5533D',
  doc: '#3B7DD8',
  sheet: '#2E9E5B',
  ppt: '#E07B39',
  img: '#7B5BB5',
};

const FILE_ICONS: Record<AttachmentKind, React.ComponentProps<typeof Icon>['name']> = {
  pdf: 'document-text',
  doc: 'document-text',
  sheet: 'grid-outline',
  ppt: 'albums-outline',
  img: 'image-outline',
};

export default function SharedMediaScreen() {
  const router = useRouter();
  const theme = useTheme();
  const insets = useSafeAreaInsets();
  const { width } = useWindowDimensions();
  const params = useLocalSearchParams<{ chatId: string }>();
  const chatId = firstParam(params.chatId);
  const { state } = useApp();
  const [tab, setTab] = useState<Tab>('media');

  const contact = state.contacts.find((c) => c.id === chatId);
  const group = state.groups.find((g) => g.id === chatId);
  const title = contact?.name ?? group?.name ?? 'Conversation';

  const gridWidth = Math.min(width, 640);
  const cell = gridWidth / 3;

  const tabs: { key: Tab; label: string; count: number }[] = [
    { key: 'media', label: 'Media', count: state.media.length },
    { key: 'files', label: 'Files', count: state.files.length },
    { key: 'links', label: 'Links', count: state.links.length },
  ];

  return (
    <Screen>
      <AppHeader
        center
        title="Shared Media"
        subtitle={title}
        left={<IconButton name="arrow-back" onPress={() => router.back()} />}
      />

      <View style={{ flexDirection: 'row', borderBottomWidth: StyleSheet.hairlineWidth, borderBottomColor: theme.colors.divider }}>
        {tabs.map((item) => {
          const active = tab === item.key;
          return (
            <Pressable
              key={item.key}
              onPress={() => setTab(item.key)}
              style={{ flex: 1, alignItems: 'center', paddingTop: 12, paddingBottom: 10 }}
            >
              <Txt size={14.5} weight={active ? '600' : '400'} color={active ? theme.colors.accent : theme.colors.textSecondary}>
                {item.label} <Txt size={13} color={theme.colors.textTertiary}>{item.count}</Txt>
              </Txt>
              <View
                style={{
                  position: 'absolute',
                  bottom: 0,
                  height: 2,
                  width: 46,
                  borderRadius: 1,
                  backgroundColor: active ? theme.colors.accent : 'transparent',
                }}
              />
            </Pressable>
          );
        })}
      </View>

      {tab === 'media' ? (
        <ScrollView contentContainerStyle={{ paddingBottom: insets.bottom + 20 }}>
          <View
            style={{
              width: gridWidth,
              alignSelf: 'center',
              flexDirection: 'row',
              flexWrap: 'wrap',
              padding: 2,
            }}
          >
            {state.media.map((item, index) => (
              <Pressable
                key={item.id}
                onPress={() => router.push(`/viewer/${chatId}?index=${index}`)}
                style={{ width: cell, height: cell, padding: 1.5 }}
              >
                <Image source={item.photo} style={{ width: '100%', height: '100%', borderRadius: 2 }} />
              </Pressable>
            ))}
          </View>
          <Txt size={12.5} color={theme.colors.textTertiary} style={{ textAlign: 'center', marginTop: 12 }}>
            Tap a photo to open the media viewer
          </Txt>
        </ScrollView>
      ) : null}

      {tab === 'files' ? (
        <ScrollView contentContainerStyle={{ paddingBottom: insets.bottom + 20 }}>
          {state.files.map((file) => (
            <Pressable
              key={file.id}
              onPress={() => Alert.alert(file.name, `${file.size} · ${file.date}\n\nSample file — opening is outside the demo scope.`)}
              android_ripple={{ color: theme.colors.surfacePressed }}
              style={({ pressed }) => [styles.fileRow, pressed ? { backgroundColor: theme.colors.surfacePressed } : null]}
            >
              <View style={[styles.fileIcon, { backgroundColor: FILE_COLORS[file.kind] }]}>
                <Icon name={FILE_ICONS[file.kind]} size={22} color="#FFFFFF" />
              </View>
              <View style={{ flex: 1, marginLeft: 12 }}>
                <Txt size={15} weight="500" numberOfLines={1}>
                  {file.name}
                </Txt>
                <Txt size={12.5} color={theme.colors.textSecondary} style={{ marginTop: 1 }}>
                  {file.size} · {file.date}
                </Txt>
              </View>
              <Icon name="download-outline" size={21} color={theme.colors.textSecondary} />
            </Pressable>
          ))}
        </ScrollView>
      ) : null}

      {tab === 'links' ? (
        <ScrollView contentContainerStyle={{ paddingBottom: insets.bottom + 20 }}>
          {state.links.map((link) => (
            <Pressable
              key={link.id}
              onPress={() => Alert.alert(link.title, `${link.url}\n\nLink previews are static in this prototype.`)}
              android_ripple={{ color: theme.colors.surfacePressed }}
              style={({ pressed }) => [styles.linkRow, pressed ? { backgroundColor: theme.colors.surfacePressed } : null]}
            >
              {link.photo ? (
                <Image source={link.photo} style={styles.linkThumb} />
              ) : (
                <View style={[styles.linkThumb, { backgroundColor: theme.colors.surface, alignItems: 'center', justifyContent: 'center' }]}>
                  <Icon name="link-outline" size={24} color={theme.colors.textTertiary} />
                </View>
              )}
              <View style={{ flex: 1, marginLeft: 12 }}>
                <Txt size={15} weight="500" numberOfLines={1}>
                  {link.title}
                </Txt>
                <Txt size={12.5} color={theme.colors.textSecondary} style={{ marginTop: 2 }}>
                  {link.domain}
                </Txt>
                <Txt size={12.5} color={theme.colors.accent} numberOfLines={1} style={{ marginTop: 1 }}>
                  {link.url.replace('https://', '')}
                </Txt>
              </View>
            </Pressable>
          ))}
        </ScrollView>
      ) : null}
    </Screen>
  );
}

const styles = StyleSheet.create({
  fileRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 10,
    minHeight: 64,
  },
  fileIcon: {
    width: 44,
    height: 44,
    borderRadius: 9,
    alignItems: 'center',
    justifyContent: 'center',
  },
  linkRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 10,
    minHeight: 70,
  },
  linkThumb: { width: 56, height: 56, borderRadius: 8, backgroundColor: '#00000012' },
});
