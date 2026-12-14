import type { AccentKey, Appearance, ThemeMode } from '@/types';

export const ACCENTS: { key: AccentKey; name: string; color: string }[] = [
  { key: 'blue', name: 'Blue', color: '#3390EC' },
  { key: 'green', name: 'Green', color: '#3FAE6A' },
  { key: 'purple', name: 'Purple', color: '#8774E1' },
  { key: 'orange', name: 'Orange', color: '#F0743B' },
  { key: 'pink', name: 'Pink', color: '#E8588D' },
];

export function accentColor(key: AccentKey): string {
  return (ACCENTS.find((a) => a.key === key) ?? ACCENTS[0]).color;
}

export function mix(hexA: string, hexB: string, weightB: number): string {
  const a = hexA.replace('#', '');
  const b = hexB.replace('#', '');
  const parse = (h: string) => [
    parseInt(h.slice(0, 2), 16),
    parseInt(h.slice(2, 4), 16),
    parseInt(h.slice(4, 6), 16),
  ];
  const [r1, g1, b1] = parse(a);
  const [r2, g2, b2] = parse(b);
  const c = (x: number, y: number) =>
    Math.round(x + (y - x) * weightB)
      .toString(16)
      .padStart(2, '0');
  return `#${c(r1, r2)}${c(g1, g2)}${c(b1, b2)}`;
}

export function withAlpha(hex: string, alpha: number): string {
  const h = hex.replace('#', '');
  return `rgba(${parseInt(h.slice(0, 2), 16)}, ${parseInt(h.slice(2, 4), 16)}, ${parseInt(
    h.slice(4, 6),
    16,
  )}, ${alpha})`;
}

export interface Theme {
  mode: ThemeMode;
  isDark: boolean;
  accentKey: AccentKey;
  accent: string;
  textScale: number;
  colors: {
    bg: string;
    bar: string;
    surface: string;
    surfaceAlt: string;
    surfacePressed: string;
    surfaceHover: string;
    searchBg: string;
    text: string;
    textSecondary: string;
    textTertiary: string;
    divider: string;
    accent: string;
    accentSoft: string;
    accentBorder: string;
    bubbleOut: string;
    bubbleIn: string;
    bubbleText: string;
    bubbleMeta: string;
    chatTop: string;
    chatBottom: string;
    pattern: string;
    online: string;
    danger: string;
    badge: string;
    badgeText: string;
    overlay: string;
    switchTrackOff: string;
    tabInactive: string;
    bubbleShadow: string;
  };
  nameColors: string[];
}

const DARK_NAMES = ['#F09080', '#E5B45C', '#7CC98D', '#6FB6E8', '#A995E8', '#E88BC2', '#63C7B9'];
const LIGHT_NAMES = ['#C75B4D', '#B37A1E', '#3E8E4E', '#2C7FB8', '#7B5BB5', '#C24A8A', '#257F74'];

export function createTheme(appearance: Appearance): Theme {
  const isDark = appearance.mode === 'dark';
  const accent = accentColor(appearance.accent);
  const bg = isDark ? '#1C1C1C' : '#FFFFFF';
  const bar = isDark ? '#1C1C1C' : '#FFFFFF';

  return {
    mode: appearance.mode,
    isDark,
    accentKey: appearance.accent,
    accent,
    textScale: appearance.textScale,
    nameColors: isDark ? DARK_NAMES : LIGHT_NAMES,
    colors: {
      bg,
      bar,
      surface: isDark ? '#2A2A2A' : '#F4F4F5',
      surfaceAlt: isDark ? '#232323' : '#F7F8FA',
      surfacePressed: isDark ? '#333333' : '#ECEDEF',
      surfaceHover: isDark ? '#252525' : '#F4F6F8',
      searchBg: isDark ? '#2C2C2C' : '#F1F2F4',
      text: isDark ? '#FFFFFF' : '#0F0F0F',
      textSecondary: isDark ? '#9E9E9E' : '#707579',
      textTertiary: isDark ? '#6F6F6F' : '#A2ACB4',
      divider: isDark ? '#2E2E2E' : '#E9EBED',
      accent,
      accentSoft: mix(accent, bg, isDark ? 0.82 : 0.88),
      accentBorder: mix(accent, bg, isDark ? 0.55 : 0.6),
      bubbleOut: isDark ? mix(accent, '#1E1E1E', 0.45) : mix(accent, '#FFFFFF', 0.9),
      bubbleIn: isDark ? '#212121' : '#FFFFFF',
      bubbleText: isDark ? '#FFFFFF' : '#0F0F0F',
      bubbleMeta: isDark ? 'rgba(255,255,255,0.55)' : '#7E929F',
      chatTop: isDark ? '#161A1D' : '#EDF2F5',
      chatBottom: isDark ? '#0A0D0F' : '#DCE6EC',
      pattern: isDark ? 'rgba(255,255,255,0.045)' : 'rgba(51,144,236,0.055)',
      online: '#4CCB5A',
      danger: '#E5484D',
      badge: accent,
      badgeText: '#FFFFFF',
      overlay: 'rgba(0,0,0,0.48)',
      switchTrackOff: isDark ? '#4A4A4A' : '#D9DDE3',
      tabInactive: isDark ? '#8A8A8A' : '#8A9299',
      bubbleShadow: isDark ? 'transparent' : 'rgba(16,35,47,0.10)',
    },
  };
}
