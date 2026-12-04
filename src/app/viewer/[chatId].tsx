import { useLocalSearchParams, useRouter } from 'expo-router';
import React, { useMemo, useState } from 'react';
import { Image, PanResponder, Pressable, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { IconButton } from '@/components/IconButton';
import { Screen } from '@/components/Screen';
import { Icon, Txt } from '@/components/Txt';
import { useApp } from '@/store/AppStore';
import { firstParam } from '@/utils/chat';

export default function MediaViewerScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const params = useLocalSearchParams<{ index?: string }>();
  const { state } = useApp();
  const initial = Math.max(0, Math.min(state.media.length - 1, Number(firstParam(params.index) || 0)));
  const [index, setIndex] = useState(initial);

  const item = state.media[index] ?? state.media[0];
  const total = state.media.length;

  const panResponder = useMemo(
    () =>
      PanResponder.create({
        onMoveShouldSetPanResponder: (_, gesture) => Math.abs(gesture.dx) > 12,
        onPanResponderRelease: (_, gesture) => {
          if (gesture.dx < -45) setIndex((current) => Math.min(total - 1, current + 1));
          if (gesture.dx > 45) setIndex((current) => Math.max(0, current - 1));
        },
      }),
    [total],
  );

  const arrow = (direction: 'prev' | 'next') => {
    const disabled = direction === 'prev' ? index === 0 : index === total - 1;
    return (
      <Pressable
        disabled={disabled}
        onPress={() =>
          setIndex((current) =>
            direction === 'prev' ? Math.max(0, current - 1) : Math.min(total - 1, current + 1),
          )
        }
        style={[
          styles.arrow,
          { opacity: disabled ? 0.2 : 1, [direction === 'prev' ? 'left' : 'right']: 12 },
        ]}
      >
        <Icon
          name={direction === 'prev' ? 'chevron-back' : 'chevron-forward'}
          size={26}
          color="#FFFFFF"
        />
      </Pressable>
    );
  };

  return (
    <Screen bg="#000000" statusBarStyle="light">
      <View style={styles.header}>
        <IconButton
          name="close"
          size={26}
          color="#FFFFFF"
          onPress={() => router.back()}
          accessibilityLabel="Close viewer"
        />
        <View style={{ flex: 1, alignItems: 'center' }}>
          <Txt size={15.5} weight="600" color="#FFFFFF" numberOfLines={1}>
            {item?.sender ?? ''}
          </Txt>
          <Txt size={12} color="rgba(255,255,255,0.6)" style={{ marginTop: 1 }}>
            {item?.date ?? ''}
          </Txt>
        </View>
        <View style={{ width: 52, alignItems: 'flex-end', paddingRight: 10 }}>
          <Txt size={13} color="rgba(255,255,255,0.75)">
            {index + 1} / {total}
          </Txt>
        </View>
      </View>

      <View style={styles.stage} {...panResponder.panHandlers}>
        <Image source={item?.photo} style={styles.image} resizeMode="contain" />
        {arrow('prev')}
        {arrow('next')}
      </View>

      <View style={[styles.captionPanel, { paddingBottom: insets.bottom + 18 }]}>
        {item?.caption ? (
          <Txt size={15} color="#FFFFFF" style={{ lineHeight: 21 }}>
            {item.caption}
          </Txt>
        ) : null}
        <View style={{ flexDirection: 'row', alignItems: 'center', marginTop: 8 }}>
          <Icon name="person-circle-outline" size={16} color="rgba(255,255,255,0.6)" />
          <Txt size={12.5} color="rgba(255,255,255,0.6)" style={{ marginLeft: 5 }}>
            Shared by {item?.sender} · {item?.date}
          </Txt>
        </View>
        <Txt size={12} color="rgba(255,255,255,0.4)" style={{ marginTop: 8 }}>
          Swipe or use the arrows to browse the gallery
        </Txt>
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  header: {
    height: 54,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 4,
  },
  stage: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  image: { width: '100%', height: '100%' },
  arrow: {
    position: 'absolute',
    top: '46%',
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: 'rgba(255,255,255,0.14)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  captionPanel: {
    paddingHorizontal: 18,
    paddingTop: 14,
    minHeight: 96,
    backgroundColor: '#000000',
  },
});
