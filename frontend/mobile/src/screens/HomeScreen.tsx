import React, {
  useEffect,
  useRef,
  useState,
} from 'react';

import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Pressable,
  Alert,
  Animated,
  AccessibilityInfo,
  ActivityIndicator,
} from 'react-native';

import { SafeAreaView } from
  'react-native-safe-area-context';

import { Ionicons } from '@expo/vector-icons';

import type { BottomTabScreenProps } from
  '@react-navigation/bottom-tabs';

import AsyncStorage from
  '@react-native-async-storage/async-storage';

import * as Haptics from 'expo-haptics';

import { StatusBar } from 'expo-status-bar';

import BrandLogo from '../components/BrandLogo';

import { useAuth } from '../context/AuthContext';

import type { AppTabParamList } from
  '../navigation/AppNavigator';

// ==========================================
// TYPES
// ==========================================

type Props = BottomTabScreenProps<
  AppTabParamList,
  'Home'
>;

type IconName = keyof typeof Ionicons.glyphMap;

// ==========================================
// COLOR PALETTE
// ==========================================

const C = {
  background: '#EEEBE4',
  card: '#FAF9F6',
  lavender: '#B2ADE2',
  lavenderDark: '#655B96',
  text: '#050505',
  muted: '#4E545A',
  beige: '#E5DFCF',
  blue: '#DCEBF1',
  peach: '#F4DFD0',
  green: '#E4E6D8',
  border: '#D8D4CC',
  success: '#26734D',
};

// ==========================================
// MOOD DATA
// ==========================================

const MOODS = [
  {
    id: 'great',
    emoji: '😄',
    label: 'Great',
  },
  {
    id: 'good',
    emoji: '🙂',
    label: 'Good',
  },
  {
    id: 'okay',
    emoji: '😐',
    label: 'Okay',
  },
  {
    id: 'low',
    emoji: '😔',
    label: 'Low',
  },
  {
    id: 'bad',
    emoji: '😢',
    label: 'Bad',
  },
] as const;

type MoodId = typeof MOODS[number]['id'];

// ==========================================
// ACTIVITY CARDS
// ==========================================

interface Activity {
  title: string;
  subtitle: string;
  icon: IconName;
  color: string;
  route: keyof AppTabParamList;
}

const ACTIVITIES: Activity[] = [
  {
    title: 'AI companion',
    subtitle: 'Talk it through',
    icon: 'chatbubbles-outline',
    color: C.blue,
    route: 'Chat',
  },
  {
    title: 'My journal',
    subtitle: 'Reflect on your day',
    icon: 'book-outline',
    color: C.peach,
    route: 'Journal',
  },
  {
    title: 'Just breathe',
    subtitle: 'Find your inner calm',
    icon: 'leaf-outline',
    color: C.green,
    route: 'Breathe',
  },
  {
    title: 'Find support',
    subtitle: 'Explore therapists',
    icon: 'people-outline',
    color: C.beige,
    route: 'Therapist',
  },
];

// ==========================================
// DAILY WELLNESS TIPS
// ==========================================

const WELLNESS_TIPS = [
  'You do not have to do everything today.',
  'Take a short break and drink some water.',
  'Give yourself permission to rest.',
  'Focus on progress, not perfection.',
  'Take a moment to notice something good.',
  'Small steps are still steps forward.',
  'Make time for something you enjoy.',
];

// ==========================================
// HELPER FUNCTIONS
// ==========================================

function getGreeting(): string {
  const hour = new Date().getHours();

  if (hour < 12) {
    return 'Good morning,';
  }

  if (hour < 18) {
    return 'Good afternoon,';
  }

  return 'Good evening,';
}

function getLocalDate(): string {
  const now = new Date();

  const year = now.getFullYear();

  const month = String(
    now.getMonth() + 1
  ).padStart(2, '0');

  const day = String(
    now.getDate()
  ).padStart(2, '0');

  return `${year}-${month}-${day}`;
}

