import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Image } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { COLORS } from '../constants/color';

export default function WelcomeScreen({ navigation }: any) {
  return (
    <SafeAreaView style={styles.safe}>
      <View style={styles.container}>
        <View style={styles.heroCircle}>
          <Ionicons name="heart-half-outline" size={72} color={COLORS.primary} />
        </View>

        <Text style={styles.title}>MindBridge AI</Text>
        <Text style={styles.subtitle}>
          Your private companion for mood tracking, journaling, and 24/7 AI emotional support.
        </Text>

        <View style={styles.featureRow}>
          <View style={[styles.featurePill, { backgroundColor: COLORS.primaryLight }]}>
            <Ionicons name="happy-outline" size={20} color={COLORS.primary} />
            <Text style={styles.featureText}>Mood</Text>
          </View>
          <View style={[styles.featurePill, { backgroundColor: COLORS.pinkLight }]}>
            <Ionicons name="book-outline" size={20} color={COLORS.pink} />
            <Text style={styles.featureText}>Journal</Text>
          </View>
          <View style={[styles.featurePill, { backgroundColor: COLORS.mintLight }]}>
            <Ionicons name="chatbubbles-outline" size={20} color={COLORS.mint} />
            <Text style={styles.featureText}>AI Chat</Text>
          </View>
        </View>

        <TouchableOpacity
          style={styles.primaryBtn}
          onPress={() => navigation.navigate('Login')}
          activeOpacity={0.8}
        >
          <Text style={styles.primaryBtnText}>Get Started</Text>
          <Ionicons name="arrow-forward" size={20} color="#fff" />
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.secondaryBtn}
          onPress={() => navigation.navigate('SignUp')}
          activeOpacity={0.7}
        >
          <Text style={styles.secondaryBtnText}>Create an account</Text>
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: COLORS.background },
  container: { flex: 1, padding: 28, justifyContent: 'center', alignItems: 'center' },
  heroCircle: {
    width: 150,
    height: 150,
    borderRadius: 75,
    backgroundColor: COLORS.primaryLight,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 28,
  },
  title: { fontSize: 32, fontWeight: '800', color: COLORS.text },
  subtitle: {
    fontSize: 15,
    color: COLORS.textLight,
    textAlign: 'center',
    marginTop: 10,
    lineHeight: 22,
    marginBottom: 28,
  },
  featureRow: { flexDirection: 'row', gap: 10, marginBottom: 36 },
  featurePill: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 20,
    gap: 6,
  },
  featureText: { fontSize: 13, fontWeight: '600', color: COLORS.text },
  primaryBtn: {
    width: '100%',
    backgroundColor: COLORS.primary,
    paddingVertical: 16,
    borderRadius: 16,
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: 8,
  },
  primaryBtnText: { color: '#fff', fontSize: 16, fontWeight: '700' },
  secondaryBtn: { marginTop: 16, paddingVertical: 8 },
  secondaryBtnText: { color: COLORS.primary, fontSize: 15, fontWeight: '600' },
});