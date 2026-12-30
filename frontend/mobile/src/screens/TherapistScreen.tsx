import React, { useCallback, useState } from 'react';
import {
  ActivityIndicator, Pressable, RefreshControl, ScrollView,
  StyleSheet, Text, TextInput, View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useFocusEffect } from '@react-navigation/native';
import type { BottomTabScreenProps } from '@react-navigation/bottom-tabs';
import type { AppTabParamList } from '../navigation/AppNavigator';
import { supabase } from '../lib/supabase';
import { W } from '../constants/wellnessTheme';

type Props = BottomTabScreenProps<AppTabParamList, 'Therapist'>;
type Category = 'all' | 'psychologist' | 'psychiatrist' | 'therapist' | 'counselor' | 'doctor';
type Profile = {
  id: string; full_name: string; profession: string; qualifications: string | null;
  specialties: string[] | null; experience_years: number | null; city: string;
  clinic_name: string | null; clinic_address: string | null;
  consultation_fee: number | null; consultation_type: string[] | null;
  languages: string[] | null; is_demo: boolean; verified: boolean;
};

const CATEGORIES: { id: Category; label: string }[] = [
  { id: 'all', label: 'All' }, { id: 'psychologist', label: 'Psychologists' },
  { id: 'therapist', label: 'Therapists' }, { id: 'psychiatrist', label: 'Psychiatrists' },
  { id: 'counselor', label: 'Counselors' }, { id: 'doctor', label: 'Doctors' },
];

function label(value: string) {
  return value.charAt(0).toUpperCase() + value.slice(1);
}

function ProfileCard({ profile }: { profile: Profile }) {
  const [expanded, setExpanded] = useState(false);
  const p = profile;
  const accent = p.profession === 'psychiatrist' ? W.blue :
    p.profession === 'therapist' ? W.green : W.primaryLight;
  return (
    <View style={s.card}>
      <View style={s.row}>
        <View style={[s.avatar, { backgroundColor: accent }]}>
          <Ionicons name="person-outline" size={29} color={W.primaryDark} />
        </View>
        <View style={s.flex}>
          <Text style={s.name}>{p.full_name}</Text>
          <Text style={s.role}>{label(p.profession)}</Text>
          {!!p.qualifications && <Text style={s.secondary}>{p.qualifications}</Text>}
        </View>
      </View>
      <View style={s.tags}>
        {(p.specialties ?? []).map((item, i) => (
          <View key={`${item}-${i}`} style={[s.tag, { backgroundColor: accent }]}>
            <Text style={s.tagText}>{item}</Text>
          </View>
        ))}
      </View>
      <View style={s.meta}>
        <View style={[s.row, s.flex]}>
          <Ionicons name="location-outline" size={18} color={W.primaryDark} />
          <Text style={s.secondary}>{p.city}</Text>
        </View>
        <Text style={s.fee}>
          {p.consultation_fee == null ? 'Fee not listed' : `Rs. ${Number(p.consultation_fee).toLocaleString()}`}
        </Text>
      </View>
      {p.experience_years != null && <Text style={s.secondary}>{p.experience_years} years (demo)</Text>}
      <Text style={s.secondary}>
        {(p.consultation_type ?? []).map((t) => t === 'in_person' ? 'In-person' : label(t)).join(' · ') || 'Consultation type not listed'}
      </Text>
      <View style={s.demo}><Text style={s.demoText}>Fictional profile · Not available for booking</Text></View>
      {expanded && (
        <View style={s.detail}>
          <Text style={s.detailLabel}>Clinic</Text>
          <Text style={s.secondary}>{p.clinic_name || 'Not provided'}</Text>
          {!!p.clinic_address && <Text style={s.secondary}>{p.clinic_address}</Text>}
          <Text style={s.detailLabel}>Languages</Text>
          <Text style={s.secondary}>{p.languages?.join(', ') || 'Not provided'}</Text>
          <Text style={s.secondary}>This record is a software demonstration, not a real provider.</Text>
        </View>
      )}
      <Pressable
        accessibilityRole="button"
        accessibilityState={{ expanded }}
        onPress={() => setExpanded((v) => !v)}
        style={[s.button, { backgroundColor: accent }]}
      >
        <Text style={s.buttonText}>{expanded ? 'Hide profile details' : 'View profile details'}</Text>
        <Ionicons name={expanded ? 'chevron-up' : 'chevron-down'} size={18} color={W.text} />
      </Pressable>
    </View>
  );
}