// ==========================================
// HOME SCREEN
// ==========================================

export default function HomeScreen({
  navigation,
}: Props) {
  const { user, signOut } = useAuth();

  // ----------------------------------------
  // STATE
  // ----------------------------------------

  const [selectedMood, setSelectedMood] =
    useState<MoodId | null>(null);

  const [savingMood, setSavingMood] =
    useState(false);

  const [loadingMood, setLoadingMood] =
    useState(true);

  const [loggingOut, setLoggingOut] =
    useState(false);

  const [reduceMotion, setReduceMotion] =
    useState(false);

  const savingRef = useRef(false);

  const logoutRef = useRef(false);

  const scrollRef = useRef<React.ComponentRef<typeof ScrollView>>(null);

  const moodPosition = useRef(0);

  // ----------------------------------------
  // ANIMATION VALUES
  // ----------------------------------------

  const headerAnim =
    useRef(new Animated.Value(0)).current;

  const heroAnim =
    useRef(new Animated.Value(0)).current;

  const moodAnim =
    useRef(new Animated.Value(0)).current;

  const activityAnim =
    useRef(new Animated.Value(0)).current;

  const moodScale =
    useRef(new Animated.Value(1)).current;

  const mascotFloat =
    useRef(new Animated.Value(0)).current;

  // ----------------------------------------
  // PERSONALIZED USER NAME
  // ----------------------------------------

  const rawName =
    user?.user_metadata?.full_name;

  const name =
    typeof rawName === 'string' &&
    rawName.trim()
      ? rawName.trim().split(/\s+/)[0]
      : 'Friend';

  const displayName =
    name.charAt(0).toUpperCase() +
    name.slice(1);

  const tip =
    WELLNESS_TIPS[new Date().getDay()];

  // Each user has a separate daily mood key.

  const moodStorageKey = user?.id
    ? `mindbridge:mood:${user.id}:${getLocalDate()}`
    : null;

  // ----------------------------------------
  // ENTRANCE ANIMATIONS
  // ----------------------------------------

  useEffect(() => {
    let active = true;

    let entrance:
      Animated.CompositeAnimation | undefined;

    let floating:
      Animated.CompositeAnimation | undefined;

    AccessibilityInfo.isReduceMotionEnabled()
      .catch(() => false)
      .then((reduced) => {
        if (!active) return;

        setReduceMotion(reduced);

        const values = [
          headerAnim,
          heroAnim,
          moodAnim,
          activityAnim,
        ];

        // Accessibility support
        if (reduced) {
          values.forEach((value) => {
            value.setValue(1);
          });

          return;
        }

        // Staggered fade and slide animations
        entrance = Animated.stagger(
          130,
          values.map((value) =>
            Animated.timing(value, {
              toValue: 1,
              duration: 450,
              useNativeDriver: true,
            })
          )
        );

        entrance.start();

        // Gentle floating brain animation
        floating = Animated.loop(
          Animated.sequence([
            Animated.timing(mascotFloat, {
              toValue: -7,
              duration: 1800,
              useNativeDriver: true,
              isInteraction: false,
            }),

            Animated.timing(mascotFloat, {
              toValue: 0,
              duration: 1800,
              useNativeDriver: true,
              isInteraction: false,
            }),
          ])
        );

        floating.start();
      });

    return () => {
      active = false;

      entrance?.stop();

      floating?.stop();
    };
  }, [
    headerAnim,
    heroAnim,
    moodAnim,
    activityAnim,
    mascotFloat,
  ]);

  // ----------------------------------------
  // RESTORE SAVED DAILY MOOD
  // ----------------------------------------

  useEffect(() => {
    let active = true;

    setSelectedMood(null);
    setLoadingMood(true);

    if (!moodStorageKey) {
      setLoadingMood(false);
      return;
    }

    AsyncStorage.getItem(moodStorageKey)
      .then((saved) => {
        if (!active) return;

        const validMood = MOODS.find(
          (mood) => mood.id === saved
        );

        setSelectedMood(
          validMood?.id ?? null
        );
      })
      .catch(() => {
        if (!active) return;

        Alert.alert(
          'Unable to load mood',
          'Your saved mood could not be loaded.'
        );
      })
      .finally(() => {
        if (active) {
          setLoadingMood(false);
        }
      });

    return () => {
      active = false;
    };
  }, [moodStorageKey]);

  // ----------------------------------------
  // REUSABLE ANIMATION STYLE
  // ----------------------------------------

  const animatedSection = (
    value: Animated.Value
  ) => ({
    opacity: value,

    transform: [
      {
        translateY: value.interpolate({
          inputRange: [0, 1],
          outputRange: [20, 0],
        }),
      },
    ],
  });

  // ----------------------------------------
  // SAVE MOOD
  // ----------------------------------------

  const handleMood = async (
    id: MoodId
  ) => {
    if (
      !moodStorageKey ||
      savingRef.current ||
      loadingMood
    ) {
      return;
    }

    savingRef.current = true;

    setSavingMood(true);

    try {
      await AsyncStorage.setItem(
        moodStorageKey,
        id
      );

      setSelectedMood(id);

      // Gentle vibration feedback
      void Haptics.selectionAsync()
        .catch(() => {});

      // Bounce animation
      if (!reduceMotion) {
        moodScale.setValue(0.85);

        Animated.spring(moodScale, {
          toValue: 1,
          friction: 4,
          tension: 100,
          useNativeDriver: true,
        }).start();
      }
    } catch {
      Alert.alert(
        'Unable to save mood',
        'Please try again.'
      );
    } finally {
      savingRef.current = false;

      setSavingMood(false);
    }
  };

  // ----------------------------------------
  // LOGOUT CONFIRMATION
  // ----------------------------------------

  const handleLogout = () => {
    if (logoutRef.current) return;

    Alert.alert(
      'Sign out',
      'Are you sure you want to sign out?',
      [
        {
          text: 'Cancel',
          style: 'cancel',
        },

        {
          text: 'Sign out',
          style: 'destructive',

          onPress: async () => {
            if (logoutRef.current) return;

            logoutRef.current = true;

            setLoggingOut(true);

            try {
              await signOut();
            } catch {
              Alert.alert(
                'Unable to sign out',
                'Please try again.'
              );
            } finally {
              logoutRef.current = false;

              setLoggingOut(false);
            }
          },
        },
      ]
    );
  };

  // ----------------------------------------
  // SCROLL TO MOOD SECTION
  // ----------------------------------------

  const scrollToMood = () => {
    scrollRef.current?.scrollTo({
      y: Math.max(
        0,
        moodPosition.current - 12
      ),

      animated: !reduceMotion,
    });
  };

  // ========================================
  // SCREEN UI
  // ========================================

  return (
    <SafeAreaView
      style={styles.safe}
      edges={['top', 'left', 'right']}
    >
      <StatusBar style="dark" />

      <ScrollView
        ref={scrollRef}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={
          styles.container
        }
      >
        {/* ============================== */}
        {/* HEADER */}
        {/* ============================== */}

        <Animated.View
          style={[
            styles.header,
            animatedSection(headerAnim),
          ]}
        >
          <View style={styles.headerText}>
            <Text style={styles.greeting}>
              {getGreeting()}
            </Text>

            <Text style={styles.username}>
              Hello, {displayName}!
            </Text>

            <Text style={styles.subtitle}>
              Let's take care of your mind.
            </Text>
          </View>

          <Pressable
            style={({ pressed }) => [
              styles.profileButton,
              pressed && styles.pressed,
            ]}
            onPress={handleLogout}
            disabled={loggingOut}
            accessibilityRole="button"
            accessibilityLabel="Sign out"
          >
            {loggingOut ? (
              <ActivityIndicator
                size="small"
                color={C.text}
              />
            ) : (
              <Ionicons
                name="log-out-outline"
                size={23}
                color={C.text}
              />
            )}
          </Pressable>
        </Animated.View>

        {/* ============================== */}
        {/* WELLNESS HERO CARD */}
        {/* ============================== */}

        <Animated.View
          style={[
            styles.heroCard,
            animatedSection(heroAnim),
          ]}
        >
          <View style={styles.heroCircle} />

          <View
            style={styles.heroSmallCircle}
          />

          <View style={styles.heroContent}>
            <View style={styles.heroText}>
              <Text style={styles.eyebrow}>
                DAILY WELLNESS
              </Text>

              <Text style={styles.heroTitle}>
                Small steps.{'\n'}
                Better days.
              </Text>

              <Text
                style={styles.heroSubtitle}
              >
                Give your mind a little
                kindness today.
              </Text>
            </View>

            {/* Floating brain mascot */}

            <Animated.View
              style={[
                styles.mascot,
                {
                  transform: [
                    {
                      translateY: mascotFloat,
                    },
                  ],
                },
              ]}
            >
              <BrandLogo
                size={125}
                showBackground={false}
              />
            </Animated.View>
          </View>

          <Pressable
            style={({ pressed }) => [
              styles.heroButton,
              pressed && styles.pressed,
            ]}
            onPress={scrollToMood}
            accessibilityRole="button"
          >
            <Text
              style={styles.heroButtonText}
            >
              Start your check-in
            </Text>

            <Ionicons
              name="arrow-forward-outline"
              size={19}
              color={C.text}
            />
          </Pressable>
        </Animated.View>

        {/* ============================== */}
        {/* DAILY MOOD CHECK-IN */}
        {/* ============================== */}

        <Animated.View
          onLayout={(event) => {
            moodPosition.current =
              event.nativeEvent.layout.y;
          }}
          style={animatedSection(moodAnim)}
        >
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>
              How do you feel?
            </Text>


          </View>

          <View style={styles.moodCard}>
            <Text style={styles.moodCaption}>
              Take a moment to check in
              with yourself.
            </Text>

            <View style={styles.moodRow}>
              {MOODS.map((mood) => {
                const selected =
                  selectedMood === mood.id;

                return (
                  <Pressable
                    key={mood.id}
                    style={styles.moodItem}
                    disabled={
                      savingMood || loadingMood
                    }
                    onPress={() =>
                      handleMood(mood.id)
                    }
                    accessibilityRole="button"
                    accessibilityLabel={
                      mood.label
                    }
                    accessibilityState={{
                      selected,
                      disabled:
                        savingMood ||
                        loadingMood,
                    }}
                  >
                    <Animated.View
                      style={[
                        styles.emojiCircle,

                        selected &&
                          styles.selectedMood,

                        selected && {
                          transform: [
                            {
                              scale: moodScale,
                            },
                          ],
                        },
                      ]}
                    >
                      <Text
                        style={styles.emoji}
                      >
                        {mood.emoji}
                      </Text>
                    </Animated.View>

                    <Text
                      style={[
                        styles.moodLabel,

                        selected &&
                          styles.selectedLabel,
                      ]}
                    >
                      {mood.label}
                    </Text>
                  </Pressable>
                );
              })}
            </View>

            {(loadingMood || savingMood) && (
              <ActivityIndicator
                size="small"
                color={C.lavenderDark}
                style={{ marginTop: 16 }}
              />
            )}

            {selectedMood &&
              !savingMood &&
              !loadingMood && (
                <View
                  style={styles.savedMessage}
                  accessibilityLiveRegion="polite"
                >
                  <Ionicons
                    name="checkmark-circle-outline"
                    size={17}
                    color={C.success}
                  />

                  <Text
                    style={styles.savedText}
                  >
                    Today's mood is saved.
                  </Text>
                </View>
              )}
          </View>
        </Animated.View>

        {/* ============================== */}
        {/* WELLNESS ACTIVITY CARDS */}
        {/* ============================== */}

        <Animated.View
          style={animatedSection(activityAnim)}
        >
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>
              Your wellness space
            </Text>
          </View>

          <View style={styles.activityGrid}>
            {ACTIVITIES.map((activity) => (
              <Pressable
                key={activity.title}
                onPress={() => {
                  void Haptics.selectionAsync()
                    .catch(() => {});

                  navigation.navigate(
                    activity.route
                  );
                }}
                accessibilityRole="button"
                accessibilityLabel={
                  activity.title
                }
                style={({ pressed }) => [
                  styles.activityCard,

                  {
                    backgroundColor:
                      activity.color,
                  },

                  pressed && styles.pressed,
                ]}
              >
                <View
                  style={styles.activityTop}
                >
                  <View
                    style={styles.activityIcon}
                  >
                    <Ionicons
                      name={activity.icon}
                      size={23}
                      color={C.text}
                    />
                  </View>

                  <Ionicons
                    name="arrow-forward-outline"
                    size={19}
                    color={C.text}
                  />
                </View>

                <Text
                  style={styles.activityTitle}
                >
                  {activity.title}
                </Text>

                <Text
                  style={
                    styles.activitySubtitle
                  }
                >
                  {activity.subtitle}
                </Text>
              </Pressable>
            ))}
          </View>

          {/* ============================ */}
          {/* DAILY WELLNESS TIP */}
          {/* ============================ */}

          <View style={styles.tipCard}>
            <View style={styles.tipIcon}>
              <Ionicons
                name="sunny-outline"
                size={27}
                color="#986211"
              />
            </View>

            <View style={styles.tipContent}>
              <Text style={styles.tipTitle}>
                Today's gentle reminder
              </Text>

              <Text style={styles.tipText}>
                {tip}
              </Text>
            </View>
          </View>

          {/* ============================ */}
          {/* FOOTER */}
          {/* ============================ */}

          <View style={styles.footerContainer}>
            <Text style={styles.footerBrand}>
              MindBridge AI
            </Text>

            <Text style={styles.footer}>
              Bridging minds.
              Building better days.
            </Text>
          </View>
        </Animated.View>
      </ScrollView>
    </SafeAreaView>
  );
}

