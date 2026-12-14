import React from 'react';
import { StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useApp } from '@/store/AppStore';
import { Txt } from './Txt';

/** Small floating message used in place of platform alerts for demo feedback. */
export function Toast() {
  const insets = useSafeAreaInsets();
  const { state } = useApp();
  if (!state.toast) return null;
  return (
    <View pointerEvents="none" style={[styles.wrap, { bottom: insets.bottom + 28 }]}>
      <View style={styles.pill}>
        <Txt size={14} color="#FFFFFF" style={{ textAlign: 'center' }}>
          {state.toast}
        </Txt>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    position: 'absolute',
    left: 0,
    right: 0,
    alignItems: 'center',
    paddingHorizontal: 24,
    zIndex: 1000,
  },
  pill: {
    maxWidth: 420,
    borderRadius: 12,
    paddingHorizontal: 16,
    paddingVertical: 10,
    backgroundColor: 'rgba(23,27,32,0.94)',
  },
});
