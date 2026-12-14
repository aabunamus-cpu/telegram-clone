import { useRouter, type Href } from 'expo-router';
import { useCallback } from 'react';

/**
 * Back navigation that also works when the screen was opened directly (page
 * reload or deep link) and there is no in-app history to go back to. In that
 * case we replace the current screen with `fallback` so the arrow always does
 * something sensible instead of being a dead button.
 */
export function useGoBack(fallback: Href = '/chats') {
  const router = useRouter();

  return useCallback(() => {
    if (router.canGoBack()) router.back();
    else router.replace(fallback);
  }, [fallback, router]);
}
