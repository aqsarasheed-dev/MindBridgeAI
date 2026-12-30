import React, { useCallback, useRef, useState } from 'react';
import {
  ActivityIndicator, Alert, KeyboardAvoidingView, Modal, Platform,
  Pressable, ScrollView, StyleSheet, Text, TextInput, View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useFocusEffect } from '@react-navigation/native';
import { useAuth } from '../context/AuthContext';
import { W } from '../constants/wellnessTheme';
import {
  deleteJournalEntry, getJournalEntries, newJournalId, saveJournalEntry,
} from '../services/WellnessStorage';
import type { JournalEntry } from '../services/WellnessStorage';

const PROMPTS = [
  'What is one small thing that went well today?',
  'What would I tell a friend who felt the way I do?',
  'What is one thing I want to make time for tomorrow?',
];

function formatDate(value: string): string {
  return new Date(value).toLocaleDateString(undefined, {
    month: 'short', day: 'numeric', year: 'numeric',
  });
}

export default function JournalScreen() {
  const { user } = useAuth();
  const userId = user?.id;
  const [entries, setEntries] = useState<JournalEntry[]>([]);
  const [query, setQuery] = useState('');
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState('');
  const [revision, setRevision] = useState(0);
  const [editorOpen, setEditorOpen] = useState(false);
  const [editing, setEditing] = useState<JournalEntry | null>(null);
  const [draftTitle, setDraftTitle] = useState('');
  const [draftContent, setDraftContent] = useState('');
  const [formError, setFormError] = useState('');
  const [writing, setWriting] = useState(false);
  const busy = useRef(false);

  useFocusEffect(useCallback(() => {
    let active = true;
    setLoading(true);
    setLoadError('');
    setEntries([]);
    async function load() {
      if (!userId) {
        if (active) { setLoading(false); setLoadError('Please sign in to use your journal.'); }
        return;
      }
      try {
        const data = await getJournalEntries(userId);
        if (active) setEntries(data);
      } catch {
        if (active) setLoadError('Unable to read saved entries. Your stored data has not been erased.');
      } finally { if (active) setLoading(false); }
    }
    void load();
    return () => { active = false; };
  }, [userId, revision]));

  function openEditor(entry?: JournalEntry, prompt?: string) {
    if (busy.current || loading || loadError || !userId) return;
    setEditing(entry ?? null);
    setDraftTitle(entry?.title ?? '');
    setDraftContent(entry?.content ?? (prompt ? prompt + '\n\n' : ''));
    setFormError('');
    setEditorOpen(true);
  }

  function closeEditor() {
    if (busy.current) return;
    const changed = draftTitle !== (editing?.title ?? '') ||
      draftContent !== (editing?.content ?? '');
    if (!changed) {
      setEditorOpen(false);
      return;
    }
    Alert.alert('Discard changes?', 'Unsaved changes will be lost.', [
      { text: 'Keep writing', style: 'cancel' },
      { text: 'Discard', style: 'destructive', onPress: () => setEditorOpen(false) },
    ]);
  }

  async function saveEntry() {
    if (!userId || busy.current) return;
    const title = draftTitle.trim();
    const content = draftContent.trim();
    if (!title || !content) {
      setFormError('Add a title and write something before saving.');
      return;
    }
    if (title.length > 80 || content.length > 4000) {
      setFormError('Keep the title within 80 characters and the entry within 4,000.');
      return;
    }
    busy.current = true;
    setWriting(true);
    setFormError('');
    const now = new Date().toISOString();
    const entry: JournalEntry = {
      id: editing?.id ?? newJournalId(),
      title, content,
      createdAt: editing?.createdAt ?? now,
      updatedAt: now,
    };
    try {
      await saveJournalEntry(userId, entry);
      setEntries((old) => [entry, ...old.filter((item) => item.id !== entry.id)]);
      setEditorOpen(false);
      setDraftTitle('');
      setDraftContent('');
      setEditing(null);
    } catch {
      setFormError('Could not save this entry. Your draft is still here. Try again.');
    } finally {
      busy.current = false;
      setWriting(false);
    }
  }

  function removeEntry(entry: JournalEntry) {
    if (!userId || busy.current) return;
    Alert.alert('Delete journal entry?', 'This permanently removes the selected local entry.', [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Delete', style: 'destructive', onPress: async () => {
        if (busy.current) return;
        busy.current = true;
        setWriting(true);
        try {
          await deleteJournalEntry(userId, entry.id);
          setEntries((old) => old.filter((item) => item.id !== entry.id));
        } catch {
          Alert.alert('Unable to delete entry', 'Please try again.');
        } finally {
          busy.current = false;
          setWriting(false);
        }
      } },
    ]);
  }

  const search = query.trim().toLowerCase();
  const filtered = entries.filter((entry) => (entry.title + ' ' + entry.content).toLowerCase().includes(search));
  const prompt = PROMPTS[new Date().getDay() % PROMPTS.length];
  const canCreate = !loading && !loadError && !!userId && !writing;

  return (
    <SafeAreaView style={s.safe} edges={['top', 'left', 'right']}>
      <ScrollView contentContainerStyle={s.container} keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false}>
        <View style={s.header}>
          <View style={s.flex}><Text style={s.title}>My journal.</Text>
            <Text style={s.subtitle}>A place to reflect and write freely.</Text></View>
          <Pressable accessibilityRole="button" accessibilityLabel="Create journal entry" disabled={!canCreate}
            style={[s.add, !canCreate && s.disabled]} onPress={() => openEditor()}>
            <Ionicons name="add-outline" size={32} color={W.text} />
          </Pressable>
        </View>
        <View style={s.hero}>
          <View style={s.header}>
            <View style={s.flex}>
              <Text style={s.eyebrow}>TODAY'S WRITING PROMPT</Text>
              <Text style={s.prompt}>{prompt}</Text>
            </View>
            <View style={s.heroIcon}><Ionicons name="book-outline" size={35} color={W.text} /></View>
          </View>
          <Pressable accessibilityRole="button" disabled={!canCreate} style={[s.button, !canCreate && s.disabled]} onPress={() => openEditor(undefined, prompt)}>
            <Text style={s.buttonText}>Start writing</Text><Ionicons name="arrow-forward-outline" size={20} color={W.text} />
          </Pressable>
        </View>
        <View style={s.search}><Ionicons name="search-outline" size={22} color={W.primaryDark} />
          <TextInput style={s.searchInput} value={query} onChangeText={setQuery} placeholder="Search your entries"
            placeholderTextColor={W.muted} accessibilityLabel="Search journal entries" /></View>
        <View style={s.header}><Text style={[s.sectionTitle, s.flex]}>Your entries</Text><Text style={s.secondary}>{entries.length} saved</Text></View>
        {loading ? <ActivityIndicator color={W.primaryDark} size="large" />
          : loadError ? <View style={s.card}><Text style={s.error}>{loadError}</Text>
            <Pressable onPress={() => setRevision((n) => n + 1)}><Text style={s.link}>Try again</Text></Pressable></View>
          : filtered.length === 0 ? <View style={s.empty}>
            <Ionicons name="document-text-outline" size={40} color={W.primaryDark} />
            <Text style={s.entryTitle}>{query.trim() ? 'No matching entries' : 'Your first page awaits'}</Text>
            <Text style={[s.secondary, { textAlign: 'center' }]}>{query.trim() ? 'Try a different search.' : 'Create an entry to begin your journal.'}</Text>
            {!query.trim() && <Pressable style={[s.pill, { backgroundColor: W.primary }]} onPress={() => openEditor()} disabled={!canCreate}><Text style={s.buttonText}>New entry</Text></Pressable>}
          </View> : filtered.map((entry) => (
            <View key={entry.id} style={s.card}>
              <View style={s.header}>
                <View style={s.flex}><Text style={s.entryDate}>{formatDate(entry.createdAt)}</Text>
                  <Text style={s.entryTitle}>{entry.title}</Text></View>
                <View style={s.entryIcon}><Ionicons name="document-text-outline" size={24} color={W.primaryDark} /></View>
              </View>
              <Text style={s.preview} numberOfLines={3}>{entry.content}</Text>
              <View style={s.actions}>
                <Pressable style={[s.pill, { backgroundColor: W.primaryLight }]} disabled={writing}
                  accessibilityRole="button" accessibilityLabel={`Read or edit ${entry.title}`} onPress={() => openEditor(entry)}>
                  <Ionicons name="create-outline" size={18} color={W.primaryDark} /><Text style={s.link}>Read / edit</Text>
                </Pressable>
                <Pressable style={s.trash} disabled={writing} accessibilityRole="button"
                  accessibilityLabel={`Delete ${entry.title}`} onPress={() => removeEntry(entry)}>
                  <Ionicons name="trash-outline" size={21} color={W.danger} />
                </Pressable>
              </View>
            </View>
          ))}
        <Text style={s.secondary}>Development demo: use fictional entries only. Your journal is stored locally, not sent to the AI.</Text>
      </ScrollView>

      <Modal visible={editorOpen} animationType="slide" onRequestClose={closeEditor} presentationStyle="fullScreen">
        <SafeAreaView style={s.safe}>
          <KeyboardAvoidingView style={s.flex} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
            <ScrollView contentContainerStyle={s.editor} keyboardShouldPersistTaps="handled">
              <View style={s.header}>
                <Pressable style={s.close} accessibilityRole="button" accessibilityLabel="Close editor"
                  disabled={writing} onPress={closeEditor}><Ionicons name="close-outline" size={26} color={W.text} /></Pressable>
                <Text style={[s.sectionTitle, s.flex]}>{editing ? 'Your reflection' : 'New entry'}</Text>
                <Pressable style={[s.pill, { backgroundColor: W.primary }, writing && s.disabled]}
                  accessibilityRole="button" disabled={writing} onPress={() => void saveEntry()}>
                  {writing ? <ActivityIndicator color={W.primaryDark} /> : <Text style={s.buttonText}>Save</Text>}
                </Pressable>
              </View>
              <Text style={s.entryDate}>{formatDate(editing?.createdAt ?? new Date().toISOString())}</Text>
              <Text style={s.label}>Title</Text>
              <TextInput style={s.titleInput} placeholder="Give your entry a title" placeholderTextColor={W.muted}
                accessibilityLabel="Journal title" maxLength={80} value={draftTitle} editable={!writing}
                onChangeText={(value) => { setDraftTitle(value); setFormError(''); }} />
              <Text style={s.label}>Your thoughts</Text>
              <TextInput style={s.contentInput} multiline textAlignVertical="top" placeholder="What's on your mind?"
                placeholderTextColor={W.muted} accessibilityLabel="Journal content" maxLength={4000}
                value={draftContent} editable={!writing}
                onChangeText={(value) => { setDraftContent(value); setFormError(''); }} />
              <Text style={s.secondary}>{draftContent.length}/4,000 characters</Text>
              {!!formError && <Text style={s.error} accessibilityLiveRegion="polite">{formError}</Text>}
              <Text style={s.secondary}>Use fictional information for this development version.</Text>
            </ScrollView>
          </KeyboardAvoidingView>
        </SafeAreaView>
      </Modal>
    </SafeAreaView>
  );
}