// ==========================================
// STYLES
// ==========================================

const styles = StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: C.background,
  },

  container: {
    paddingHorizontal: 20,
    paddingTop: 16,
    paddingBottom: 30,
  },

  // HEADER

  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
    marginBottom: 26,
  },

  headerText: {
    flex: 1,
  },

  greeting: {
    fontSize: 15,
    color: C.muted,
  },

  username: {
    fontSize: 32,
    fontWeight: '800',
    color: C.text,
    letterSpacing: -1.2,
    marginTop: 4,
  },

  subtitle: {
    fontSize: 13,
    color: C.muted,
    marginTop: 5,
  },

  profileButton: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: C.beige,
    alignItems: 'center',
    justifyContent: 'center',
  },

  // HERO CARD

  heroCard: {
    backgroundColor: C.lavender,
    borderRadius: 30,
    padding: 20,
    overflow: 'hidden',
    marginBottom: 28,
  },

  heroCircle: {
    position: 'absolute',
    width: 210,
    height: 210,
    borderRadius: 105,
    backgroundColor: '#D5CFED',
    right: -65,
    top: -45,
  },

  heroSmallCircle: {
    position: 'absolute',
    width: 90,
    height: 90,
    borderRadius: 45,
    backgroundColor: '#C5BFE9',
    left: -30,
    bottom: -35,
  },

  heroContent: {
    flexDirection: 'row',
    alignItems: 'center',
    minHeight: 150,
  },

  heroText: {
    flex: 1,
  },

  eyebrow: {
    fontSize: 10,
    fontWeight: '700',
    letterSpacing: 1.2,
    color: '#51455E',
    marginBottom: 12,
  },

  heroTitle: {
    fontSize: 28,
    lineHeight: 33,
    fontWeight: '800',
    letterSpacing: -1,
    color: C.text,
  },

  heroSubtitle: {
    fontSize: 13,
    lineHeight: 20,
    color: '#39344D',
    marginTop: 12,
  },

  mascot: {
    width: 125,
    alignItems: 'center',
    justifyContent: 'center',
  },

  heroButton: {
    backgroundColor: C.card,
    borderRadius: 30,
    minHeight: 48,
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: 10,
    marginTop: 20,
    paddingHorizontal: 12,
  },

  heroButtonText: {
    fontSize: 14,
    fontWeight: '700',
    color: C.text,
  },

  pressed: {
    opacity: 0.75,
  },

  // SECTION HEADINGS

  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
    marginBottom: 14,
  },

  sectionTitle: {
    flexShrink: 1,
    fontSize: 21,
    fontWeight: '700',
    color: C.text,
    letterSpacing: -0.5,
  },

  historyButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },

  link: {
    color: C.lavenderDark,
    fontSize: 13,
    fontWeight: '600',
  },

  // MOOD CARD

  moodCard: {
    backgroundColor: C.card,
    borderRadius: 26,
    padding: 16,
    marginBottom: 28,
  },

  moodCaption: {
    fontSize: 13,
    color: C.muted,
    lineHeight: 19,
    marginBottom: 20,
  },

  moodRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 4,
  },

  moodItem: {
    flex: 1,
    alignItems: 'center',
  },

  emojiCircle: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: C.background,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1.5,
    borderColor: 'transparent',
  },

  selectedMood: {
    backgroundColor: C.lavender,
    borderColor: C.lavenderDark,
  },

  emoji: {
    fontSize: 24,
  },

  moodLabel: {
    fontSize: 11,
    color: C.muted,
    marginTop: 8,
  },

  selectedLabel: {
    color: C.text,
    fontWeight: '700',
  },

  savedMessage: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    marginTop: 18,
  },

  savedText: {
    fontSize: 12,
    color: C.success,
  },

  // ACTIVITY GRID

  activityGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    rowGap: 12,
  },

  activityCard: {
    width: '48%',
    minHeight: 150,
    borderRadius: 25,
    padding: 16,
  },

  activityTop: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 18,
  },

  activityIcon: {
    width: 43,
    height: 43,
    borderRadius: 22,
    backgroundColor: C.card,
    alignItems: 'center',
    justifyContent: 'center',
  },

  activityTitle: {
    fontSize: 17,
    fontWeight: '700',
    color: C.text,
  },

  activitySubtitle: {
    fontSize: 12,
    color: C.muted,
    lineHeight: 18,
    marginTop: 6,
  },

  // WELLNESS TIP

  tipCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: C.card,
    borderRadius: 24,
    padding: 18,
    gap: 14,
    marginTop: 24,
  },

  tipIcon: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: '#F7EAD3',
    alignItems: 'center',
    justifyContent: 'center',
  },

  tipContent: {
    flex: 1,
  },

  tipTitle: {
    fontSize: 14,
    fontWeight: '700',
    color: C.text,
  },

  tipText: {
    fontSize: 13,
    lineHeight: 20,
    color: C.muted,
    marginTop: 5,
  },

  // FOOTER

  footerContainer: {
    alignItems: 'center',
    marginTop: 28,
    marginBottom: 10,
  },

  footerBrand: {
    fontSize: 14,
    fontWeight: '700',
    color: C.lavenderDark,
  },

  footer: {
    textAlign: 'center',
    color: C.muted,
    fontSize: 11,
    marginTop: 6,
  },
});