export type Mood = {
  id: string;
  label: string;
  emoji: string;
  color: string;
};

export const MOODS: Mood[] = [
  { id: 'great', label: 'Great', emoji: '😄', color: '#27AE60' },
  { id: 'good',  label: 'Good',  emoji: '🙂', color: '#2ECC71' },
  { id: 'okay',  label: 'Okay',  emoji: '😐', color: '#F39C12' },
  { id: 'low',   label: 'Low',   emoji: '😔', color: '#E67E22' },
  { id: 'bad',   label: 'Bad',   emoji: '😢', color: '#E74C3C' },
];