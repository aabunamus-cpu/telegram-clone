import { Platform, useWindowDimensions } from 'react-native';

/** Width at which we switch from the mobile layout to the Telegram Web-style layout. */
export const DESKTOP_BREAKPOINT = 768;

/** Maximum width of the chat list column on desktop, matching Telegram Web/Desktop. */
export const SIDEBAR_WIDTH = 420;

/** True when running on the web in a wide window (Telegram Web-style split view). */
export function useIsDesktop(): boolean {
  const { width } = useWindowDimensions();
  return Platform.OS === 'web' && width >= DESKTOP_BREAKPOINT;
}

/** Chat list column width for the current window, capped at {@link SIDEBAR_WIDTH}. */
export function useSidebarWidth(): number {
  const { width } = useWindowDimensions();
  return Math.min(SIDEBAR_WIDTH, Math.round(width * 0.42));
}
