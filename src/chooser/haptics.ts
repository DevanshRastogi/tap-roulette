import * as Haptics from 'expo-haptics';
import { Platform } from 'react-native';

// Vibration on phones. Silently does nothing in the browser or if the device can't.
const supported = Platform.OS === 'ios' || Platform.OS === 'android';

export const haptic = {
  tap(enabled: boolean) {
    if (supported && enabled) Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {});
  },
  tick(enabled: boolean) {
    if (supported && enabled) Haptics.selectionAsync().catch(() => {});
  },
  pick(enabled: boolean) {
    if (supported && enabled) Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Heavy).catch(() => {});
  },
  win(enabled: boolean) {
    if (supported && enabled)
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {});
  },
};
