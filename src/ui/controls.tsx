import { useEffect, type ReactNode } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import Animated, { Easing, useAnimatedStyle, useSharedValue, withTiming } from 'react-native-reanimated';

import { colors, ink, stroke } from '@/theme/colors';
import { fonts } from '@/theme/type';

const TRACK_W = 56;
const TRACK_H = 32;
const KNOB = 22;

/** On/off switch: ink-outlined track that fills with `onColor`, knob slides across. */
export function Toggle({
  value,
  onChange,
  label,
  onColor = colors.mint,
}: {
  value: boolean;
  onChange: (v: boolean) => void;
  label: string;
  onColor?: string;
}) {
  const t = useSharedValue(value ? 1 : 0);
  useEffect(() => {
    t.set(withTiming(value ? 1 : 0, { duration: 180, easing: Easing.out(Easing.cubic) }));
  }, [value, t]);
  const knob = useAnimatedStyle(() => ({ transform: [{ translateX: t.get() * (TRACK_W - KNOB - 10) }] }));

  return (
    <Pressable
      accessibilityRole="switch"
      accessibilityLabel={label}
      accessibilityState={{ checked: value }}
      onPress={() => onChange(!value)}
      hitSlop={8}
      style={[styles.track, { backgroundColor: value ? onColor : colors.surfaceRaised }]}>
      <Animated.View style={[styles.knob, knob]} />
    </Pressable>
  );
}

export function Segmented<T extends string>({
  options,
  value,
  onChange,
}: {
  options: { value: T; label: string }[];
  value: T;
  onChange: (v: T) => void;
}) {
  return (
    <View style={styles.segment}>
      {options.map((o, i) => {
        const active = o.value === value;
        return (
          <Pressable
            key={o.value}
            accessibilityRole="button"
            accessibilityState={{ selected: active }}
            onPress={() => onChange(o.value)}
            style={({ pressed }) => [
              styles.segmentItem,
              i > 0 && styles.segmentDivider,
              active && styles.segmentActive,
              pressed && !active && styles.segmentPressed,
            ]}>
            <Text style={[styles.segmentText, active && styles.segmentTextActive]} numberOfLines={1}>
              {o.label}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
}

export function Stepper({
  label,
  value,
  min,
  max,
  onChange,
}: {
  label: string;
  value: number;
  min: number;
  max: number;
  onChange: (v: number) => void;
}) {
  const btn = (sign: -1 | 1) => {
    const disabled = sign < 0 ? value <= min : value >= max;
    return (
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={`${sign < 0 ? 'Fewer' : 'More'} ${label.toLowerCase()}`}
        accessibilityState={{ disabled }}
        disabled={disabled}
        onPress={() => onChange(Math.min(max, Math.max(min, value + sign)))}
        style={({ pressed }) => [styles.stepBtn, pressed && styles.segmentPressed, disabled && styles.stepDisabled]}>
        <Text style={styles.stepText}>{sign < 0 ? '−' : '+'}</Text>
      </Pressable>
    );
  };
  return (
    <View style={styles.row}>
      <Text style={styles.rowLabel}>{label}</Text>
      <View style={styles.stepper}>
        {btn(-1)}
        <Text style={styles.stepValue} accessibilityLiveRegion="polite">
          {value}
        </Text>
        {btn(1)}
      </View>
    </View>
  );
}

/** A settings-style row: label on the left, a control on the right. */
export function Row({ label, children, last }: { label: string; children: ReactNode; last?: boolean }) {
  return (
    <View style={[styles.row, !last && styles.rowRule]}>
      <Text style={styles.rowLabel}>{label}</Text>
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  track: {
    width: TRACK_W,
    height: TRACK_H,
    borderRadius: TRACK_H,
    borderWidth: stroke,
    borderColor: ink,
    justifyContent: 'center',
    paddingHorizontal: 3,
  },
  knob: {
    width: KNOB,
    height: KNOB,
    borderRadius: KNOB,
    backgroundColor: colors.surface,
    borderWidth: stroke,
    borderColor: ink,
  },
  segment: {
    flexDirection: 'row',
    borderRadius: 14,
    borderWidth: stroke,
    borderColor: ink,
    overflow: 'hidden',
    backgroundColor: colors.surface,
  },
  segmentItem: { flex: 1, minHeight: 46, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 4 },
  segmentDivider: { borderLeftWidth: stroke, borderLeftColor: ink },
  segmentActive: { backgroundColor: ink },
  segmentPressed: { backgroundColor: colors.surfaceRaised },
  segmentText: { fontFamily: fonts.bodyBold, color: ink, fontSize: 15 },
  segmentTextActive: { color: colors.bg },
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    minHeight: 56,
    gap: 12,
  },
  rowRule: { borderBottomWidth: 1.5, borderBottomColor: colors.hairline },
  rowLabel: { fontFamily: fonts.bodyMedium, color: colors.text, fontSize: 16, flexShrink: 1 },
  stepper: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  stepBtn: {
    width: 44,
    height: 44,
    borderRadius: 12,
    borderWidth: stroke,
    borderColor: ink,
    backgroundColor: colors.surface,
    alignItems: 'center',
    justifyContent: 'center',
  },
  stepDisabled: { opacity: 0.35 },
  stepText: { fontFamily: fonts.bodyBold, color: ink, fontSize: 22, lineHeight: 26 },
  stepValue: { fontFamily: fonts.display, color: ink, fontSize: 20, minWidth: 28, textAlign: 'center' },
});
