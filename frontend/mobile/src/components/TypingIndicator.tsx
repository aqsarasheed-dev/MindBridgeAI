import React, {
  useEffect,
  useRef,
} from 'react';

import {
  View,
  Animated,
  StyleSheet,
  AccessibilityInfo,
} from 'react-native';

import BrandLogo from './BrandLogo';

export default function TypingIndicator() {
  const dots = useRef([
    new Animated.Value(0),
    new Animated.Value(0),
    new Animated.Value(0),
  ]).current;

  useEffect(() => {
    let active = true;

    let animation:
      Animated.CompositeAnimation | undefined;

    AccessibilityInfo.isReduceMotionEnabled()
      .then(reduced => {
        if (!active || reduced) return;

        animation = Animated.loop(
          Animated.stagger(
            150,
            dots.map(dot =>
              Animated.sequence([
                Animated.timing(dot, {
                  toValue: -6,
                  duration: 250,
                  useNativeDriver: true,
                  isInteraction: false,
                }),
                Animated.timing(dot, {
                  toValue: 0,
                  duration: 250,
                  useNativeDriver: true,
                  isInteraction: false,
                }),
              ])
            )
          )
        );

        animation.start();
      })
      .catch(() => {});

    return () => {
      active = false;
      animation?.stop();
    };
  }, [dots]);

  return (
    <View
      style={styles.container}
      accessibilityLabel="Preparing a response"
    >
      <BrandLogo size={36} />

      <View style={styles.bubble}>
        {dots.map((dot, index) => (
          <Animated.View
            key={index}
            style={[
              styles.dot,
              {
                transform: [
                  { translateY: dot },
                ],
              },
            ]}
          />
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 18,
  },

  bubble: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    padding: 17,
    backgroundColor: '#FAF9F6',
    borderRadius: 20,
  },

  dot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: '#655B96',
  },
});