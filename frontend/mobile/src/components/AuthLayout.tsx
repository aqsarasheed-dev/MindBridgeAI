import React, { ReactNode } from 'react';

import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  KeyboardAvoidingView,
  Platform,
  TouchableOpacity,
} from 'react-native';

import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { StatusBar } from 'expo-status-bar';
import { COLORS } from '../constants/color';

interface AuthLayoutProps {
  title: string;
  subtitle: string;
  onBack: () => void;
  children: ReactNode;
}

export default function AuthLayout({
  title,
  subtitle,
  onBack,
  children,
}: AuthLayoutProps) {
  return (
    <SafeAreaView style={styles.safe}>
      <StatusBar style="dark" />

      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <ScrollView
          contentContainerStyle={styles.container}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          <TouchableOpacity
            style={styles.backButton}
            onPress={onBack}
            accessibilityRole="button"
            accessibilityLabel="Go back"
          >
            <Ionicons
              name="arrow-back"
              size={23}
              color={COLORS.text}
            />
          </TouchableOpacity>

          <View style={styles.hero}>
            <View style={styles.decorativeCircleOne} />
            <View style={styles.decorativeCircleTwo} />

            <View style={styles.logoCircle}>
              <Ionicons
                name="heart-half-outline"
                size={48}
                color={COLORS.primary}
              />
            </View>

            <Text style={styles.brand}>MindBridge AI</Text>
          </View>

          <Text style={styles.title}>{title}</Text>
          <Text style={styles.subtitle}>{subtitle}</Text>

          {children}

          <View style={styles.footer}>
            <Ionicons
              name="shield-checkmark-outline"
              size={16}
              color={COLORS.textLight}
            />

            <Text style={styles.footerText}>
              Your wellness journey starts here
            </Text>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: COLORS.background,
  },

  flex: {
    flex: 1,
  },

  container: {
    flexGrow: 1,
    paddingHorizontal: 24,
    paddingTop: 12,
    paddingBottom: 28,
  },

  backButton: {
    width: 46,
    height: 46,
    borderRadius: 23,
    backgroundColor: COLORS.card,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: COLORS.border,
    marginBottom: 20,
  },

  hero: {
    height: 155,
    backgroundColor: COLORS.primaryLight,
    borderRadius: 28,
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
    marginBottom: 28,
  },

  logoCircle: {
    width: 82,
    height: 82,
    borderRadius: 41,
    backgroundColor: '#FFFFFF',
    alignItems: 'center',
    justifyContent: 'center',
  },

  decorativeCircleOne: {
    position: 'absolute',
    width: 150,
    height: 150,
    borderRadius: 75,
    backgroundColor: '#DCD5FC',
    top: -65,
    right: -25,
  },

  decorativeCircleTwo: {
    position: 'absolute',
    width: 120,
    height: 120,
    borderRadius: 60,
    backgroundColor: '#E1D9FA',
    bottom: -55,
    left: -25,
  },

  brand: {
    fontSize: 17,
    fontWeight: '700',
    color: COLORS.primary,
    marginTop: 10,
  },

  title: {
    fontSize: 32,
    fontWeight: '800',
    color: COLORS.text,
    letterSpacing: -0.8,
  },

  subtitle: {
    fontSize: 15,
    lineHeight: 23,
    color: COLORS.textLight,
    marginTop: 8,
    marginBottom: 28,
  },

  footer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 7,
    marginTop: 30,
  },

  footerText: {
    fontSize: 12,
    color: COLORS.textLight,
  },
});