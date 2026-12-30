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
  Animated,
  AccessibilityInfo,
  AppState,
  Alert,
} from 'react-native';

import { SafeAreaView } from
  'react-native-safe-area-context';

import { Ionicons } from '@expo/vector-icons';

import * as Haptics from 'expo-haptics';

import AsyncStorage from
  '@react-native-async-storage/async-storage';

import { useIsFocused } from
  '@react-navigation/native';

import { StatusBar } from 'expo-status-bar';

import { useAuth } from '../context/AuthContext';

// ==========================================
// COLORS
// ==========================================

const C = {
  background: '#EEEBE4',
  card: '#FAF9F6',
  primary: '#B2ADE2',
  primaryDark: '#655B96',
  primaryLight: '#E4DFF3',
  text: '#050505',
  muted: '#4E545A',
  green: '#E4E6D8',
  border: '#D8D4CC',
  success: '#26734D',
};

// ==========================================
// TYPES
// ==========================================

type PhaseName = 'Inhale' | 'Exhale' | 'Hold';

interface Phase {
  name: PhaseName;
  seconds: number;
  from: number;
  to: number;
}

interface Technique {
  id: string;
  title: string;
  description: string;
  phases: Phase[];
}

type SessionStatus =
  | 'idle'
  | 'running'
  | 'paused'
  | 'completed';

// ==========================================
// BREATHING TECHNIQUES
// ==========================================

const TECHNIQUES: Technique[] = [
  {
    id: 'relax',
    title: 'Relax',
    description: 'Inhale 4s · Exhale 6s',
    phases: [
      {
        name: 'Inhale',
        seconds: 4,
        from: 0.65,
        to: 1,
      },
      {
        name: 'Exhale',
        seconds: 6,
        from: 1,
        to: 0.65,
      },
    ],
  },
  {
    id: 'box',
    title: 'Box breathing',
    description: 'Inhale · Hold · Exhale · Hold',
    phases: [
      {
        name: 'Inhale',
        seconds: 4,
        from: 0.65,
        to: 1,
      },
      {
        name: 'Hold',
        seconds: 4,
        from: 1,
        to: 1,
      },
      {
        name: 'Exhale',
        seconds: 4,
        from: 1,
        to: 0.65,
      },
      {
        name: 'Hold',
        seconds: 4,
        from: 0.65,
        to: 0.65,
      },
    ],
  },
  {
    id: 'balance',
    title: 'Balance',
    description: 'Inhale 4s · Exhale 4s',
    phases: [
      {
        name: 'Inhale',
        seconds: 4,
        from: 0.65,
        to: 1,
      },
      {
        name: 'Exhale',
        seconds: 4,
        from: 1,
        to: 0.65,
      },
    ],
  },
];

const DURATIONS = [1, 3, 5];

// ==========================================
// HELPER FUNCTIONS
// ==========================================

function formatTime(seconds: number): string {
  const safeSeconds = Math.max(
    0,
    Math.ceil(seconds)
  );

  const minutes = Math.floor(safeSeconds / 60);

  const remaining = safeSeconds % 60;

  return `${String(minutes).padStart(2, '0')}:${String(
    remaining
  ).padStart(2, '0')}`;
}

function getCurrentPhase(
  technique: Technique,
  elapsed: number
) {
  const cycleDuration = technique.phases.reduce(
    (total, phase) => total + phase.seconds,
    0
  );

  const cycleIndex = Math.floor(
    elapsed / cycleDuration
  );

  let position = elapsed % cycleDuration;

  for (
    let index = 0;
    index < technique.phases.length;
    index++
  ) {
    const phase = technique.phases[index];

    if (position < phase.seconds) {
      return {
        phase,
        position,
        remaining: phase.seconds - position,
        key: `${cycleIndex}-${index}`,
      };
    }

    position -= phase.seconds;
  }

  return {
    phase: technique.phases[0],
    position: 0,
    remaining: technique.phases[0].seconds,
    key: `${cycleIndex}-0`,
  };
}

// ==========================================
// BREATHING SCREEN
// ==========================================

