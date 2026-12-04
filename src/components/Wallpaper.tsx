import { LinearGradient } from 'expo-linear-gradient';
import React from 'react';
import { StyleSheet, View } from 'react-native';
import Svg, { Circle, Defs, Path, Pattern, Rect } from 'react-native-svg';
import { useTheme } from '@/store/AppStore';

/** Telegram-style chat wallpaper: soft gradient + faint doodle pattern. */
export function Wallpaper() {
  const theme = useTheme();
  return (
    <View style={StyleSheet.absoluteFill} pointerEvents="none">
      <LinearGradient
        colors={[theme.colors.chatTop, theme.colors.chatBottom]}
        style={StyleSheet.absoluteFill}
      />
      <Svg width="100%" height="100%" style={StyleSheet.absoluteFill}>
        <Defs>
          <Pattern id="tgDoodle" width={78} height={78} patternUnits="userSpaceOnUse">
            <Circle cx={14} cy={18} r={1.7} fill={theme.colors.pattern} />
            <Circle cx={60} cy={12} r={1.1} fill={theme.colors.pattern} />
            <Circle cx={38} cy={62} r={1.4} fill={theme.colors.pattern} />
            <Path d="M46 40 l7 -3.4 -2.4 8 -4.6 -4.6 z" fill={theme.colors.pattern} />
            <Path
              d="M18 50 q4 -7 8 0"
              stroke={theme.colors.pattern}
              strokeWidth={1.3}
              fill="none"
            />
            <Path
              d="M66 52 q3 -5 6 -1"
              stroke={theme.colors.pattern}
              strokeWidth={1.2}
              fill="none"
            />
          </Pattern>
        </Defs>
        <Rect width="100%" height="100%" fill="url(#tgDoodle)" />
      </Svg>
    </View>
  );
}
