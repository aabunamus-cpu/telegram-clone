import { Ionicons } from '@expo/vector-icons';
import React from 'react';
import { StyleSheet, Text, type TextStyle } from 'react-native';
import { useTheme } from '@/store/AppStore';

interface TxtProps {
  children?: React.ReactNode;
  size?: number;
  weight?: TextStyle['fontWeight'];
  color?: string;
  scalable?: boolean;
  style?: TextStyle | TextStyle[];
  numberOfLines?: number;
  onPress?: () => void;
}

export function Txt({
  children,
  size = 16,
  weight = '400',
  color,
  scalable = false,
  style,
  numberOfLines,
  onPress,
}: TxtProps) {
  const theme = useTheme();
  const scale = scalable ? theme.textScale : 1;
  return (
    <Text
      numberOfLines={numberOfLines}
      onPress={onPress}
      allowFontScaling={false}
      style={StyleSheet.flatten([
        {
          fontSize: size * scale,
          lineHeight: Math.round(size * 1.32 * scale),
          fontWeight: weight,
          color: color ?? theme.colors.text,
        },
        style,
      ])}
    >
      {children}
    </Text>
  );
}

export function Icon({
  name,
  size = 24,
  color,
  style,
}: {
  name: React.ComponentProps<typeof Ionicons>['name'];
  size?: number;
  color?: string;
  style?: any;
}) {
  const theme = useTheme();
  return <Ionicons name={name} size={size} color={color ?? theme.colors.text} style={style} />;
}
