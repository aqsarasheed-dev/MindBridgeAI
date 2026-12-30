import React, { useEffect } from 'react';

import {
  View,
  Pressable,
  StyleSheet,
} from 'react-native';

import type {
  BottomTabBarProps,
} from '@react-navigation/bottom-tabs';

import { Ionicons } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';

import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withTiming,
  FadeIn,
  FadeOut,
  ReduceMotion,
} from 'react-native-reanimated';

const icons: Record<
  string,
  keyof typeof Ionicons.glyphMap
> = {
  Home: 'home-outline',
  Mood: 'happy-outline',
  Journal: 'book-outline',
  Chat: 'chatbubbles-outline',
  Therapist: 'people-outline',
  Breathe: 'leaf-outline',
  Profile: 'person-outline',
};

interface TabProps {
  label: string;
  icon: keyof typeof Ionicons.glyphMap;
  focused: boolean;
  onPress: () => void;
  onLongPress: () => void;
}

function TabItem({
  label,
  icon,
  focused,
  onPress,
  onLongPress,
}: TabProps) {
  const progress = useSharedValue(focused ? 1 : 0);

  useEffect(() => {
    progress.value = withTiming(focused ? 1 : 0, {
      duration: 250,
      reduceMotion: ReduceMotion.System,
    });
  }, [focused, progress]);

  const animatedStyle = useAnimatedStyle(() => ({
    flex: 1 + progress.value * 1.5,
    backgroundColor:
      focused ? '#B2ADE2' : '#FFFFFF',
  }));

  return (
    <Animated.View style={[styles.tab, animatedStyle]}>
      <Pressable
        style={styles.tabButton}
        onPress={onPress}
        onLongPress={onLongPress}
        accessibilityRole="tab"
        accessibilityLabel={label}
        accessibilityState={{ selected: focused }}
      >
        <Ionicons
          name={icon}
          size={23}
          color="#050505"
        />

        {focused && (
          <Animated.Text
            numberOfLines={1}
            entering={FadeIn.duration(200)}
            exiting={FadeOut.duration(100)}
            style={styles.label}
          >
            {label}
          </Animated.Text>
        )}
      </Pressable>
    </Animated.View>
  );
}

export default function AnimatedTabBar({
  state,
  descriptors,
  navigation,
  insets,
}: BottomTabBarProps) {
  return (
    <View
      style={[
        styles.wrapper,
        { paddingBottom: Math.max(insets.bottom, 12) },
      ]}
    >
      <View style={styles.container}>
        {state.routes.map((route, index) => {
            if (route.name === 'Chat') {
  return null;
}
          const { options } = descriptors[route.key];
          const focused = state.index === index;

          const label =
            typeof options.tabBarLabel === 'string'
              ? options.tabBarLabel
              : options.title ?? route.name;

          const onPress = () => {
            const event = navigation.emit({
              type: 'tabPress',
              target: route.key,
              canPreventDefault: true,
            });

            if (!focused && !event.defaultPrevented) {
              void Haptics.selectionAsync().catch(() => {});

              navigation.navigate(
                route.name,
                route.params
              );
            }
          };

          return (
            <TabItem
              key={route.key}
              label={label}
              icon={icons[route.name] ?? 'ellipse-outline'}
              focused={focused}
              onPress={onPress}
              onLongPress={() => {
                navigation.emit({
                  type: 'tabLongPress',
                  target: route.key,
                });
              }}
            />
          );
        })}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    backgroundColor: '#EEEBE4',
    paddingHorizontal: 16,
    paddingTop: 8,
  },

  container: {
    flexDirection: 'row',
    backgroundColor: '#FFFFFF',
    borderRadius: 40,
    padding: 7,
    gap: 3,
    elevation: 5,
    shadowColor: '#000000',
    shadowOpacity: 0.08,
    shadowRadius: 15,
    shadowOffset: { width: 0, height: 4 },
  },

  tab: {
    borderRadius: 30,
    minWidth: 44,
    overflow: 'hidden',
  },

  tabButton: {
    minHeight: 52,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 5,
    gap: 6,
  },

  label: {
    flexShrink: 1,
    fontSize: 12,
    fontWeight: '700',
    color: '#050505',
  },
});