import { StatusBar } from 'expo-status-bar';
import React from 'react';
import { StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTheme } from '@/store/AppStore';

interface ScreenProps {
  children: React.ReactNode;
  style?: StyleProp<ViewStyle>;
  topInset?: boolean;
  bottomInset?: boolean;
  bg?: string;
  statusBarStyle?: 'light' | 'dark' | 'auto';
}

export function Screen({
  children,
  style,
  topInset = true,
  bottomInset = false,
  bg,
  statusBarStyle,
}: ScreenProps) {
  const insets = useSafeAreaInsets();
  const theme = useTheme();
  return (
    <View
      style={[
        styles.base,
        {
          backgroundColor: bg ?? theme.colors.bg,
          paddingTop: topInset ? insets.top : 0,
          paddingBottom: bottomInset ? insets.bottom : 0,
          paddingLeft: insets.left,
          paddingRight: insets.right,
        },
        style,
      ]}
    >
      <StatusBar
        style={statusBarStyle ?? (theme.isDark ? 'light' : 'dark')}
      />
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  base: { flex: 1 },
});
