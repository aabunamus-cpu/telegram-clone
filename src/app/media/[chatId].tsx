import { useLocalSearchParams, useRouter } from 'expo-router';
import React, { useState } from 'react';
import {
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
import { firstParam, mediaForChat } from '@/utils/chat';
import { downloadFile } from '@/utils/files';

type Tab = 'media' | 'files' | 'links';

const FILE_COLORS: Record<AttachmentKind, string> = {
  pdf: '#E5533D',
  doc: '#3B7DD8',
  sheet: '#2E9E5B',
  ppt: '#E07B39',
  img: '#7B5BB5',
  other: '#657786',
};

const FILE_ICONS: Record<AttachmentKind, React.ComponentProps<typeof Icon>['name']> = {
  pdf: 'document-text',
  doc: 'document-text',
  sheet: 'grid-outline',
  ppt: 'albums-outline',
  img: 'image-outline',
  other: 'document-outline',
};

export default function SharedMediaScreen() {
  const router = useRouter();
  const theme = useTheme();
  const insets = useSafeAreaInsets();
  const { width } = useWindowDimensions();
  const params = useLocalSearchParams<{ chatId: string }>();
  const chatId = firstParam(params.chatId);
  const { state, showToast } = useApp();
  const [tab, setTab] = useState<Tab>('media');
  const [hoveredRow, setHoveredRow] = useState<string | null>(null);

  const contact = state.contacts.find((c) => c.id === chatId);
  const group = state.groups.find((g) => g.id === chatId);
  const channel = state.channels.find((c) => c.id === chatId);
  const title = contact?.name ?? group?.name ?? channel?.name ?? 'Conversation';
  const goBack = () => {
    if (router.canGoBack()) router.back();
    else router.replace('/chats');
  };

  const photos = mediaForChat(
    state.media,
    chatId,
    state.contacts,
    state.groups,
    state.channels,
    state.messages[chatId],
  );
  const files = (state.messages[chatId] ?? [])
    .filter((message) => !!message.file)
    .map((message) => ({
      id: `${chatId}_${message.id}`,
      name: message.file!.name,
      size: message.file!.size,
      date: message.dateLabel ?? message.time,
      kind: message.file!.kind,
      uri: message.file!.uri,
    }));

  const gridWidth = Math.min(width, 720);
  const cell = (gridWidth - 4) / 3;

  const tabs: { key: Tab; label: string; count: number }[] = [
    { key: 'media', label: 'Media', count: photos.length },
    { key: 'files', label: 'Files', count: files.length },
    { key: 'links', label: 'Links', count: state.links.length },
  ];

  return (
    <Screen>
      <AppHeader
        center
        title="Shared Media"
        subtitle={title}
        left={<IconButton name="arrow-back" onPress={goBack} />}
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
        photos.length ? (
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
              {photos.map((item, index) => (
                <Pressable
                  key={item.id}
                  onPress={() => router.push(`/viewer/${chatId}?index=${index}`)}
                  style={{ width: cell, height: cell, padding: 1.5 }}
                >
                  <Image source={item.photo} style={{ width: '100%', height: '100%', borderRadius: 2 }} />
                </Pressable>
              ))}
            </View>
          </ScrollView>
        ) : (
          <View style={styles.empty}>
            <Icon name="images-outline" size={44} color={theme.colors.textTertiary} />
            <Txt size={15} weight="500" style={{ marginTop: 10 }}>
              No media yet
            </Txt>
            <Txt size={13} color={theme.colors.textSecondary} style={{ marginTop: 3, textAlign: 'center' }}>
              Photos and videos shared in this chat will appear here.
            </Txt>
          </View>
        )
      ) : null}

      {tab === 'files' ? (
        <ScrollView
          contentContainerStyle={{
            paddingBottom: insets.bottom + 20,
            width: '100%',
            maxWidth: 720,
            alignSelf: 'center',
            flexGrow: 1,
          }}
        >
          {files.length === 0 ? (
            <View style={styles.empty}>
              <Icon name="document-outline" size={44} color={theme.colors.textTertiary} />
              <Txt size={15} weight="500" style={{ marginTop: 10 }}>
                No files yet
              </Txt>
              <Txt size={13} color={theme.colors.textSecondary} style={{ marginTop: 3, textAlign: 'center' }}>
                Files shared in this chat will appear here.
              </Txt>
            </View>
          ) : null}

          {files.map((file) => (
            <Pressable
              key={file.id}
              onPress={() => {
                const ok = downloadFile(file.name, file.kind, file.uri);
                showToast(
                  ok
                    ? `Downloading ${file.name}…`
                    : `${file.name} can only be downloaded from the web build.`,
                );
              }}
              android_ripple={{ color: theme.colors.surfacePressed }}
              onHoverIn={() => setHoveredRow(`f_${file.id}`)}
              onHoverOut={() => setHoveredRow(null)}
              style={({ pressed }) => [
                styles.fileRow,
                hoveredRow === `f_${file.id}` ? { backgroundColor: theme.colors.surfaceHover } : null,
                pressed ? { backgroundColor: theme.colors.surfacePressed } : null,
              ]}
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
        <ScrollView
          contentContainerStyle={{
            paddingBottom: insets.bottom + 20,
            width: '100%',
            maxWidth: 720,
            alignSelf: 'center',
            flexGrow: 1,
          }}
        >
          {state.links.map((link) => (
            <Pressable
              key={link.id}
              onPress={() => showToast('Link previews are static in this prototype.')}
              android_ripple={{ color: theme.colors.surfacePressed }}
              onHoverIn={() => setHoveredRow(`l_${link.id}`)}
              onHoverOut={() => setHoveredRow(null)}
              style={({ pressed }) => [
                styles.linkRow,
                hoveredRow === `l_${link.id}` ? { backgroundColor: theme.colors.surfaceHover } : null,
                pressed ? { backgroundColor: theme.colors.surfacePressed } : null,
              ]}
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
  empty: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 36,
    paddingBottom: 60,
  },
});
