import { LinearGradient } from 'expo-linear-gradient';
import { Stack, usePathname, useRouter, useSegments } from 'expo-router';
import React, { useEffect } from 'react';
import { Platform, StyleSheet, View, useWindowDimensions } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { Toast } from '@/components/Toast';
import { useIsDesktop } from '@/hooks/useIsDesktop';
import { AppProvider, useApp } from '@/store/AppStore';

const PUBLIC_ROUTES = new Set(['', 'index', 'phone', 'verify']);

/** Routes that use the full-width Telegram Web layout (chat list + conversation). */
const WIDE_ROUTES = new Set(['chats', 'chat', 'group', 'channel']);
/** Sign-in flow: a medium panel, like a web login card. */
const AUTH_ROUTES = new Set(['', 'index', 'phone', 'verify']);

/**
 * Keeps signed-out users on the welcome/phone/verify flow. Without it, a deep
 * link (for example /chats on web) would open the app shell with an empty
 * session instead of the sign-in screen.
 */
function AuthGuard() {
  const { state } = useApp();
  const segments = useSegments();
  const router = useRouter();

  useEffect(() => {
    const first = segments[0] ?? '';
    if (!state.signedIn && !PUBLIC_ROUTES.has(first)) {
      router.replace('/');
    }
  }, [router, segments, state.signedIn]);

  return null;
}

/**
 * Small global stylesheet for the web build. React Native Web covers layout,
 * but the document itself still needs font smoothing, a pointer cursor on
 * pressables, tidy scrollbars and consistent text selection colour.
 */
const WEB_CSS = `
html, body, #root { height: 100%; }
body {
  margin: 0;
  overscroll-behavior: none;
  background-color: #dbe6ef;
  -webkit-font-smoothing: antialiased;
  -moz-osx-font-smoothing: grayscale;
  text-rendering: optimizeLegibility;
}
* { -webkit-tap-highlight-color: transparent; }
::selection { background: rgba(51, 144, 236, 0.24); }
[role='button'], [role='link'], a, button, summary, label[for] { cursor: pointer; }
[role='button'][aria-disabled='true'] { cursor: default; }
input, textarea { outline: none; }
::-webkit-scrollbar { width: 8px; height: 8px; }
::-webkit-scrollbar-track { background: transparent; }
::-webkit-scrollbar-thumb { background: rgba(15, 35, 50, 0.18); border-radius: 999px; }
::-webkit-scrollbar-thumb:hover { background: rgba(15, 35, 50, 0.3); }
@media (prefers-reduced-motion: reduce) {
  *, *::before, *::after { animation-duration: 0.001ms !important; transition-duration: 0.001ms !important; }
}
`;

function WebGlobalStyles() {
  useEffect(() => {
    if (Platform.OS !== 'web' || typeof document === 'undefined') return;
    if (document.getElementById('tg-web-globals')) return;
    const style = document.createElement('style');
    style.id = 'tg-web-globals';
    style.textContent = WEB_CSS;
    document.head.appendChild(style);
  }, []);
  return null;
}

function Navigator() {
  const { theme } = useApp();
  const isDesktop = useIsDesktop();
  const pathname = usePathname();
  const { width } = useWindowDimensions();

  const segment = pathname.split('/').filter(Boolean)[0] ?? 'index';
  const isWide = WIDE_ROUTES.has(segment);
  const isAuth = AUTH_ROUTES.has(segment);

  // The app window: full width for chat screens, a focused panel for forms and
  // settings, a medium card for the sign-in flow. On phones it stays full-bleed.
  const maxFrameWidth = isWide ? 1560 : isAuth ? 560 : 900;
  const frameWidth = Math.min(maxFrameWidth, width - 32);
  const showFrame = isDesktop;

  const stack = (
    <Stack
      screenOptions={{
        headerShown: false,
        contentStyle: { backgroundColor: theme.colors.bg },
        animation: 'slide_from_right',
        animationDuration: 220,
      }}
    />
  );

  return (
    <View
      style={[
        styles.root,
        { backgroundColor: theme.isDark ? '#0C1218' : '#DCE7F0' },
      ]}
    >
      <WebGlobalStyles />
      <AuthGuard />
      {showFrame ? (
        <>
          <LinearGradient
            colors={
              theme.isDark
                ? ['#0B1116', '#152231', '#0D151C']
                : ['#E9F1F7', '#CFE0EE', '#E3ECF4']
            }
            start={{ x: 0.1, y: 0 }}
            end={{ x: 0.9, y: 1 }}
            style={StyleSheet.absoluteFill}
          />
          <View style={styles.frameArea}>
            <View
              style={[
                styles.frame,
                {
                  width: frameWidth,
                  backgroundColor: theme.colors.bg,
                  borderColor: theme.isDark ? 'rgba(255,255,255,0.07)' : 'rgba(15,42,66,0.08)',
                  shadowColor: theme.isDark ? '#000000' : '#12314A',
                },
              ]}
            >
              {stack}
            </View>
          </View>
        </>
      ) : (
        stack
      )}
      <Toast />
    </View>
  );
}

export default function RootLayout() {
  return (
    <SafeAreaProvider>
      <AppProvider>
        <Navigator />
      </AppProvider>
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  frameArea: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 18,
    paddingHorizontal: 16,
  },
  frame: {
    flex: 1,
    maxHeight: '100%',
    borderRadius: 14,
    borderWidth: StyleSheet.hairlineWidth,
    overflow: 'hidden',
    boxShadow: '0 18px 38px rgba(15, 40, 62, 0.24)',
  },
});
