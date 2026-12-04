export type TouchEvt =
  | { type: 'down' | 'move' | 'up'; id: string; x: number; y: number; pointerType: string }
  /** Every pointer still down, according to the OS (native safety net for lost touch-ends). */
  | { type: 'sync'; activeIds: string[] };

export type TouchListener = (e: TouchEvt) => void;
