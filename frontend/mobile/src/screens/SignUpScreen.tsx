import React, { useRef, useState } from 'react';
import PasswordStrength from '../components/PasswordStrength';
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

import {
  validateName,
  validateEmail,
  validatePassword,
  validateConfirmPassword,
} from '../utils/validation';

import { getAuthErrorMessage } from '../utils/authErrors';

import type {
  AuthStackParamList,
} from '../navigation/AuthNavigator';

type Props = NativeStackScreenProps<
  AuthStackParamList,
  'SignUp'
>;

interface FormErrors {
  fullName: string;
  email: string;
  password: string;
  confirmPassword: string;
}

const initialErrors: FormErrors = {
  fullName: '',
  email: '',
  password: '',
  confirmPassword: '',
};

export default function SignUpScreen({ navigation }: Props) {
  // Form values
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');

  // Error and success states
  const [errors, setErrors] = useState<FormErrors>(initialErrors);
  const [formError, setFormError] = useState('');
  const [verificationSent, setVerificationSent] = useState(false);

  // Request state
  const [loading, setLoading] = useState(false);
  const submitting = useRef(false);

  const clearError = (field: keyof FormErrors) => {
    setErrors((previous) => ({
      ...previous,
      [field]: '',
    }));

    setFormError('');
  };

  const validateForm = (): boolean => {
    const newErrors: FormErrors = {
      fullName: validateName(fullName),
      email: validateEmail(email),
      password: validatePassword(password),
      confirmPassword: validateConfirmPassword(
        password,
        confirmPassword
      ),
    };

    setErrors(newErrors);

    return !Object.values(newErrors).some(Boolean);
  };

  const handleSignUp = async () => {
    if (submitting.current) return;

    setFormError('');

    if (!validateForm()) {
      return;
    }

    submitting.current = true;
    setLoading(true);
    Keyboard.dismiss();

    try {
      const { data, error } = await supabase.auth.signUp({
        email: email.trim(),
        password,
        options: {
          data: {
            full_name: fullName.trim(),
          },
        },
      });

      if (error) {
        throw error;
      }

      setPassword('');
      setConfirmPassword('');

      if (!data.session) {
        setVerificationSent(true);
      }

      // If a session exists, AuthContext automatically
      // switches the user to the authenticated application.

    } catch (error) {
      setFormError(getAuthErrorMessage(error));

    } finally {
      submitting.current = false;
      setLoading(false);
    }
  };

  // Email verification screen
  if (verificationSent) {
    return (
      <AuthLayout
        title="Check your email"
        subtitle="One more step to begin your wellness journey."
        onBack={() => navigation.navigate('Login')}
      >
        <View style={styles.successCard}>
          <View style={styles.successIcon}>
            <Ionicons
              name="mail-unread-outline"
              size={42}
              color={COLORS.primary}
            />
          </View>

          <Text style={styles.successTitle}>
            Email verification
          </Text>

          <Text style={styles.successText}>
            If registration was successful, you will receive
            a verification email at:
          </Text>

          <Text style={styles.emailText}>{email.trim()}</Text>

          <Text style={styles.successText}>
            Open the email and follow the verification link.
            Check your spam folder if needed.
          </Text>
        </View>

        <AuthButton
          title="Back to Sign In"
          onPress={() => navigation.navigate('Login')}
        />
      </AuthLayout>
    );
  }

  return (
    <AuthLayout
      title="Create account"
      subtitle="Build healthier habits, understand your emotions and make time for yourself."
      onBack={() => navigation.goBack()}
    >
      <AuthInput
        label="Full name"
        icon="person-outline"
        placeholder="Enter your full name"
        value={fullName}
        autoComplete="name"
        autoCapitalize="words"
        maxLength={100}
        editable={!loading}
        error={errors.fullName}
        onChangeText={(value) => {
          setFullName(value);
          clearError('fullName');
        }}
      />

      <AuthInput
        label="Email address"
        icon="mail-outline"
        placeholder="you@example.com"
        value={email}
        keyboardType="email-address"
        autoComplete="email"
        editable={!loading}
        error={errors.email}
        onChangeText={(value) => {
          setEmail(value);
          clearError('email');
        }}
      />

      <AuthInput
        label="Password"
        icon="lock-closed-outline"
        placeholder="Create a password"
        value={password}
        isPassword
        autoComplete="new-password"
        editable={!loading}
        error={errors.password}
        onChangeText={(value) => {
          setPassword(value);

          setErrors((previous) => ({
            ...previous,
            password: '',
            confirmPassword: '',
          }));

          setFormError('');
        }}
      />

      {/* Password requirement indicator */}
      <View style={styles.requirementRow}>
        <Ionicons
          name={
            password.length >= 15
              ? 'checkmark-circle'
              : 'ellipse-outline'
          }
          size={17}
          color={
            password.length >= 15
              ? COLORS.success
              : COLORS.textLight
          }
        />

        <Text
          style={[
            styles.requirementText,
            password.length >= 15 && styles.requirementMet,
          ]}
        >
          At least 8 characters
        </Text>
      </View>

      <AuthInput
        label="Confirm password"
        icon="shield-checkmark-outline"
        placeholder="Repeat your password"
        value={confirmPassword}
        isPassword
        autoComplete="new-password"
        editable={!loading}
        error={errors.confirmPassword}
        returnKeyType="done"
        onSubmitEditing={handleSignUp}
        onChangeText={(value) => {
          setConfirmPassword(value);
          clearError('confirmPassword');
        }}
      />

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
        title="Create Account"
        onPress={handleSignUp}
        loading={loading}
      />

      <View style={styles.loginRow}>
        <Text style={styles.loginText}>
          Already have an account?
        </Text>

        <TouchableOpacity
          onPress={() => navigation.navigate('Login')}
          disabled={loading}
          accessibilityRole="button"
          hitSlop={10}
        >
          <Text style={styles.loginLink}>Sign In</Text>
        </TouchableOpacity>
      </View>
    </AuthLayout>
  );
}

const styles = StyleSheet.create({
  requirementRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 7,
    marginTop: -8,
    marginBottom: 20,
  },

  requirementText: {
    fontSize: 12,
    color: COLORS.textLight,
  },

  requirementMet: {
    color: '#16794A',
  },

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

  loginRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'center',
    alignItems: 'center',
    gap: 6,
    marginTop: 24,
  },

  loginText: {
    fontSize: 14,
    color: COLORS.textLight,
  },

  loginLink: {
    fontSize: 14,
    fontWeight: '700',
    color: COLORS.primary,
  },

  successCard: {
    backgroundColor: COLORS.card,
    borderRadius: 24,
    padding: 24,
    alignItems: 'center',
    marginBottom: 24,
    borderWidth: 1,
    borderColor: COLORS.border,
  },

  successIcon: {
    width: 85,
    height: 85,
    borderRadius: 43,
    backgroundColor: COLORS.primaryLight,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 20,
  },

  successTitle: {
    fontSize: 21,
    fontWeight: '700',
    color: COLORS.text,
    marginBottom: 12,
  },

  successText: {
    fontSize: 14,
    color: COLORS.textLight,
    lineHeight: 22,
    textAlign: 'center',
  },

  emailText: {
    fontSize: 15,
    fontWeight: '700',
    color: COLORS.primary,
    marginVertical: 14,
    textAlign: 'center',
  },
});