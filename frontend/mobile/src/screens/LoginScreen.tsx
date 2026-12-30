import React, { useRef, useState } from 'react';

import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Keyboard,
} from 'react-native';

import { Ionicons } from '@expo/vector-icons';

import type {
  NativeStackScreenProps,
} from '@react-navigation/native-stack';

import AuthInput from '../components/AuthInput';
import AuthButton from '../components/AuthButton';
import AuthLayout from '../components/AuthLayout';

import { COLORS } from '../constants/color';
import { supabase } from '../lib/supabase';

import { validateEmail } from '../utils/validation';
import { getAuthErrorMessage } from '../utils/authErrors';

import type {
  AuthStackParamList,
} from '../navigation/AuthNavigator';

type Props = NativeStackScreenProps<
  AuthStackParamList,
  'Login'
>;

export default function LoginScreen({ navigation }: Props) {
  // Form values
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

  // Validation errors
  const [emailError, setEmailError] = useState('');
  const [passwordError, setPasswordError] = useState('');
  const [formError, setFormError] = useState('');

  // Request state
  const [loading, setLoading] = useState(false);
  const submitting = useRef(false);

  const handleLogin = async () => {
    if (submitting.current) return;

    setFormError('');

    const emailMessage = validateEmail(email);

    const passwordMessage = password
      ? ''
      : 'Password is required.';

    setEmailError(emailMessage);
    setPasswordError(passwordMessage);

    if (emailMessage || passwordMessage) {
      return;
    }

    submitting.current = true;
    setLoading(true);
    Keyboard.dismiss();

    try {
      const { error } = await supabase.auth.signInWithPassword({
        email: email.trim(),
        password,
      });

      if (error) {
        throw error;
      }

      setPassword('');

      // AuthContext detects the session change.
      // RootNavigator automatically opens the dashboard.

    } catch (error) {
      setFormError(getAuthErrorMessage(error));

    } finally {
      submitting.current = false;
      setLoading(false);
    }
  };

  return (
    <AuthLayout
      title="Welcome back"
      subtitle="A little progress every day matters. Sign in to continue your wellness journey."
      onBack={() => navigation.goBack()}
    >
      <AuthInput
        label="Email address"
        icon="mail-outline"
        placeholder="you@example.com"
        value={email}
        keyboardType="email-address"
        autoComplete="email"
        editable={!loading}
        error={emailError}
        onChangeText={(value) => {
          setEmail(value);
          setEmailError('');
          setFormError('');
        }}
        onBlur={() => {
          if (email) {
            setEmailError(validateEmail(email));
          }
        }}
      />

      <AuthInput
        label="Password"
        icon="lock-closed-outline"
        placeholder="Enter your password"
        value={password}
        isPassword
        autoComplete="current-password"
        editable={!loading}
        error={passwordError}
        returnKeyType="done"
        onSubmitEditing={handleLogin}
        onChangeText={(value) => {
          setPassword(value);
          setPasswordError('');
          setFormError('');
        }}
      />

      {/* Forgot password will be implemented next. */}

      {formError ? (
        <View style={styles.errorBanner}>
          <Ionicons
            name="alert-circle-outline"
            size={21}
            color="#B42318"
          />

          <Text
            style={styles.errorText}
            accessibilityLiveRegion="polite"
          >
            {formError}
          </Text>
        </View>
      ) : null}

      <AuthButton
        title="Sign In"
        onPress={handleLogin}
        loading={loading}
      />

      <View style={styles.dividerRow}>
        <View style={styles.line} />
        <Text style={styles.dividerText}>New to MindBridge?</Text>
        <View style={styles.line} />
      </View>

      <TouchableOpacity
        style={styles.secondaryButton}
        onPress={() => navigation.navigate('SignUp')}
        disabled={loading}
        accessibilityRole="button"
      >
        <Text style={styles.secondaryText}>
          Create an account
        </Text>
      </TouchableOpacity>
    </AuthLayout>
  );
}

const styles = StyleSheet.create({
  errorBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    backgroundColor: COLORS.dangerLight,
    padding: 14,
    borderRadius: 14,
    marginBottom: 12,
  },

  errorText: {
    flex: 1,
    color: '#B42318',
    fontSize: 13,
    lineHeight: 20,
  },

  dividerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    marginVertical: 24,
  },

  line: {
    flex: 1,
    height: 1,
    backgroundColor: COLORS.border,
  },

  dividerText: {
    fontSize: 12,
    color: COLORS.textLight,
  },

  secondaryButton: {
    borderWidth: 1.5,
    borderColor: COLORS.primary,
    borderRadius: 18,
    minHeight: 56,
    justifyContent: 'center',
    alignItems: 'center',
  },

  secondaryText: {
    color: COLORS.primary,
    fontSize: 15,
    fontWeight: '700',
  },
});