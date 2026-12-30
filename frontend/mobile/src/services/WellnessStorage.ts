import AsyncStorage from '@react-native-async-storage/async-storage';

export const MOODS = [
  { id: 'great', emoji: '😄', label: 'Great', score: 5, color: '#D7E8D9' },
  { id: 'good', emoji: '🙂', label: 'Good', score: 4, color: '#E4E6D8' },
  { id: 'okay', emoji: '😐', label: 'Okay', score: 3, color: '#E5DFCF' },
  { id: 'low', emoji: '😔', label: 'Low', score: 2, color: '#DCEBF1' },
  { id: 'bad', emoji: '😢', label: 'Bad', score: 1, color: '#F4DFD0' },
] as const;

export type MoodId = (typeof MOODS)[number]['id'];
export type MoodEntry = { date: string; mood: MoodId };

export interface JournalEntry {
  id: string;
  title: string;
  content: string;
  createdAt: string;
  updatedAt: string;
}

export function localDate(date = new Date()): string {
  return [
    date.getFullYear(),
    String(date.getMonth() + 1).padStart(2, '0'),
    String(date.getDate()).padStart(2, '0'),
  ].join('-');
}

export function recentDates(days = 7): string[] {
  const now = new Date();
  return Array.from({ length: days }, (_, index) => {
    const date = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    date.setDate(date.getDate() - (days - 1 - index));
    return localDate(date);
  });
}

export function displayDate(date: string): string {
  const [year, month, day] = date.split('-').map(Number);
  return new Date(year, month - 1, day).toLocaleDateString(undefined, {
    weekday: 'short', month: 'short', day: 'numeric',
  });
}

function moodPrefix(userId: string): string {
  if (!userId) throw new Error('Sign in to save a mood.');
  return `mindbridge:mood:${userId}:`;
}

function journalPrefix(userId: string): string {
  if (!userId) throw new Error('Sign in to save a journal entry.');
  return `mindbridge:journal:${userId}:`;
}

export function isMoodId(value: unknown): value is MoodId {
  return MOODS.some((mood) => mood.id === value);
}

// Same key and plain-string value used by the original HomeScreen.
export async function saveMood(userId: string, mood: MoodId, date = localDate()): Promise<MoodEntry> {
  if (!isMoodId(mood) || !/^\d{4}-\d{2}-\d{2}$/.test(date)) {
    throw new Error('Invalid mood or date.');
  }
  await AsyncStorage.setItem(moodPrefix(userId) + date, mood);
  return { date, mood };
}

export async function getMoods(userId: string): Promise<MoodEntry[]> {
  const prefix = moodPrefix(userId);
  const keys = (await AsyncStorage.getAllKeys()).filter(
    (key) => key.startsWith(prefix) && /^\d{4}-\d{2}-\d{2}$/.test(key.slice(prefix.length)),
  );
  if (!keys.length) return [];
  const pairs = await AsyncStorage.multiGet(keys);
  return pairs.flatMap(([key, value]) =>
    isMoodId(value) ? [{ date: key.slice(prefix.length), mood: value }] : [],
  ).sort((a, b) => b.date.localeCompare(a.date));
}

export async function deleteMood(userId: string, date: string): Promise<void> {
  await AsyncStorage.removeItem(moodPrefix(userId) + date);
}

function parseEntry(raw: string, expectedId: string): JournalEntry {
  const entry: unknown = JSON.parse(raw);
  if (
    typeof entry !== 'object' || entry === null ||
    !('id' in entry) || entry.id !== expectedId ||
    !('title' in entry) || typeof entry.title !== 'string' ||
    !('content' in entry) || typeof entry.content !== 'string' ||
    !('createdAt' in entry) || typeof entry.createdAt !== 'string' ||
    !Number.isFinite(Date.parse(entry.createdAt)) ||
    !('updatedAt' in entry) || typeof entry.updatedAt !== 'string' ||
    !Number.isFinite(Date.parse(entry.updatedAt))
  ) throw new Error('A journal entry could not be read.');
  return {
    id: expectedId,
    title: entry.title,
    content: entry.content,
    createdAt: entry.createdAt,
    updatedAt: entry.updatedAt,
  };
}

// One key per entry prevents unrelated entries from being overwritten.
export async function getJournalEntries(userId: string): Promise<JournalEntry[]> {
  const prefix = journalPrefix(userId);
  const keys = (await AsyncStorage.getAllKeys()).filter((key) => key.startsWith(prefix));
  if (!keys.length) return [];
  const pairs = await AsyncStorage.multiGet(keys);
  return pairs.flatMap(([key, value]) =>
    value === null ? [] : [parseEntry(value, key.slice(prefix.length))],
  ).sort((a, b) => b.updatedAt.localeCompare(a.updatedAt));
}

export function newJournalId(): string {
  return `${Date.now()}-${Math.random().toString(36).slice(2, 12)}`;
}

export async function saveJournalEntry(userId: string, entry: JournalEntry): Promise<void> {
  const title = entry.title.trim();
  const content = entry.content.trim();
  if (!title || title.length > 80 || !content || content.length > 4000) {
    throw new Error('Enter a title and journal text within the limits.');
  }
  if (!/^[a-zA-Z0-9-]+$/.test(entry.id)) throw new Error('Invalid entry ID.');
  await AsyncStorage.setItem(
    journalPrefix(userId) + entry.id,
    JSON.stringify({ ...entry, title, content }),
  );
}

export async function deleteJournalEntry(userId: string, id: string): Promise<void> {
  await AsyncStorage.removeItem(journalPrefix(userId) + id);
}
