import { Ionicons } from '@expo/vector-icons';
import React from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { useTheme } from '@/store/AppStore';
import { useHover } from '@/hooks/useHover';

interface IconButtonProps {
  name: React.ComponentProps<typeof Ionicons>['name'];
  onPress?: () => void;
  size?: number;
  color?: string;
  disabled?: boolean;
  hitSlop?: number;
  accessibilityLabel?: string;
  style?: any;
}

export function IconButton({
  name,
  onPress,
  size = 24,
  color,
  disabled,
  hitSlop = 8,
  accessibilityLabel,
  style,
}: IconButtonProps) {
  const theme = useTheme();
  const { hovered, onHoverIn, onHoverOut } = useHover();
  return (
    <Pressable
      onPress={onPress}
      disabled={disabled}
      hitSlop={hitSlop}
      onHoverIn={onHoverIn}
      onHoverOut={onHoverOut}
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel}
      android_ripple={{ color: theme.colors.surfacePressed, borderless: true, radius: 24 }}
      style={({ pressed }) => [
        styles.base,
        { backgroundColor: hovered && !disabled ? theme.colors.surfaceHover : 'transparent' },
        { opacity: disabled ? 0.4 : pressed ? 0.55 : 1 },
        style,
      ]}
    >
      <Ionicons name={name} size={size} color={color ?? theme.colors.accent} />
    </Pressable>
  );
}

export function Dot() {
  return <View />;
}

const styles = StyleSheet.create({
  base: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
