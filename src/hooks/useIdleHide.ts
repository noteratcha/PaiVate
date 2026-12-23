import { useCallback, useEffect, useRef, useState } from 'react';
import { AccessibilityInfo } from 'react-native';

/** How long the bottom toolbar stays after the last touch. */
export const TOOLBAR_IDLE_MS = 3000;

export interface IdleHide {
  visible: boolean;
  /** Finger down: show. */
  onTouchStart: () => void;
  /** Finger up: start the countdown again. */
  onTouchEnd: () => void;
}

/**
 * True for a while after each touch. Stays true with a screen reader on,
 * whose users cannot bring a hidden bar back by touching the page.
 */
export function useIdleHide(idleMs: number = TOOLBAR_IDLE_MS): IdleHide {
  const [active, setActive] = useState(true);
  const [screenReader, setScreenReader] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const stop = useCallback(() => {
    if (timer.current) clearTimeout(timer.current);
    timer.current = null;
  }, []);

  const onTouchEnd = useCallback(() => {
    stop();
    timer.current = setTimeout(() => setActive(false), idleMs);
  }, [idleMs, stop]);

  const onTouchStart = useCallback(() => {
    setActive(true);
    // Also counts from here: a page that takes over the gesture may never
    // report the end of the touch.
    onTouchEnd();
  }, [onTouchEnd]);

  useEffect(() => {
    onTouchEnd();
    return stop;
  }, [onTouchEnd, stop]);

  useEffect(() => {
    let mounted = true;
    void AccessibilityInfo.isScreenReaderEnabled().then((on) => {
      if (mounted) setScreenReader(on);
    });
    const sub = AccessibilityInfo.addEventListener('screenReaderChanged', setScreenReader);
    return () => {
      mounted = false;
      sub.remove();
    };
  }, []);

  return { visible: active || screenReader, onTouchStart, onTouchEnd };
}