export default function BreathingScreen() {
  const { user } = useAuth();

  const isFocused = useIsFocused();

  const [technique, setTechnique] =
    useState<Technique>(TECHNIQUES[0]);

  const [duration, setDuration] = useState(1);

  const [status, setStatus] =
    useState<SessionStatus>('idle');

  const [elapsed, setElapsed] = useState(0);

  const [completedSessions, setCompletedSessions] =
    useState(0);

  const [storageReady, setStorageReady] =
    useState(false);

  const [reduceMotion, setReduceMotion] =
    useState(false);

  const circleScale =
    useRef(new Animated.Value(0.65)).current;

  const entrance =
    useRef(new Animated.Value(0)).current;

  const startTime = useRef(0);

  const previousElapsed = useRef(0);

  const lastPhase = useRef('');

  const completionSaved = useRef(false);

  const totalSeconds = duration * 60;

  const remainingSeconds = Math.max(
    0,
    totalSeconds - elapsed
  );

  const current = getCurrentPhase(
    technique,
    elapsed
  );

  const progress = Math.min(
    1,
    elapsed / totalSeconds
  );

  const sessionKey = user?.id
    ? `mindbridge:breathing:sessions:${user.id}`
    : null;

  const isRunning = status === 'running';

  const isActive =
    status === 'running' ||
    status === 'paused';

  // ========================================
  // ACCESSIBILITY AND ENTRANCE
  // ========================================

  useEffect(() => {
    let active = true;

    let animation:
      Animated.CompositeAnimation | undefined;

    const applyMotion = (reduced: boolean) => {
      if (!active) return;

      setReduceMotion(reduced);

      if (reduced) {
        entrance.stopAnimation();
        entrance.setValue(1);
      } else {
        animation = Animated.timing(entrance, {
          toValue: 1,
          duration: 500,
          useNativeDriver: true,
        });

        animation.start();
      }
    };

    AccessibilityInfo.isReduceMotionEnabled()
      .then(applyMotion)
      .catch(() => applyMotion(false));

    const subscription =
      AccessibilityInfo.addEventListener(
        'reduceMotionChanged',
        applyMotion
      );

    return () => {
      active = false;
      animation?.stop();
      subscription.remove();
    };
  }, [entrance]);

  // ========================================
  // LOAD COMPLETED SESSION COUNT
  // ========================================

  useEffect(() => {
    let active = true;

    setStorageReady(false);
    setCompletedSessions(0);

    if (!sessionKey) {
      setStorageReady(true);
      return;
    }

    AsyncStorage.getItem(sessionKey)
      .then(value => {
        if (!active) return;

        const count = Number(value ?? 0);

        setCompletedSessions(
          Number.isSafeInteger(count) && count >= 0
            ? count
            : 0
        );

        setStorageReady(true);
      })
      .catch(() => {
        if (!active) return;

        Alert.alert(
          'Storage unavailable',
          'Session history could not be loaded. You can still breathe.'
        );
      });

    return () => {
      active = false;
    };
  }, [sessionKey]);

  // ========================================
  // SESSION TIMER
  // ========================================

  useEffect(() => {
    if (status !== 'running') return;

    const timer = setInterval(() => {
      const seconds =
        previousElapsed.current +
        (Date.now() - startTime.current) / 1000;

      if (seconds >= totalSeconds) {
        setElapsed(totalSeconds);
        setStatus('completed');
      } else {
        setElapsed(seconds);
      }
    }, 100);

    return () => clearInterval(timer);
  }, [status, totalSeconds]);

  // ========================================
  // PAUSE WHEN LEAVING SCREEN
  // ========================================

  useEffect(() => {
    if (!isFocused && status === 'running') {
      setStatus('paused');
    }
  }, [isFocused, status]);

  // Pause when app goes into background.

  useEffect(() => {
    const subscription = AppState.addEventListener(
      'change',
      nextState => {
        if (
          nextState !== 'active' &&
          status === 'running'
        ) {
          setStatus('paused');
        }
      }
    );

    return () => subscription.remove();
  }, [status]);

  // ========================================
  // BREATHING CIRCLE ANIMATION
  // ========================================

  useEffect(() => {
    if (status !== 'running') {
      circleScale.stopAnimation();
      return;
    }

    const phase = current.phase;

    const position =
      current.position / phase.seconds;

    const initialScale =
      phase.from +
      (phase.to - phase.from) * position;

    if (reduceMotion) {
      circleScale.setValue(0.85);
    } else {
      circleScale.setValue(initialScale);

      Animated.timing(circleScale, {
        toValue: phase.to,
        duration: current.remaining * 1000,
        useNativeDriver: true,
        isInteraction: false,
      }).start();
    }

    if (lastPhase.current !== current.key) {
      lastPhase.current = current.key;

      void Haptics.selectionAsync()
        .catch(() => {});
    }

    return () => circleScale.stopAnimation();

    // Restart animation only on phase changes,
    // pause/resume or accessibility changes.

  }, [
    current.key,
    status,
    reduceMotion,
    circleScale,
    technique,
  ]);

  // ========================================
  // SAVE COMPLETED SESSION
  // ========================================

  useEffect(() => {
    if (
      status !== 'completed' ||
      completionSaved.current
    ) {
      return;
    }

    completionSaved.current = true;

    circleScale.setValue(0.65);

    void Haptics.notificationAsync(
      Haptics.NotificationFeedbackType.Success
    ).catch(() => {});

    if (!sessionKey || !storageReady) return;

    const nextCount = completedSessions + 1;

    AsyncStorage.setItem(
      sessionKey,
      String(nextCount)
    )
      .then(() => {
        setCompletedSessions(nextCount);
      })
      .catch(() => {
        Alert.alert(
          'Session completed',
          'Your exercise is complete, but the session count could not be saved.'
        );
      });
  }, [
    status,
    sessionKey,
    storageReady,
    completedSessions,
    circleScale,
  ]);

  // ========================================
  // SESSION CONTROLS
  // ========================================

  const startSession = () => {
    previousElapsed.current = 0;
    startTime.current = Date.now();

    lastPhase.current = '';
    completionSaved.current = false;

    setElapsed(0);
    circleScale.setValue(0.65);
    setStatus('running');
  };

  const pauseSession = () => {
    setStatus('paused');
  };

  const resumeSession = () => {
    previousElapsed.current = elapsed;
    startTime.current = Date.now();

    setStatus('running');
  };

  const resetSession = () => {
    circleScale.stopAnimation();
    circleScale.setValue(0.65);

    previousElapsed.current = 0;
    lastPhase.current = '';

    setElapsed(0);
    setStatus('idle');
  };

  const handleMainButton = () => {
    if (status === 'running') {
      pauseSession();
    } else if (status === 'paused') {
      resumeSession();
    } else {
      startSession();
    }
  };

  const buttonLabel =
    status === 'running'
      ? 'Pause session'
      : status === 'paused'
        ? 'Resume breathing'
        : status === 'completed'
          ? 'Start again'
          : 'Start breathing';

  const phaseTitle =
    status === 'idle'
      ? 'Ready?'
      : status === 'paused'
        ? 'Paused'
        : status === 'completed'
          ? 'Well done!'
          : current.phase.name;

  const instruction =
    status === 'idle'
      ? 'Find a comfortable position.'
      : status === 'paused'
        ? 'Take your time.'
        : status === 'completed'
          ? 'You made time for yourself.'
          : current.phase.name === 'Inhale'
            ? 'Breathe in gently.'
            : current.phase.name === 'Exhale'
              ? 'Slowly breathe out.'
              : 'Hold only if comfortable.';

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
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.container}
      >
        <Animated.View
          style={{
            opacity: entrance,
            transform: [
              {
                translateY: entrance.interpolate({
                  inputRange: [0, 1],
                  outputRange: [15, 0],
                }),
              },
            ],
          }}
        >
          {/* HEADER */}

          <View style={styles.header}>
            <View style={styles.headerText}>
              <Text style={styles.eyebrow}>
                FIND YOUR CALM
              </Text>

              <Text style={styles.title}>
                Just breathe.
              </Text>

              <Text style={styles.subtitle}>
                A little moment for yourself.
              </Text>
            </View>

            <View style={styles.headerIcon}>
              <Ionicons
                name="leaf-outline"
                size={28}
                color={C.text}
              />
            </View>
          </View>

          {/* TECHNIQUE SELECTOR */}

          <View style={styles.techniqueCard}>
            <Text style={styles.sectionTitle}>
              Choose your exercise
            </Text>

            {TECHNIQUES.map(item => {
              const selected =
                technique.id === item.id;

              return (
                <Pressable
                  key={item.id}
                  disabled={isActive}
                  onPress={() => {
                    resetSession();
                    setTechnique(item);
                  }}
                  accessibilityRole="button"
                  accessibilityState={{
                    selected,
                    disabled: isActive,
                  }}
                  style={[
                    styles.techniqueOption,
                    selected &&
                      styles.selectedTechnique,
                    isActive &&
                      !selected &&
                      styles.disabled,
                  ]}
                >
                  <Ionicons
                    name={
                      selected
                        ? 'checkmark-circle'
                        : 'ellipse-outline'
                    }
                    size={23}
                    color={C.primaryDark}
                  />

                  <View style={styles.optionText}>
                    <Text style={styles.optionTitle}>
                      {item.title}
                    </Text>

                    <Text style={styles.optionDescription}>
                      {item.description}
                    </Text>
                  </View>
                </Pressable>
              );
            })}
          </View>

          {/* BREATHING ANIMATION */}

          <View style={styles.exerciseCard}>
            <Text style={styles.exerciseLabel}>
              MINDFUL BREATHING
            </Text>

            <View style={styles.circleArea}>
              <View style={styles.outerRing} />

              <Animated.View
                style={[
                  styles.animatedCircle,
                  {
                    transform: [
                      { scale: circleScale },
                    ],
                  },
                ]}
              >
                <View style={styles.middleCircle}>
                  <View style={styles.innerCircle} />
                </View>
              </Animated.View>

              <View
                pointerEvents="none"
                style={styles.circleText}
              >
                <Text
                  style={styles.phaseTitle}
                  accessibilityLiveRegion="polite"
                >
                  {phaseTitle}
                </Text>

                {isRunning && (
                  <Text style={styles.phaseSeconds}>
                    {Math.ceil(current.remaining)}s
                  </Text>
                )}
              </View>
            </View>

            <Text style={styles.instruction}>
              {instruction}
            </Text>

            <Text style={styles.timer}>
              {formatTime(remainingSeconds)}
            </Text>

            <View style={styles.progressTrack}>
              <View
                style={[
                  styles.progressFill,
                  {
                    width: `${progress * 100}%`,
                  },
                ]}
              />
            </View>

            <Text style={styles.progressText}>
              {Math.floor(progress * 100)}% complete
            </Text>
          </View>

          {/* DURATION SELECTOR */}

          <Text style={styles.sectionTitle}>
            Session duration
          </Text>

          <View style={styles.durationRow}>
            {DURATIONS.map(minutes => (
              <Pressable
                key={minutes}
                disabled={isActive}
                accessibilityRole="button"
                accessibilityState={{
                  selected: duration === minutes,
                  disabled: isActive,
                }}
                onPress={() => {
                  resetSession();
                  setDuration(minutes);
                }}
                style={[
                  styles.durationButton,
                  duration === minutes &&
                    styles.selectedDuration,
                  isActive &&
                    duration !== minutes &&
                    styles.disabled,
                ]}
              >
                <Text style={styles.durationText}>
                  {minutes} min
                </Text>
              </Pressable>
            ))}
          </View>

          {/* MAIN CONTROL */}

          <Pressable
            onPress={handleMainButton}
            accessibilityRole="button"
            style={({ pressed }) => [
              styles.mainButton,
              pressed && styles.pressed,
            ]}
          >
            <Ionicons
              name={
                isRunning
                  ? 'pause-outline'
                  : 'play-outline'
              }
              size={23}
              color={C.text}
            />

            <Text style={styles.mainButtonText}>
              {buttonLabel}
            </Text>
          </Pressable>

          {isActive && (
            <Pressable
              onPress={resetSession}
              accessibilityRole="button"
              style={styles.resetButton}
            >
              <Ionicons
                name="refresh-outline"
                size={19}
                color={C.primaryDark}
              />

              <Text style={styles.resetText}>
                Reset session
              </Text>
            </Pressable>
          )}

          {/* COMPLETION MESSAGE */}

          {status === 'completed' && (
            <View style={styles.successCard}>
              <Ionicons
                name="checkmark-circle-outline"
                size={34}
                color={C.success}
              />

              <Text style={styles.successTitle}>
                Beautifully done!
              </Text>

              <Text style={styles.successText}>
                You completed a {duration}-minute
                breathing session.
              </Text>
            </View>
          )}

          {/* SESSION STATISTICS */}

          <View style={styles.statsCard}>
            <View style={styles.statsIcon}>
              <Ionicons
                name="sparkles-outline"
                size={26}
                color={C.primaryDark}
              />
            </View>

            <View style={styles.statsContent}>
              <Text style={styles.statsTitle}>
                Your mindful moments
              </Text>

              <Text style={styles.statsDescription}>
                Every little moment counts.
              </Text>
            </View>

            <Text style={styles.statsNumber}>
              {storageReady
                ? completedSessions
                : '—'}
            </Text>
          </View>

          {/* GENTLE REMINDER */}

          <View style={styles.reminder}>
            <Ionicons
              name="information-circle-outline"
              size={21}
              color={C.muted}
            />

            <Text style={styles.reminderText}>
              Breathe naturally without forcing
              your breath. Stop if you feel dizzy
              or uncomfortable.
            </Text>
          </View>

          <Text style={styles.footer}>
            MindBridge AI
          </Text>

          <Text style={styles.slogan}>
            Bridging minds. Building better days.
          </Text>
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
    paddingTop: 18,
    paddingBottom: 35,
  },

  header: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    marginBottom: 25,
  },

  headerText: {
    flex: 1,
  },

  eyebrow: {
    fontSize: 10,
    letterSpacing: 1.5,
    fontWeight: '700',
    color: C.primaryDark,
    marginBottom: 7,
  },

  title: {
    fontSize: 36,
    fontWeight: '800',
    color: C.text,
    letterSpacing: -1.5,
  },

  subtitle: {
    fontSize: 14,
    color: C.muted,
    marginTop: 6,
  },

  headerIcon: {
    width: 52,
    height: 52,
    borderRadius: 26,
    backgroundColor: C.green,
    alignItems: 'center',
    justifyContent: 'center',
  },

  techniqueCard: {
    backgroundColor: C.card,
    padding: 16,
    borderRadius: 26,
    marginBottom: 22,
  },

  sectionTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: C.text,
    marginBottom: 14,
  },

  techniqueOption: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    backgroundColor: C.background,
    padding: 13,
    borderRadius: 17,
    borderWidth: 1,
    borderColor: 'transparent',
    marginBottom: 9,
  },

  selectedTechnique: {
    backgroundColor: C.primaryLight,
    borderColor: C.primary,
  },

  optionText: {
    flex: 1,
  },

  optionTitle: {
    fontSize: 15,
    fontWeight: '700',
    color: C.text,
  },

  optionDescription: {
    fontSize: 12,
    color: C.muted,
    marginTop: 4,
  },

  disabled: {
    opacity: 0.45,
  },

  exerciseCard: {
    backgroundColor: C.primaryLight,
    borderRadius: 30,
    padding: 20,
    alignItems: 'center',
    marginBottom: 24,
  },

  exerciseLabel: {
    fontSize: 10,
    fontWeight: '700',
    letterSpacing: 1.5,
    color: C.primaryDark,
  },

  circleArea: {
    width: '100%',
    maxWidth: 260,
    aspectRatio: 1,
    alignItems: 'center',
    justifyContent: 'center',
    marginVertical: 18,
  },

  outerRing: {
    position: 'absolute',
    width: '100%',
    height: '100%',
    borderRadius: 200,
    backgroundColor: '#D8D2EC',
  },

  animatedCircle: {
    width: '90%',
    height: '90%',
    borderRadius: 200,
    backgroundColor: '#C4BDE9',
    alignItems: 'center',
    justifyContent: 'center',
  },

  middleCircle: {
    width: '84%',
    height: '84%',
    borderRadius: 200,
    backgroundColor: C.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },

  innerCircle: {
    width: '80%',
    height: '80%',
    borderRadius: 200,
    backgroundColor: '#C9C3EB',
  },

  circleText: {
    position: 'absolute',
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 15,
  },

  phaseTitle: {
    fontSize: 25,
    fontWeight: '800',
    color: '#38314F',
    textAlign: 'center',
  },

  phaseSeconds: {
    fontSize: 19,
    color: C.primaryDark,
    marginTop: 5,
  },

  instruction: {
    fontSize: 14,
    color: C.muted,
    textAlign: 'center',
    lineHeight: 21,
  },

  timer: {
    fontSize: 40,
    fontWeight: '700',
    color: C.text,
    fontVariant: ['tabular-nums'],
    marginVertical: 14,
  },

  progressTrack: {
    width: '100%',
    height: 6,
    backgroundColor: '#D3CDE8',
    borderRadius: 10,
    overflow: 'hidden',
  },

  progressFill: {
    height: '100%',
    backgroundColor: C.primaryDark,
    borderRadius: 10,
  },

  progressText: {
    fontSize: 12,
    color: C.muted,
    marginTop: 9,
  },

  durationRow: {
    flexDirection: 'row',
    gap: 10,
    marginBottom: 22,
  },

  durationButton: {
    flex: 1,
    minHeight: 48,
    borderRadius: 24,
    backgroundColor: C.card,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: C.border,
  },

  selectedDuration: {
    backgroundColor: C.primary,
    borderColor: C.primaryDark,
  },

  durationText: {
    fontSize: 14,
    fontWeight: '600',
    color: C.text,
  },

  mainButton: {
    backgroundColor: C.primary,
    minHeight: 57,
    borderRadius: 30,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
    paddingHorizontal: 16,
  },

  mainButtonText: {
    fontSize: 16,
    fontWeight: '700',
    color: C.text,
  },

  pressed: {
    opacity: 0.75,
  },

  resetButton: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: 7,
    paddingVertical: 17,
  },

  resetText: {
    fontSize: 14,
    color: C.primaryDark,
    fontWeight: '600',
  },

  successCard: {
    backgroundColor: '#E1F0E6',
    padding: 22,
    borderRadius: 25,
    alignItems: 'center',
    marginTop: 20,
  },

  successTitle: {
    fontSize: 21,
    fontWeight: '700',
    color: C.success,
    marginTop: 10,
  },

  successText: {
    fontSize: 14,
    lineHeight: 21,
    color: C.muted,
    textAlign: 'center',
    marginTop: 7,
  },

  statsCard: {
    backgroundColor: C.card,
    borderRadius: 24,
    padding: 16,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    marginTop: 24,
  },

  statsIcon: {
    width: 47,
    height: 47,
    borderRadius: 24,
    backgroundColor: C.primaryLight,
    alignItems: 'center',
    justifyContent: 'center',
  },

  statsContent: {
    flex: 1,
  },

  statsTitle: {
    fontSize: 14,
    fontWeight: '700',
    color: C.text,
  },

  statsDescription: {
    fontSize: 12,
    color: C.muted,
    marginTop: 5,
  },

  statsNumber: {
    fontSize: 28,
    fontWeight: '800',
    color: C.primaryDark,
  },

  reminder: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 9,
    marginTop: 22,
    paddingHorizontal: 5,
  },

  reminderText: {
    flex: 1,
    fontSize: 12,
    lineHeight: 19,
    color: C.muted,
  },

  footer: {
    textAlign: 'center',
    fontSize: 14,
    fontWeight: '700',
    color: C.primaryDark,
    marginTop: 28,
  },

  slogan: {
    textAlign: 'center',
    fontSize: 11,
    color: C.muted,
    marginTop: 6,
  },
});