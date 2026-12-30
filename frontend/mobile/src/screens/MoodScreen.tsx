import React, { useCallback, useRef, useState } from 'react';
import {
  AccessibilityInfo, ActivityIndicator, Alert, Animated, Pressable,
  ScrollView, StyleSheet, Text, View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useFocusEffect } from '@react-navigation/native';
import * as Haptics from 'expo-haptics';
import { useAuth } from '../context/AuthContext';
import { W } from '../constants/wellnessTheme';
import {
  MOODS, localDate, displayDate, recentDates, getMoods, saveMood, deleteMood,
} from '../services/WellnessStorage';
import type { MoodId, MoodEntry } from '../services/WellnessStorage';

export default function MoodScreen() {
  const { user } = useAuth();
  const userId = user?.id;
  const [entries, setEntries] = useState<MoodEntry[]>([]);
  const [selected, setSelected] = useState<MoodId | null>(null);
  const [today, setToday] = useState(localDate);
  const [loading, setLoading] = useState(true);
  const [writing, setWriting] = useState(false);
  const [error, setError] = useState('');
  const [revision, setRevision] = useState(0);
  const busy = useRef(false);
  const scale = useRef(new Animated.Value(1)).current;
  const [reduceMotion, setReduceMotion] = useState(true);

  useFocusEffect(useCallback(() => {
    let active = true;
    const date = localDate();
    setToday(date);
    setEntries([]);
    setSelected(null);
    setLoading(true);
    setError('');
    AccessibilityInfo.isReduceMotionEnabled().then((reduced) => {
      if (active) setReduceMotion(reduced);
    }).catch(() => {});
    async function load() {
      if (!userId) {
        if (active) { setLoading(false); setError('Please sign in to view your mood history.'); }
        return;
      }
      try {
        const data = await getMoods(userId);
        if (active) {
          setEntries(data);
          setSelected(data.find((entry) => entry.date === date)?.mood ?? null);
        }
      } catch {
        if (active) setError('Could not load your saved moods. Please try again.');
      } finally { if (active) setLoading(false); }
    }
    void load();
    return () => { active = false; scale.stopAnimation(); scale.setValue(1); };
  }, [userId, revision, scale]));

  function chooseMood(id: MoodId) {
    if (loading || writing) return;
    setSelected(id);
    void Haptics.selectionAsync().catch(() => {});
    if (!reduceMotion) {
      scale.stopAnimation();
      scale.setValue(0.87);
      Animated.spring(scale, { toValue: 1, useNativeDriver: true, friction: 5 }).start();
    }
  }

  async function handleSave() {
    if (!userId || !selected || loading || busy.current) return;
    busy.current = true;
    setWriting(true);
    setError('');
    try {
      const saved = await saveMood(userId, selected);
      setToday(saved.date);
      setEntries((old) => [saved, ...old.filter((item) => item.date !== saved.date)]
        .sort((a, b) => b.date.localeCompare(a.date)));
      void Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {});
    } catch {
      setError('Unable to save your mood. Your selection has not been saved.');
    } finally {
      busy.current = false;
      setWriting(false);
    }
  }

  function confirmDelete(date: string) {
    if (!userId || busy.current) return;
    Alert.alert('Remove mood?', 'This removes the saved check-in for this day.', [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Remove', style: 'destructive', onPress: async () => {
        if (busy.current) return;
        busy.current = true;
        setWriting(true);
        try {
          await deleteMood(userId, date);
          setEntries((old) => old.filter((item) => item.date !== date));
          if (date === today) setSelected(null);
        } catch {
          Alert.alert('Unable to remove mood', 'Please try again.');
        } finally {
          busy.current = false;
          setWriting(false);
        }
      } },
    ]);
  }

  const dates = recentDates();
  const weekCount = dates.filter((date) => entries.some((entry) => entry.date === date)).length;
  const savedToday = entries.find((entry) => entry.date === today)?.mood;
  const canSave = !!userId && !!selected && selected !== savedToday && !loading && !writing && !error;

  return (
    <SafeAreaView style={s.safe} edges={['top', 'left', 'right']}>
      <ScrollView contentContainerStyle={s.container} showsVerticalScrollIndicator={false}>
        <View style={s.header}>
          <View style={s.flex}>
            <Text style={s.title}>Mood tracker.</Text>
            <Text style={s.subtitle}>Check in with yourself, one day at a time.</Text>
          </View>
          <View style={s.icon}><Ionicons name="happy-outline" size={29} color={W.primaryDark} /></View>
        </View>
        <View style={s.hero}>
          <Text style={s.date}>{displayDate(today)}</Text>
          <Text style={s.heading}>How are you feeling?</Text>
          <View style={s.moodRow}>
            {MOODS.map((mood) => (
              <Pressable accessibilityRole="button" accessibilityLabel={mood.label}
                accessibilityState={{ selected: selected === mood.id, disabled: loading || writing }}
                key={mood.id} style={s.moodItem} disabled={loading || writing}
                onPress={() => chooseMood(mood.id)}>
                <Animated.View style={[s.emojiCircle, selected === mood.id && s.circleSelected,
                  selected === mood.id && { transform: [{ scale }] }]}>
                  <Text style={s.emoji}>{mood.emoji}</Text>
                </Animated.View>
                <Text style={[s.moodLabel, selected === mood.id && s.selectedLabel]}>{mood.label}</Text>
              </Pressable>
            ))}
          </View>
          <Pressable accessibilityRole="button" disabled={!canSave} accessibilityState={{ disabled: !canSave }}
            style={[s.mainButton, !canSave && s.disabled]} onPress={() => void handleSave()}>
            {loading || writing ? <ActivityIndicator color={W.primaryDark} /> :
              <Text style={s.buttonText}>{savedToday && selected === savedToday ? "Today's mood saved" : savedToday ? 'Update my mood' : 'Save my mood'}</Text>}
            {!loading && !writing && <Ionicons name={savedToday && selected === savedToday ? 'checkmark-circle-outline' : 'arrow-forward-outline'} color={W.text} size={20} />}
          </Pressable>
          <Text style={s.secondary}>One check-in per day. You can change it any time today.</Text>
        </View>
        {!!error && <View style={s.card}><Text style={s.error}>{error}</Text>
          <Pressable accessibilityRole="button" onPress={() => setRevision((n) => n + 1)}><Text style={s.link}>Reload saved moods</Text></Pressable></View>}
        <View style={s.sectionRow}>
          <Text style={s.sectionTitle}>Your week</Text><Text style={s.secondary}>Last 7 days</Text>
        </View>
        <View style={s.card}>
          <Text style={s.weekCount}>{weekCount} of 7 days checked in</Text>
          <View style={s.chart}>
            {dates.map((date) => {
              const mood = MOODS.find((m) => m.id === entries.find((entry) => entry.date === date)?.mood);
              return (
                <View key={date} style={s.chartDay} accessibilityLabel={`${displayDate(date)}: ${mood?.label ?? 'No entry'}`}>
                  <Text style={s.chartEmoji}>{mood?.emoji ?? '–'}</Text>
                  <View style={s.barTrack}>
                    {!!mood && <View style={[s.bar, { height: (mood.score * 20 + '%') as `${number}%`, backgroundColor: mood.color }]} />}
                  </View>
                  <Text style={s.chartLabel}>{displayDate(date).split(' ')[0].slice(0, 3)}</Text>
                </View>
              );
            })}
          </View>
          <Text style={s.secondary}>Bars represent your selected mood, not a clinical score. A dash means no check-in.</Text>
        </View>
        <View style={s.sectionRow}><Text style={s.sectionTitle}>Mood history</Text><Text style={s.secondary}>{entries.length} days</Text></View>
        {!loading && !error && entries.length === 0 &&
          <View style={s.card}><Ionicons name="calendar-outline" size={32} color={W.primaryDark} />
            <Text style={s.heading}>No check-ins yet</Text><Text style={s.secondary}>Your saved moods will appear here.</Text></View>}
        {entries.map((entry) => {
          const mood = MOODS.find((m) => m.id === entry.mood)!;
          return (
            <View key={entry.date} style={s.historyRow}>
              <View style={[s.historyEmoji, { backgroundColor: mood.color }]}><Text style={s.emoji}>{mood.emoji}</Text></View>
              <View style={s.flex}><Text style={s.historyTitle}>{mood.label}</Text>
                <Text style={s.secondary}>{entry.date === today ? 'Today' : displayDate(entry.date)}</Text></View>
              <Pressable disabled={writing} accessibilityRole="button" accessibilityLabel={`Remove mood for ${displayDate(entry.date)}`}
                style={s.delete} onPress={() => confirmDelete(entry.date)}><Ionicons name="trash-outline" size={20} color={W.muted} /></Pressable>
            </View>
          );
        })}
        {loading && <ActivityIndicator color={W.primaryDark} />}
        <Text style={s.secondary}>Development demo: use fictional moods only. Check-ins are saved on this device.</Text>
      </ScrollView>
    </SafeAreaView>
  );
}

