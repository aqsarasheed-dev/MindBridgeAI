import React from 'react';

import {
  View,
  Text,
  StyleSheet,
  Pressable,
} from 'react-native';

import { Ionicons } from '@expo/vector-icons';

import BrandLogo from './BrandLogo';

import type {
  ChatMessage,
} from '../types/chat';

interface Props {
  message: ChatMessage;
  onBreathingPress: () => void;
}

export default function ChatBubble({
  message,
  onBreathingPress,
}: Props) {
  const isUser = message.role === 'user';

  const time = new Date(
    message.createdAt
  ).toLocaleTimeString([], {
    hour: '2-digit',
    minute: '2-digit',
  });

  return (
    <View
      style={[
        styles.row,
        isUser && styles.userRow,
      ]}
    >
      {!isUser && (
        <View style={styles.avatar}>
          <BrandLogo size={32} />
        </View>
      )}

      <View
        style={[
          styles.bubble,
          isUser
            ? styles.userBubble
            : styles.assistantBubble,
        ]}
      >
        <Text style={styles.message}>
          {message.content}
        </Text>

        {message.action === 'breathing' && (
          <Pressable
            onPress={onBreathingPress}
            accessibilityRole="button"
            style={styles.action}
          >
            <Ionicons
              name="leaf-outline"
              size={18}
              color="#655B96"
            />

            <Text style={styles.actionText}>
              Start breathing
            </Text>

            <Ionicons
              name="arrow-forward-outline"
              size={17}
              color="#655B96"
            />
          </Pressable>
        )}

        <Text style={styles.time}>
          {time}
        </Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 8,
    marginBottom: 18,
  },

  userRow: {
    justifyContent: 'flex-end',
  },

  avatar: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: '#E4DFF3',
    alignItems: 'center',
    justifyContent: 'center',
  },

  bubble: {
    maxWidth: '82%',
    padding: 15,
    borderRadius: 22,
  },

  userBubble: {
    backgroundColor: '#B2ADE2',
    borderBottomRightRadius: 5,
  },

  assistantBubble: {
    backgroundColor: '#FAF9F6',
    borderBottomLeftRadius: 5,
  },

  message: {
    fontSize: 14,
    lineHeight: 22,
    color: '#050505',
  },

  time: {
    fontSize: 10,
    color: '#4E545A',
    marginTop: 8,
    alignSelf: 'flex-end',
  },

  action: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    backgroundColor: '#E4DFF3',
    borderRadius: 16,
    padding: 11,
    marginTop: 12,
  },

  actionText: {
    fontSize: 12,
    fontWeight: '700',
    color: '#655B96',
    flexShrink: 1,
  },
});