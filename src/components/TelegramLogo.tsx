import React from 'react';
import Svg, { Circle, Defs, LinearGradient as SvgGradient, Path, Stop } from 'react-native-svg';

/** Telegram paper-plane logo drawn with SVG (no external asset needed). */
export function TelegramLogo({ size = 112 }: { size?: number }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 240 240">
      <Defs>
        <SvgGradient id="tgLogoGrad" x1="0" y1="0" x2="1" y2="1">
          <Stop offset="0" stopColor="#37AEE2" />
          <Stop offset="1" stopColor="#1E96C8" />
        </SvgGradient>
      </Defs>
      <Circle cx="120" cy="120" r="120" fill="url(#tgLogoGrad)" />
      <Path
        d="M52 119 L189 62 L164 179 L120 146 L101 173 L96 129 Z"
        fill="#FFFFFF"
      />
      <Path d="M52 119 L189 62 L120 146 L96 129 Z" fill="#D8ECF7" opacity={0.55} />
      <Path d="M96 129 L120 146 L101 173 L96 129 Z" fill="#C4DFEE" opacity={0.9} />
    </Svg>
  );
}