const s = StyleSheet.create({
  safe: { flex: 1, backgroundColor: W.background },
  container: { padding: 20, paddingBottom: 36, gap: 15 },
  header: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  flex: { flex: 1, minWidth: 0 },
  title: { fontSize: 35, fontWeight: '800', color: W.text, letterSpacing: -1.4 },
  subtitle: { fontSize: 14, color: W.muted, lineHeight: 21, marginTop: 5 },
  icon: { width: 54, height: 54, borderRadius: 20, backgroundColor: W.green, justifyContent: 'center', alignItems: 'center' },
  hero: { backgroundColor: W.primary, padding: 18, borderRadius: 30, gap: 15 },
  date: { fontSize: 12, color: W.muted },
  heading: { fontSize: 22, fontWeight: '700', color: W.text },
  moodRow: { flexDirection: 'row', justifyContent: 'space-between', gap: 4, marginVertical: 8 },
  moodItem: { flex: 1, alignItems: 'center', gap: 9 },
  emojiCircle: { width: 42, height: 42, borderRadius: 21, backgroundColor: W.primaryLight, borderWidth: 2, borderColor: 'transparent', justifyContent: 'center', alignItems: 'center' },
  circleSelected: { borderColor: W.primaryDark, backgroundColor: W.card },
  emoji: { fontSize: 24 },
  moodLabel: { fontSize: 11, color: W.text },
  selectedLabel: { fontWeight: '800' },
  mainButton: { flexDirection: 'row', justifyContent: 'center', alignItems: 'center', gap: 9, backgroundColor: W.card, borderRadius: 25, minHeight: 50, padding: 10 },
  buttonText: { fontSize: 14, fontWeight: '700', color: W.text },
  disabled: { opacity: 0.65 },
  secondary: { fontSize: 12, lineHeight: 18, color: W.muted },
  sectionRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: 8, marginTop: 5 },
  sectionTitle: { fontSize: 22, fontWeight: '700', color: W.text, letterSpacing: -0.5 },
  card: { borderRadius: 24, padding: 17, backgroundColor: W.card, gap: 12 },
  weekCount: { fontSize: 16, fontWeight: '700', color: W.primaryDark },
  chart: { flexDirection: 'row', gap: 8, paddingTop: 8 },
  chartDay: { flex: 1, alignItems: 'center', gap: 6 },
  chartEmoji: { fontSize: 16, color: W.muted },
  barTrack: { height: 95, width: '100%', maxWidth: 30, justifyContent: 'flex-end', backgroundColor: W.background, borderRadius: 12, overflow: 'hidden' },
  bar: { width: '100%', borderRadius: 10, borderWidth: 1, borderColor: W.border },
  chartLabel: { fontSize: 10, color: W.muted },
  historyRow: { flexDirection: 'row', alignItems: 'center', gap: 13, backgroundColor: W.card, borderRadius: 21, padding: 13 },
  historyEmoji: { width: 48, height: 48, borderRadius: 18, alignItems: 'center', justifyContent: 'center' },
  historyTitle: { fontSize: 16, fontWeight: '700', color: W.text },
  delete: { width: 44, height: 44, alignItems: 'center', justifyContent: 'center' },
  error: { fontSize: 13, color: W.danger, lineHeight: 19 },
  link: { color: W.primaryDark, fontWeight: '700', paddingVertical: 8 },
});
