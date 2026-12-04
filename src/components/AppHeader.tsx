import React from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { useTheme } from '@/store/AppStore';
import { Txt } from './Txt';

interface AppHeaderProps {
  title?: string;
  subtitle?: string;
  left?: React.ReactNode;
  right?: React.ReactNode;
  avatar?: React.ReactNode;
  center?: boolean;
  onPressTitle?: () => void;
  border?: boolean;
  transparent?: boolean;
  subtitleColor?: string;
  style?: any;
}

export function AppHeader({
  title = '',
  subtitle,
  left,
  right,
  avatar,
  center,
  onPressTitle,
  border = true,
  transparent,
  subtitleColor,
  style,
}: AppHeaderProps) {
  const theme = useTheme();
  const bg = transparent ? 'transparent' : theme.colors.bar;

  if (center) {
    return (
      <View
        style={[
          styles.header,
          styles.centerRow,
          {
            backgroundColor: bg,
            borderBottomColor: theme.colors.divider,
            borderBottomWidth: border ? StyleSheet.hairlineWidth : 0,
          },
          style,
        ]}
      >
        <View style={styles.side}>{left}</View>
        <Pressable
          disabled={!onPressTitle}
          onPress={onPressTitle}
          style={styles.centerTitleWrap}
          accessibilityRole={onPressTitle ? 'button' : undefined}
        >
          <Txt size={20} weight="600" numberOfLines={1} style={styles.centerTitle}>
            {title}
          </Txt>
          {subtitle ? (
            <Txt size={13} color={subtitleColor ?? theme.colors.textSecondary} numberOfLines={1}>
              {subtitle}
            </Txt>
          ) : null}
        </Pressable>
        <View style={[styles.side, styles.sideRight]}>{right}</View>
      </View>
    );
  }

  return (
    <View
      style={[
        styles.header,
        {
          backgroundColor: bg,
          borderBottomColor: theme.colors.divider,
          borderBottomWidth: border ? StyleSheet.hairlineWidth : 0,
        },
        style,
      ]}
    >
      {left}
      {avatar ? <View style={{ marginLeft: 2, marginRight: 10 }}>{avatar}</View> : null}
      <Pressable
        disabled={!onPressTitle}
        onPress={onPressTitle}
        style={styles.titleWrap}
        accessibilityRole={onPressTitle ? 'button' : undefined}
      >
        <Txt size={20} weight="600" numberOfLines={1} style={{ marginLeft: avatar ? 0 : 2 }}>
          {title}
        </Txt>
        {subtitle ? (
          <Txt size={13} color={subtitleColor ?? theme.colors.textSecondary} numberOfLines={1}>
            {subtitle}
          </Txt>
        ) : null}
      </Pressable>
      <View style={styles.rightRow}>{right}</View>
    </View>
  );
}

const styles = StyleSheet.create({
  header: {
    minHeight: 56,
    paddingHorizontal: 6,
    flexDirection: 'row',
    alignItems: 'center',
    zIndex: 10,
  },
  centerRow: { justifyContent: 'space-between' },
  side: { flex: 1, flexDirection: 'row', alignItems: 'center', minWidth: 48 },
  sideRight: { justifyContent: 'flex-end' },
  centerTitleWrap: { flexShrink: 1, alignItems: 'center', paddingHorizontal: 6 },
  centerTitle: { textAlign: 'center' },
  titleWrap: { flex: 1, justifyContent: 'center' },
  rightRow: { flexDirection: 'row', alignItems: 'center' },
});
