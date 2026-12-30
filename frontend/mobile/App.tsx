import React, { useCallback, useState } from 'react';

import {
  View,
  ActivityIndicator,
  StyleSheet,
  Text,
} from 'react-native';

import {
  NavigationContainer,
  DefaultTheme,
} from '@react-navigation/native';

import {
  SafeAreaProvider,
} from 'react-native-safe-area-context';

import {
  AuthProvider,
  useAuth,
} from './src/context/AuthContext';

import AuthNavigator from './src/navigation/AuthNavigator';
import AppNavigator from './src/navigation/AppNavigator';
import SplashScreen from './src/screens/SplashScreen';
import BrandLogo from './src/components/BrandLogo';

import { COLORS } from './src/constants/color';

const navigationTheme = {
  ...DefaultTheme,
  colors: {
    ...DefaultTheme.colors,
    primary: COLORS.primary,
    background: COLORS.background,
    card: COLORS.card,
    text: COLORS.text,
    border: COLORS.border,
  },
};

// RootNavigator is a function, not a separate file.
function RootNavigator() {
  const { session, initializing } = useAuth();

  const [splashFinished, setSplashFinished] =
    useState(false);

  const handleSplashFinish = useCallback(() => {
    console.log('Splash finished');
    setSplashFinished(true);
  }, []);

  // Always show splash when the app starts.
  if (!splashFinished) {
    return (
      <SplashScreen onFinish={handleSplashFinish} />
    );
  }

  // Wait for authentication initialization.
  if (initializing) {
    return (
      <View style={styles.loader}>
        <BrandLogo size={100} />

        <Text style={styles.brand}>
          MindBridge AI
        </Text>

        <ActivityIndicator
          size="small"
          color="#655B96"
          style={styles.indicator}
        />

        <Text style={styles.loadingText}>
          Preparing your wellness space...
        </Text>
      </View>
    );
  }

  // Select navigator based on authentication.
  return session ? (
    <AppNavigator key="authenticated" />
  ) : (
    <AuthNavigator key="guest" />
  );
}

export default function App() {
  console.log('MindBridge App.tsx loaded');

  return (
    <SafeAreaProvider>
      <AuthProvider>
        <NavigationContainer theme={navigationTheme}>
          <RootNavigator />
        </NavigationContainer>
      </AuthProvider>
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  loader: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#EEEBE4',
  },

  brand: {
    fontSize: 30,
    fontWeight: '800',
    color: '#050505',
    marginTop: 24,
  },

  indicator: {
    marginTop: 24,
  },

  loadingText: {
    fontSize: 14,
    color: '#4E545A',
    marginTop: 12,
  },
});