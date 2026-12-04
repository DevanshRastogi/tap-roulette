// iOS / Android: React Native's multi-touch events on a full-screen View.
import { useLayoutEffect, useMemo, useRef } from 'react';
import type { ComponentRef } from 'react';
import type { GestureResponderEvent, View } from 'react-native';

import type { TouchListener } from './touchTypes';

export function useTouches(listener: TouchListener) {
  const ref = useRef<ComponentRef<typeof View>>(null);
  const latest = useRef(listener);
  useLayoutEffect(() => {
    latest.current = listener;
  });

  const handlers = useMemo(() => {
    const emit = (type: 'down' | 'move' | 'up', e: GestureResponderEvent) => {
      for (const t of e.nativeEvent.changedTouches) {
        // The surface fills the screen from (0, 0), so page coordinates are surface coordinates.
        latest.current({
          type,
          id: String(t.identifier),
          x: t.pageX,
          y: t.pageY,
          pointerType: 'touch',
        });
      }
    };
    const sync = (e: GestureResponderEvent) => {
      latest.current({
        type: 'sync',
        activeIds: e.nativeEvent.touches.map((t) => String(t.identifier)),
      });
    };
    return {
      onTouchStart: (e: GestureResponderEvent) => emit('down', e),
      onTouchMove: (e: GestureResponderEvent) => emit('move', e),
      onTouchEnd: (e: GestureResponderEvent) => {
        emit('up', e);
        sync(e);
      },
      onTouchCancel: (e: GestureResponderEvent) => {
        emit('up', e);
        sync(e);
      },
    };
  }, []);

  return { ref, handlers };
}
