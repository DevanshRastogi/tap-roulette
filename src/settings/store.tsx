// App settings + question history, saved on the device (AsyncStorage = localStorage on web).
import AsyncStorage from '@react-native-async-storage/async-storage';
import { createContext, ReactNode, useCallback, useContext, useEffect, useMemo, useState } from 'react';

import type { JoinMode, PickConfig, PickType } from '@/chooser/chooserMachine';
import { CATEGORIES, CategoryId } from '@/questions/categories';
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

interface StoreValue {
  ready: boolean;
  settings: Settings;
  update: (patch: Partial<Settings>) => void;
  history: DeckHistory;
  setHistory: (h: DeckHistory) => void;
  pickConfig: PickConfig;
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

  useEffect(() => {
    let alive = true;
    Promise.all([load<Partial<Settings>>(SETTINGS_KEY), load<DeckHistory>(HISTORY_KEY)]).then(([s, h]) => {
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

  const pickConfig = useMemo<PickConfig>(
    () => ({ mode: settings.mode, type: settings.pickType, winners: settings.winners, teams: settings.teams }),
    [settings.mode, settings.pickType, settings.winners, settings.teams],
  );

  const value = useMemo(
    () => ({ ready, settings, update, history, setHistory, pickConfig }),
    [ready, settings, update, history, setHistory, pickConfig],
  );

  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>;
}

export function useStore(): StoreValue {
  const v = useContext(StoreContext);
  if (!v) throw new Error('useStore must be used inside <StoreProvider>');
  return v;
}