export default function TherapistScreen({ navigation }: Props) {
  const [profiles, setProfiles] = useState<Profile[]>([]);
  const [category, setCategory] = useState<Category>('all');
  const [query, setQuery] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [revision, setRevision] = useState(0);

  // Rerun on return to this tab or after pulling to refresh.
  useFocusEffect(useCallback(() => {
    let active = true;
    setLoading(true);
    setError('');
    async function load() {
      try {
        const { data, error: dbError } = await supabase
          .from('professionals')
          .select('id,full_name,profession,qualifications,specialties,experience_years,city,clinic_name,clinic_address,consultation_fee,consultation_type,languages,is_demo,verified')
          .eq('is_demo', true)
          .order('consultation_fee', { ascending: true, nullsFirst: false });
        if (dbError) throw dbError;
        if (active) setProfiles((data ?? []) as Profile[]);
      } catch {
        if (active) {
          setProfiles([]);
          setError('Could not load the directory. Check your connection and try again.');
        }
      } finally { if (active) setLoading(false); }
    }
    void load();
    return () => { active = false; };
  }, [revision]));

  const search = query.trim().toLowerCase();
  const filtered = profiles.filter((p) => {
    const matchesType = category === 'all' || p.profession === category;
    const searchable = [p.full_name, p.profession, p.city, p.qualifications, p.clinic_name, ...(p.specialties ?? [])].join(' ').toLowerCase();
    return matchesType && searchable.includes(search);
  });

  return (
    <SafeAreaView style={s.safe} edges={['top', 'left', 'right']}>
      <ScrollView
        contentContainerStyle={s.container}
        keyboardShouldPersistTaps="handled"
        refreshControl={<RefreshControl refreshing={loading} onRefresh={() => setRevision((n) => n + 1)} tintColor={W.primaryDark} />}
        showsVerticalScrollIndicator={false}
      >
        <Pressable accessibilityRole="button" accessibilityLabel="Return to Home" style={s.back} onPress={() => navigation.navigate('Home')}>
          <Ionicons name="arrow-back-outline" size={24} color={W.text} />
        </Pressable>
        <Text style={s.title}>Find support.</Text>
        <Text style={s.subtitle}>Explore our demonstration directory.</Text>
        <View style={s.search}>
          <Ionicons name="search-outline" size={22} color={W.primaryDark} />
          <TextInput style={s.input} value={query} onChangeText={setQuery}
            placeholder="Name, city or specialty" placeholderTextColor={W.muted}
            accessibilityLabel="Search professional directory" autoCorrect={false} />
          {!!query && <Pressable onPress={() => setQuery('')} accessibilityRole="button" accessibilityLabel="Clear search"><Ionicons name="close-circle-outline" size={22} color={W.muted} /></Pressable>}
        </View>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={s.filters}>
          {CATEGORIES.map((item) => (
            <Pressable key={item.id} accessibilityRole="button" accessibilityState={{ selected: category === item.id }}
              style={[s.chip, category === item.id && s.chipActive]} onPress={() => setCategory(item.id)}>
              <Text style={s.tagText}>{item.label}</Text>
            </Pressable>
          ))}
        </ScrollView>
        <View style={s.notice}><Ionicons name="information-circle-outline" size={21} color="#805517" />
          <Text style={[s.demoText, s.flex]}>All listings are fictional test records, not verified healthcare providers.</Text>
        </View>
        {loading ? <ActivityIndicator color={W.primaryDark} size="large" style={s.loader} />
          : error ? <View style={s.card}><Text style={s.error}>{error}</Text>
            <Pressable style={[s.button, { backgroundColor: W.primaryLight }]} onPress={() => setRevision((n) => n + 1)}><Text style={s.buttonText}>Try again</Text></Pressable></View>
          : <>
            <Text style={s.count}>{filtered.length} demo {filtered.length === 1 ? 'profile' : 'profiles'}</Text>
            {filtered.length === 0 ? <View style={s.card}><Text style={s.name}>No matching profiles</Text><Text style={s.secondary}>Try another category or search term.</Text></View>
              : filtered.map((profile) => <ProfileCard key={profile.id} profile={profile} />)}
          </>}
      </ScrollView>
    </SafeAreaView>
  );
}

const s = StyleSheet.create({
  safe: { flex: 1, backgroundColor: W.background },
  container: { padding: 20, paddingBottom: 36, gap: 16 },
  flex: { flex: 1, minWidth: 0 },
  row: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  back: { width: 46, height: 46, borderRadius: 23, backgroundColor: W.card, alignItems: 'center', justifyContent: 'center' },
  title: { fontSize: 36, fontWeight: '800', letterSpacing: -1.4, color: W.text },
  subtitle: { fontSize: 14, color: W.muted, marginTop: -8 },
  search: { flexDirection: 'row', alignItems: 'center', backgroundColor: W.card, borderRadius: 25, minHeight: 56, paddingHorizontal: 16, gap: 10 },
  input: { flex: 1, fontSize: 15, color: W.text, paddingVertical: 12 },
  filters: { gap: 8, paddingBottom: 2 },
  chip: { paddingHorizontal: 15, minHeight: 44, justifyContent: 'center', backgroundColor: W.card, borderRadius: 22 },
  chipActive: { backgroundColor: W.primary },
  notice: { flexDirection: 'row', alignItems: 'center', gap: 8, backgroundColor: W.warning, borderRadius: 16, padding: 13 },
  card: { backgroundColor: W.card, borderRadius: 26, padding: 18, gap: 12 },
  avatar: { height: 56, width: 56, borderRadius: 20, alignItems: 'center', justifyContent: 'center' },
  name: { fontSize: 17, fontWeight: '700', color: W.text },
  role: { fontSize: 14, fontWeight: '600', color: W.primaryDark, marginTop: 3 },
  secondary: { color: W.muted, fontSize: 13, lineHeight: 20 },
  tags: { flexDirection: 'row', flexWrap: 'wrap', gap: 6 },
  tag: { paddingHorizontal: 10, paddingVertical: 6, borderRadius: 20 },
  tagText: { color: W.text, fontSize: 12, fontWeight: '600' },
  meta: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', borderTopWidth: 1, borderTopColor: W.border, paddingTop: 12, gap: 8 },
  fee: { fontSize: 17, fontWeight: '700', color: W.primaryDark },
  demo: { backgroundColor: W.warning, borderRadius: 12, padding: 10 },
  demoText: { color: '#805517', fontSize: 12, lineHeight: 18 },
  detail: { backgroundColor: W.background, borderRadius: 16, padding: 14, gap: 6 },
  detailLabel: { fontSize: 13, fontWeight: '700', color: W.text },
  button: { flexDirection: 'row', justifyContent: 'center', alignItems: 'center', minHeight: 48, borderRadius: 26, gap: 8, padding: 10 },
  buttonText: { fontWeight: '700', fontSize: 14, color: W.text },
  loader: { marginVertical: 28 },
  count: { color: W.muted, fontSize: 13 },
  error: { color: W.danger, lineHeight: 20 },
});
