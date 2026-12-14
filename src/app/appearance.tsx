import { useRouter } from 'expo-router';
import React, { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { AppHeader } from '@/components/AppHeader';
import { IconButton } from '@/components/IconButton';
import { Screen } from '@/components/Screen';
import { Icon, Txt } from '@/components/Txt';
import { Wallpaper } from '@/components/Wallpaper';
import { useApp, useTheme } from '@/store/AppStore';
import { ACCENTS } from '@/theme/palette';
import type { ThemeMode } from '@/types';

const TEXT_SIZES = [
  { label: 'S', scale: 0.9 },
  { label: 'M', scale: 1 },
  { label: 'L', scale: 1.12 },
  { label: 'XL', scale: 1.24 },
];

export default function AppearanceScreen() {
  const router = useRouter();
  const theme = useTheme();
  const insets = useSafeAreaInsets();
  const { state, setAppearance } = useApp();
  const appearance = state.appearance;
  const [hoveredMode, setHoveredMode] = useState<ThemeMode | null>(null);

  const modeCard = (mode: ThemeMode, title: string) => {
    const active = appearance.mode === mode;
    const isDark = mode === 'dark';
    return (
      <Pressable
        onPress={() => setAppearance({ mode })}
        onHoverIn={() => setHoveredMode(mode)}
        onHoverOut={() => setHoveredMode(null)}
        style={({ pressed }) => [
          styles.modeCard,
          {
            backgroundColor:
              hoveredMode === mode
                ? isDark
                  ? '#262626'
                  : '#F6F9FC'
                : isDark
                  ? '#1C1C1C'
                  : '#FFFFFF',
            borderColor: active ? theme.colors.accent : theme.colors.divider,
            borderWidth: active ? 2 : 1,
            opacity: pressed ? 0.88 : 1,
          },
        ]}
      >
        <View style={{ flex: 1 }}>
          <View
            style={{
              height: 9,
              width: 48,
              borderRadius: 4,
              backgroundColor: isDark ? '#3A3A3A' : '#E4E7EB',
            }}
          />
          <View
            style={{
              height: 7,
              width: 72,
              borderRadius: 4,
              marginTop: 6,
              backgroundColor: isDark ? '#303030' : '#EDEFF2',
            }}
          />
          <View
            style={{
              height: 7,
              width: 60,
              borderRadius: 4,
              marginTop: 5,
              backgroundColor: isDark ? '#303030' : '#EDEFF2',
            }}
          />
        </View>
        <View style={{ alignItems: 'flex-end' }}>
          <Txt size={14} weight="600" color={isDark ? '#FFFFFF' : '#0F0F0F'}>
            {title}
          </Txt>
          {active ? (
            <Icon name="checkmark-circle" size={19} color={theme.colors.accent} style={{ marginTop: 5 }} />
          ) : (
            <View
              style={{
                width: 19,
                height: 19,
                borderRadius: 10,
                borderWidth: 1.5,
                borderColor: isDark ? '#5A5A5A' : '#C7CDD3',
                marginTop: 5,
              }}
            />
          )}
        </View>
      </Pressable>
    );
  };

  return (
    <Screen>
      <AppHeader
        center
        title="Chat Appearance"
        left={<IconButton name="arrow-back" onPress={() => router.back()} />}
      />

      <ScrollView
        contentContainerStyle={{
          paddingBottom: insets.bottom + 32,
          width: '100%',
          maxWidth: 720,
          alignSelf: 'center',
          flexGrow: 1,
        }}
      >
        <View style={styles.previewWrap}>
          <View style={styles.preview}>
            <Wallpaper />
          </View>
          <View pointerEvents="none" style={styles.previewBubbles}>
            <View
              style={[
                styles.bubble,
                { backgroundColor: theme.colors.bubbleIn, alignSelf: 'flex-start' },
              ]}
            >
              <Txt scalable size={14} color={theme.colors.bubbleText}>
                Hey! How does this look?
              </Txt>
            </View>
            <View
              style={[
                styles.bubble,
                {
                  backgroundColor: theme.colors.bubbleOut,
                  alignSelf: 'flex-end',
                  marginTop: 8,
                },
              ]}
            >
              <Txt scalable size={14} color={theme.colors.bubbleText}>
                Pretty close to Telegram 👌
              </Txt>
              <Txt size={10} color={theme.colors.bubbleMeta} style={{ alignSelf: 'flex-end', marginTop: 2 }}>
                10:42{' '}
                <Txt size={10} color={theme.colors.accent}>
                  ✓✓
                </Txt>
              </Txt>
            </View>
          </View>
        </View>

        <Txt
          size={13}
          weight="600"
          color={theme.colors.textSecondary}
          style={styles.sectionTitle}
        >
          Color theme
        </Txt>
        <View style={{ flexDirection: 'row', paddingHorizontal: 16 }}>
          <View style={{ flex: 1, marginRight: 8 }}>{modeCard('light', 'Light')}</View>
          <View style={{ flex: 1, marginLeft: 8 }}>{modeCard('dark', 'Dark')}</View>
        </View>

        <Txt
          size={13}
          weight="600"
          color={theme.colors.textSecondary}
          style={styles.sectionTitle}
        >
          Accent color
        </Txt>
        <View style={styles.accents}>
          {ACCENTS.map((accent) => {
            const active = appearance.accent === accent.key;
            return (
              <Pressable
                key={accent.key}
                onPress={() => setAppearance({ accent: accent.key })}
                accessibilityLabel={accent.name}
                style={{ alignItems: 'center', marginHorizontal: 7 }}
              >
                <View
                  style={{
                    width: 44,
                    height: 44,
                    borderRadius: 22,
                    backgroundColor: accent.color,
                    alignItems: 'center',
                    justifyContent: 'center',
                    borderWidth: active ? 3 : 0,
                    borderColor: theme.isDark ? '#FFFFFF' : '#D7DDE3',
                  }}
                >
                  {active ? <Icon name="checkmark" size={20} color="#FFFFFF" /> : null}
                </View>
                <Txt size={11.5} color={theme.colors.textSecondary} style={{ marginTop: 5 }}>
                  {accent.name}
                </Txt>
              </Pressable>
            );
          })}
        </View>

        <Txt
          size={13}
          weight="600"
          color={theme.colors.textSecondary}
          style={styles.sectionTitle}
        >
          Text size
        </Txt>
        <View
          style={[
            styles.stepper,
            { borderTopColor: theme.colors.divider, borderBottomColor: theme.colors.divider },
          ]}
        >
          <Txt size={13.5} color={theme.colors.textSecondary}>
            Message text scales across the app.
          </Txt>
          <View style={{ flexDirection: 'row', alignItems: 'center', marginTop: 12 }}>
            {TEXT_SIZES.map((step) => {
              const active = Math.abs(appearance.textScale - step.scale) < 0.001;
              return (
                <Pressable
                  key={step.label}
                  onPress={() => setAppearance({ textScale: step.scale })}
                  style={({ pressed }) => [
                    styles.step,
                    {
                      backgroundColor: active ? theme.colors.accent : theme.colors.surface,
                      opacity: pressed ? 0.82 : 1,
                    },
                  ]}
                >
                  <Txt
                    size={14}
                    weight="600"
                    color={active ? '#FFFFFF' : theme.colors.text}
                  >
                    {step.label}
                  </Txt>
                </Pressable>
              );
            })}
            <Txt
              size={12.5}
              color={theme.colors.textTertiary}
              style={{ marginLeft: 10, flex: 1, textAlign: 'right' }}
            >
              {Math.round(appearance.textScale * 100)}%
            </Txt>
          </View>
        </View>

        <View style={{ paddingHorizontal: 16, paddingTop: 24 }}>
          <Pressable
            onPress={() => setAppearance({ mode: 'light', accent: 'blue', textScale: 1 })}
            style={({ pressed }) => [
              styles.reset,
              { borderColor: theme.colors.divider, opacity: pressed ? 0.7 : 1 },
            ]}
          >
            <Txt size={14.5} color={theme.colors.accent} weight="500">
              Reset to defaults
            </Txt>
          </Pressable>
          <Txt
            size={12.5}
            color={theme.colors.textTertiary}
            style={{ textAlign: 'center', marginTop: 12, lineHeight: 18 }}
          >
            Preferences update live and are kept in app memory for this session.
          </Txt>
        </View>
      </ScrollView>
    </Screen>
  );
}

const styles = StyleSheet.create({
  previewWrap: {
    height: 208,
    margin: 16,
    borderRadius: 14,
    overflow: 'hidden',
  },
  preview: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
  },
  previewBubbles: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    justifyContent: 'center',
    paddingHorizontal: 18,
  },
  bubble: {
    maxWidth: '76%',
    borderRadius: 13,
    paddingHorizontal: 10,
    paddingVertical: 6,
  },
  sectionTitle: {
    paddingHorizontal: 18,
    paddingTop: 18,
    paddingBottom: 10,
  },
  accents: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    paddingHorizontal: 12,
  },
  stepper: {
    paddingHorizontal: 18,
    paddingTop: 14,
    paddingBottom: 16,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
  step: {
    width: 46,
    height: 36,
    borderRadius: 9,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 8,
  },
  modeCard: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: 12,
    padding: 14,
    minHeight: 86,
  },
  reset: {
    height: 46,
    borderRadius: 11,
    borderWidth: StyleSheet.hairlineWidth,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
