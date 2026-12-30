import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

interface Props {
  password: string;
}

export default function PasswordStrength({
  password,
}: Props) {
  const rules = [
    {
      label: 'At least 8 characters',
      valid: password.length >= 8,
    },
    {
      label: 'One uppercase letter',
      valid: /[A-Z]/.test(password),
    },
    {
      label: 'One lowercase letter',
      valid: /[a-z]/.test(password),
    },
    {
      label: 'One number',
      valid: /[0-9]/.test(password),
    },
    {
      label: 'One special character',
      valid: /[^A-Za-z0-9\s]/.test(password),
    },
  ];

  const score = rules.filter(
    rule => rule.valid
  ).length;

  const color =
    score === 5
      ? '#26734D'
      : score >= 3
        ? '#B58B39'
        : '#C75A50';

  return (
    <View style={styles.container}>
      <View style={styles.progressRow}>
        {[1, 2, 3, 4, 5].map(item => (
          <View
            key={item}
            style={[
              styles.progress,
              {
                backgroundColor:
                  score >= item
                    ? color
                    : '#D8D4CC',
              },
            ]}
          />
        ))}
      </View>

      <Text style={styles.heading}>
        {score === 5
          ? 'All requirements met'
          : 'Password requirements'}
      </Text>

      {rules.map(rule => (
        <View
          key={rule.label}
          style={styles.rule}
        >
          <Ionicons
            name={
              rule.valid
                ? 'checkmark-circle'
                : 'ellipse-outline'
            }
            size={17}
            color={
              rule.valid
                ? '#26734D'
                : '#99958D'
            }
          />

          <Text
            style={[
              styles.label,
              rule.valid && styles.valid,
            ]}
          >
            {rule.label}
          </Text>
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    marginTop: 10,
    marginBottom: 18,
  },

  progressRow: {
    flexDirection: 'row',
    gap: 5,
    marginBottom: 12,
  },

  progress: {
    flex: 1,
    height: 5,
    borderRadius: 5,
  },

  heading: {
    fontSize: 13,
    fontWeight: '600',
    color: '#050505',
    marginBottom: 10,
  },

  rule: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 6,
  },

  label: {
    fontSize: 12,
    color: '#4E545A',
  },

  valid: {
    color: '#26734D',
  },
});