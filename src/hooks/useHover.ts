import { useCallback, useState } from 'react';

/**
 * Hover state for web rows and buttons. React Native Web maps the Pressable
 * `onHoverIn` / `onHoverOut` props to pointer events, so the same component
 * still works on iOS and Android where hover never fires.
 */
export function useHover() {
  const [hovered, setHovered] = useState(false);
  const onHoverIn = useCallback(() => setHovered(true), []);
  const onHoverOut = useCallback(() => setHovered(false), []);
  return { hovered, onHoverIn, onHoverOut };
}
