// App settings + question history, saved on the device (AsyncStorage = localStorage on web).
import AsyncStorage from '@react-native-async-storage/async-storage';
import { createContext, ReactNode, useCallback, useContext, useEffect, useMemo, useState } from 'react';

import type { JoinMode, PickConfig, PickType } from '@/chooser/chooserMachine';
import { CATEGORIES, CategoryId } from '@/questions/categories';
import type { WheelDef } from '@/games/wheel/presets';
import type { DeckHistory } from '@/questions/deck';

export interface Settings {
  mode: JoinMode;
  pickType: PickType;
  winners: number;
  teams: number;
  haptics: boolean;
  categories: Record<CategoryId, boolean>;
  /** The group confirmed everyone is 18+. Required before Spicy cards can appear. */
  adultConfirmed: boolean;
}

export const DEFAULT_SETTINGS: Settings = {
  mode: 'hold',
  pickType: 'single',
  winners: 2,
  teams: 2,
  haptics: true,
  categories: Object.fromEntries(CATEGORIES.map((c) => [c.id, c.defaultOn])) as Record<CategoryId, boolean>,
  adultConfirmed: false,
};

const SETTINGS_KEY = 'tapRoulette.settings.v1';
const HISTORY_KEY = 'tapRoulette.deckHistory.v1';
const WHEELS_KEY = 'tapRoulette.customWheels.v1';

interface StoreValue {
  ready: boolean;
  settings: Settings;
  update: (patch: Partial<Settings>) => void;
  history: DeckHistory;
  setHistory: (h: DeckHistory) => void;
  pickConfig: PickConfig;
  /** Wheels the player created or copied. */
  customWheels: WheelDef[];
  saveWheel: (w: WheelDef) => void;
  deleteWheel: (id: string) => void;
}

const StoreContext = createContext<StoreValue | null>(null);

async function load<T>(key: string): Promise<T | null> {
  try {
    const raw = await AsyncStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : null;
  } catch {
    return null;
  }
}

function save(key: string, value: unknown) {
  AsyncStorage.setItem(key, JSON.stringify(value)).catch(() => {});
}

export function StoreProvider({ children }: { children: ReactNode }) {
  const [ready, setReady] = useState(false);
  const [settings, setSettings] = useState<Settings>(DEFAULT_SETTINGS);
  const [history, setHistoryState] = useState<DeckHistory>({});
  const [customWheels, setCustomWheels] = useState<WheelDef[]>([]);

  useEffect(() => {
    let alive = true;
    Promise.all([
      load<Partial<Settings>>(SETTINGS_KEY),
      load<DeckHistory>(HISTORY_KEY),
      load<WheelDef[]>(WHEELS_KEY),
    ]).then(([s, h, w]) => {
      if (!alive) return;
      if (s) {
        // Merge so new settings/categories added in later versions get their defaults.
        setSettings({
          ...DEFAULT_SETTINGS,
          ...s,
          categories: { ...DEFAULT_SETTINGS.categories, ...(s.categories ?? {}) },
        });
      }
      if (h) setHistoryState(h);
      if (Array.isArray(w)) setCustomWheels(w);
      setReady(true);
    });
    return () => {
      alive = false;
    };
  }, []);

  const update = useCallback((patch: Partial<Settings>) => {
    setSettings((prev) => {
      const next = { ...prev, ...patch };
      save(SETTINGS_KEY, next);
      return next;
    });
  }, []);

  const setHistory = useCallback((h: DeckHistory) => {
    setHistoryState(h);
    save(HISTORY_KEY, h);
  }, []);

  const saveWheel = useCallback((wheel: WheelDef) => {
    setCustomWheels((prev) => {
      const custom: WheelDef = { ...wheel, category: 'mine', builtIn: false };
      const next = prev.some((w) => w.id === wheel.id)
        ? prev.map((w) => (w.id === wheel.id ? custom : w))
        : [custom, ...prev];
      save(WHEELS_KEY, next);
      return next;
    });
  }, []);

  const deleteWheel = useCallback((id: string) => {
    setCustomWheels((prev) => {
      const next = prev.filter((w) => w.id !== id);
      save(WHEELS_KEY, next);
      return next;
    });
  }, []);

  const pickConfig = useMemo<PickConfig>(
    () => ({ mode: settings.mode, type: settings.pickType, winners: settings.winners, teams: settings.teams }),
    [settings.mode, settings.pickType, settings.winners, settings.teams],
  );

  const value = useMemo(
    () => ({ ready, settings, update, history, setHistory, pickConfig, customWheels, saveWheel, deleteWheel }),
    [ready, settings, update, history, setHistory, pickConfig, customWheels, saveWheel, deleteWheel],
  );

  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>;
}

export function useStore(): StoreValue {
  const v = useContext(StoreContext);
  if (!v) throw new Error('useStore must be used inside <StoreProvider>');
  return v;
}
