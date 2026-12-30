import React, { useEffect, useRef } from 'react';

import {
  Animated,
  StyleSheet,
  View,
} from 'react-native';

import { StatusBar } from 'expo-status-bar';
import BrandLogo from '../components/BrandLogo';

interface Props {
  onFinish: () => void;
}

export default function SplashScreen({ onFinish }: Props) {
  const logoScale = useRef(new Animated.Value(0.6)).current;
  const logoOpacity = useRef(new Animated.Value(0)).current;
  const titleOpacity = useRef(new Animated.Value(0)).current;
  const sloganOpacity = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    console.log('MindBridge splash mounted');

    const animation = Animated.sequence([
      Animated.parallel([
        Animated.timing(logoScale, {
          toValue: 1,
          duration: 800,
          useNativeDriver: true,
        }),

        Animated.timing(logoOpacity, {
          toValue: 1,
          duration: 800,
          useNativeDriver: true,
        }),
      ]),

      Animated.timing(titleOpacity, {
        toValue: 1,
        duration: 500,
        useNativeDriver: true,
      }),

      Animated.timing(sloganOpacity, {
        toValue: 1,
        duration: 600,
        useNativeDriver: true,
      }),

      Animated.delay(1000),
    ]);

    animation.start(({ finished }) => {
      if (finished) {
        console.log('Splash animation finished');
        onFinish();
      }
    });

    return () => animation.stop();
  }, [
    logoScale,
    logoOpacity,
    titleOpacity,
    sloganOpacity,
    onFinish,
  ]);

  return (
    <View style={styles.container}>
      <StatusBar style="dark" />

      <View style={styles.circle} />

      <Animated.View
        style={{
          opacity: logoOpacity,
          transform: [{ scale: logoScale }],
        }}
      >
        <BrandLogo size={130} />
      </Animated.View>

      <Animated.Text
        style={[
          styles.title,
          { opacity: titleOpacity },
        ]}
      >
        MindBridge AI
      </Animated.Text>

      <Animated.Text
        style={[
          styles.slogan,
          { opacity: sloganOpacity },
        ]}
      >
        Bridging minds. Building better days.
      </Animated.Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#EEEBE4',
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 24,
  },

  circle: {
    position: 'absolute',
    width: 280,
    height: 280,
    borderRadius: 140,
    backgroundColor: '#E4DFEA',
  },

  title: {
    fontSize: 36,
    fontWeight: '800',
    letterSpacing: -1.5,
    color: '#050505',
    marginTop: 30,
    textAlign: 'center',
  },

  slogan: {
    fontSize: 15,
    lineHeight: 24,
    color: '#4E545A',
    textAlign: 'center',
    marginTop: 12,
  },
});