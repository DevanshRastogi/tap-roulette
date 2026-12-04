import Ionicons from '@expo/vector-icons/Ionicons';
import { Tabs } from 'expo-router/tabs';
import type { ComponentProps } from 'react';
import { ColorValue, StyleSheet, View } from 'react-native';

import { colors, ink, stroke } from '@/theme/colors';
import { fonts } from '@/theme/type';
import { stageTabBarStyle, tabBarStyle } from '@/ui/navigation';

type IconName = ComponentProps<typeof Ionicons>['name'];

/** Each tab owns a colour; the active one sits in an ink-outlined pill of it. */
function icon(name: IconName, outline: IconName, tint: string) {
  function TabIcon({ focused, color }: { focused: boolean; color: ColorValue }) {
    return (
      <View style={[styles.pill, focused && { backgroundColor: tint, borderColor: ink }]}>
        <Ionicons name={focused ? name : outline} color={focused ? ink : (color as string)} size={22} />
      </View>
    );
  }
  return TabIcon;
}

export default function TabLayout() {
  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: ink,
        tabBarInactiveTintColor: colors.textMuted,
        tabBarStyle,
        tabBarLabelStyle: { fontFamily: fonts.bodyBold, fontSize: 12, marginTop: 2 },
        sceneStyle: { backgroundColor: colors.bg },
      }}>
      <Tabs.Screen
        name="index"
        options={{
          title: 'Chooser',
          tabBarIcon: icon('finger-print', 'finger-print-outline', colors.accent),
          // The chooser is a dark, glowing stage; its bar goes dark with it.
          tabBarStyle: stageTabBarStyle,
          tabBarActiveTintColor: '#FFFFFF',
          tabBarInactiveTintColor: 'rgba(255,255,255,0.6)',
        }}
      />
      <Tabs.Screen
        name="wheel"
        options={{ title: 'Wheel', tabBarIcon: icon('pie-chart', 'pie-chart-outline', colors.yellow) }}
      />
      <Tabs.Screen
        name="games"
        options={{ title: 'Games', tabBarIcon: icon('dice', 'dice-outline', colors.mint) }}
      />
      <Tabs.Screen
        name="settings"
        options={{ title: 'Settings', tabBarIcon: icon('options', 'options-outline', colors.pink) }}
      />
    </Tabs>
  );
}

const styles = StyleSheet.create({
  pill: {
    width: 52,
    height: 30,
    borderRadius: 999,
    borderWidth: stroke,
    borderColor: 'transparent',
    alignItems: 'center',
    justifyContent: 'center',
  },
});
