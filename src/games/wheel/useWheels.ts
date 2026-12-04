import { useMemo } from 'react';

import { useStore } from '@/settings/store';

import { PRESET_WHEELS, WheelDef } from './presets';

/** Every wheel the group can see right now: their own first, adult wheels only once unlocked. */
export function useWheels(): { wheels: WheelDef[]; find: (id: string) => WheelDef | undefined } {
  const { customWheels, settings } = useStore();
  return useMemo(() => {
    const wheels = [
      ...customWheels,
      ...PRESET_WHEELS.filter((w) => w.category !== 'spicy' || settings.adultConfirmed),
    ];
    return { wheels, find: (id: string) => wheels.find((w) => w.id === id) };
  }, [customWheels, settings.adultConfirmed]);
}
