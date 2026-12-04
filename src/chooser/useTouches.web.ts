// Browser (Windows PC, phone browsers): DOM pointer events. One stream covers mouse, pen and
// every finger on a touchscreen, each with its own pointerId.
import { useEffect, useLayoutEffect, useRef } from 'react';
import type { ComponentRef } from 'react';
import type { View } from 'react-native';

import type { TouchListener } from './touchTypes';

export function useTouches(listener: TouchListener) {
  const ref = useRef<ComponentRef<typeof View>>(null);
  const latest = useRef(listener);
  useLayoutEffect(() => {
    latest.current = listener;
  });

  useEffect(() => {
    const el = ref.current as unknown as HTMLElement | null;
    if (!el) return;

    // Stop the browser from scrolling, zooming, selecting text or opening menus mid-game.
    el.style.touchAction = 'none';
    el.style.userSelect = 'none';
    (el.style as unknown as Record<string, string>).webkitUserSelect = 'none';
    (el.style as unknown as Record<string, string>).webkitTouchCallout = 'none';
    const prevOverscroll = document.body.style.overscrollBehavior;
    document.body.style.overscrollBehavior = 'none';

    const point = (e: PointerEvent) => {
      const r = el.getBoundingClientRect();
      return { x: e.clientX - r.left, y: e.clientY - r.top };
    };
    const onDown = (e: PointerEvent) => {
      if (e.button > 0) return; // ignore right/middle clicks
      e.preventDefault();
      // Keep receiving this pointer's events even if it slides off the element.
      try {
        el.setPointerCapture(e.pointerId);
      } catch {}
      latest.current({ type: 'down', id: String(e.pointerId), pointerType: e.pointerType, ...point(e) });
    };
    const onMove = (e: PointerEvent) => {
      latest.current({ type: 'move', id: String(e.pointerId), pointerType: e.pointerType, ...point(e) });
    };
    const onUp = (e: PointerEvent) => {
      latest.current({ type: 'up', id: String(e.pointerId), pointerType: e.pointerType, ...point(e) });
    };
    const block = (e: Event) => e.preventDefault();

    el.addEventListener('pointerdown', onDown);
    el.addEventListener('pointermove', onMove);
    el.addEventListener('pointerup', onUp);
    el.addEventListener('pointercancel', onUp);
    el.addEventListener('contextmenu', block);
    // Safari: stop pinch-zoom gestures.
    el.addEventListener('gesturestart', block);
    return () => {
      el.removeEventListener('pointerdown', onDown);
      el.removeEventListener('pointermove', onMove);
      el.removeEventListener('pointerup', onUp);
      el.removeEventListener('pointercancel', onUp);
      el.removeEventListener('contextmenu', block);
      el.removeEventListener('gesturestart', block);
      document.body.style.overscrollBehavior = prevOverscroll;
    };
  }, []);

  return { ref, handlers: {} };
}
