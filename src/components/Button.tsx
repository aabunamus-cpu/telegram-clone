import React from 'react';
import { Pressable, StyleSheet } from 'react-native';
import { useTheme } from '@/store/AppStore';
import { useHover } from '@/hooks/useHover';
import { Txt } from './Txt';

interface ButtonProps {
  title: string;
  onPress?: () => void;
  disabled?: boolean;
  variant?: 'primary' | 'secondary' | 'danger' | 'ghost';
  style?: any;
}

export function Button({ title, onPress, disabled, variant = 'primary', style }: ButtonProps) {
  const theme = useTheme();
  const { hovered, onHoverIn, onHoverOut } = useHover();
  const bg =
    variant === 'primary'
      ? theme.colors.accent
      : variant === 'danger'
        ? theme.colors.danger
        : variant === 'secondary'
          ? theme.colors.surface
          : 'transparent';
  return (
    <Pressable
      onPress={onPress}
      disabled={disabled}
      onHoverIn={onHoverIn}
      onHoverOut={onHoverOut}
      android_ripple={{ color: 'rgba(255,255,255,0.18)' }}
      style={({ pressed }) => [
        styles.base,
        {
          backgroundColor: hovered && !disabled && variant === 'secondary' ? theme.colors.surfaceHover : bg,
          opacity: disabled ? 0.45 : pressed ? 0.88 : hovered ? 0.94 : 1,
        },
        style,
      ]}
    >
      <Txt size={16} weight="600" color={variant === 'ghost' ? theme.colors.accent : variant === 'secondary' ? theme.colors.text : '#FFFFFF'}>
        {title}
      </Txt>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  base: {
    height: 48,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 24,
    overflow: 'hidden',
  },
});

export const styles2 = StyleSheet.create({});