const s = StyleSheet.create({
  safe: { flex: 1, backgroundColor: W.background },
  flex: { flex: 1, minWidth: 0 },
  container: { padding: 20, paddingBottom: 36, gap: 16 },
  header: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  title: { fontSize: 36, fontWeight: '800', color: W.text, letterSpacing: -1.4 },
  subtitle: { color: W.muted, fontSize: 14, marginTop: 5, lineHeight: 20 },
  add: { width: 54, height: 54, borderRadius: 20, backgroundColor: W.primary, alignItems: 'center', justifyContent: 'center' },
  disabled: { opacity: 0.55 },
  hero: { backgroundColor: W.peach, padding: 20, borderRadius: 30, gap: 18 },
  eyebrow: { color: W.muted, fontSize: 10, fontWeight: '700', letterSpacing: 1 },
  prompt: { fontSize: 25, letterSpacing: -0.5, fontWeight: '700', lineHeight: 31, color: W.text, marginTop: 10 },
  heroIcon: { width: 73, height: 73, backgroundColor: W.card, borderRadius: 28, alignItems: 'center', justifyContent: 'center' },
  button: { backgroundColor: W.card, borderRadius: 25, minHeight: 49, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 9, padding: 10 },
  buttonText: { fontSize: 14, fontWeight: '700', color: W.text },
  search: { flexDirection: 'row', alignItems: 'center', gap: 10, minHeight: 54, backgroundColor: W.card, borderRadius: 25, paddingHorizontal: 16 },
  searchInput: { flex: 1, fontSize: 14, paddingVertical: 12, color: W.text },
  sectionTitle: { fontSize: 22, fontWeight: '700', color: W.text, letterSpacing: -0.5 },
  secondary: { color: W.muted, fontSize: 12, lineHeight: 19 },
  empty: { borderRadius: 26, padding: 25, alignItems: 'center', gap: 12, backgroundColor: W.card },
  card: { borderRadius: 24, padding: 18, gap: 12, backgroundColor: W.card },
  entryDate: { fontSize: 12, color: W.primaryDark, fontWeight: '600' },
  entryTitle: { fontSize: 19, fontWeight: '700', color: W.text, marginTop: 4 },
  entryIcon: { width: 48, height: 48, borderRadius: 16, backgroundColor: W.primaryLight, alignItems: 'center', justifyContent: 'center' },
  preview: { fontSize: 14, lineHeight: 22, color: W.muted },
  actions: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  pill: { minHeight: 44, borderRadius: 24, paddingHorizontal: 15, paddingVertical: 10, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 7 },
  link: { fontSize: 13, fontWeight: '700', color: W.primaryDark },
  trash: { width: 44, height: 44, alignItems: 'center', justifyContent: 'center' },
  editor: { padding: 20, gap: 15, paddingBottom: 40 },
  close: { width: 44, height: 44, borderRadius: 22, backgroundColor: W.card, alignItems: 'center', justifyContent: 'center' },
  label: { fontSize: 14, fontWeight: '700', color: W.text },
  titleInput: { backgroundColor: W.card, borderRadius: 17, padding: 16, color: W.text, fontSize: 16 },
  contentInput: { minHeight: 260, backgroundColor: W.card, borderRadius: 20, padding: 17, color: W.text, fontSize: 15, lineHeight: 24 },
  error: { color: W.danger, fontSize: 13, lineHeight: 19 },
});
