import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import React from 'react';
import { Image, StyleSheet, View, type ImageSourcePropType, type StyleProp, type ViewStyle } from 'react-native';
import { useTheme } from '@/store/AppStore';
import { mix } from '@/theme/palette';
import { initials } from '@/utils/chat';
import { Txt } from './Txt';

interface AvatarProps {
  name?: string;
  photo?: ImageSourcePropType;
  color?: string;
  size?: number;
  online?: boolean;
  icon?: React.ComponentProps<typeof Ionicons>['name'];
  borderColor?: string;
  style?: StyleProp<ViewStyle>;
}

export function Avatar({
  name = '',
  photo,
  color,
  size = 54,
  online,
  icon,
  borderColor,
  style,
}: AvatarProps) {
  const theme = useTheme();
  const bg = color ?? theme.accent;
  const dot = Math.max(11, Math.round(size * 0.27));
  return (
    <View style={[{ width: size, height: size }, style]}>
      {photo ? (
        <Image
          source={photo}
          style={{ width: size, height: size, borderRadius: size / 2, backgroundColor: theme.colors.surface }}
        />
      ) : (
        <LinearGradient
          colors={[mix(bg, '#FFFFFF', 0.08), mix(bg, '#000000', 0.24)]}
          start={{ x: 0.1, y: 0 }}
          end={{ x: 0.9, y: 1 }}
          style={{
            width: size,
            height: size,
            borderRadius: size / 2,
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          {icon ? (
            <Ionicons name={icon} size={Math.round(size * 0.48)} color="#FFFFFF" />
          ) : (
            <Txt size={Math.round(size * 0.36)} weight="600" color="#FFFFFF">
              {initials(name)}
            </Txt>
          )}
        </LinearGradient>
      )}
      {online ? (
        <View
          style={{
            position: 'absolute',
            right: 0,
            bottom: 0,
            width: dot,
            height: dot,
            borderRadius: dot / 2,
            backgroundColor: theme.colors.online,
            borderWidth: 2,
            borderColor: borderColor ?? theme.colors.bg,
          }}
        />
      ) : null}
    </View>
  );
}

export const avatarStyles = StyleSheet.create({});
