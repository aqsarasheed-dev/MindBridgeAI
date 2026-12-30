import React, {
  useEffect,
  useRef,
  useState,
} from 'react';

import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TextInput,
  TouchableOpacity,
  KeyboardAvoidingView,
  Platform,
  Alert,
  ActivityIndicator,
} from 'react-native';

import {
  SafeAreaView,
} from 'react-native-safe-area-context';

import { Ionicons } from '@expo/vector-icons';

import type {
  BottomTabScreenProps,
} from '@react-navigation/bottom-tabs';

import type {
  AppTabParamList,
} from '../navigation/AppNavigator';

import BrandLogo from '../components/BrandLogo';

import ChatBubble from '../components/ChatBubble';

import TypingIndicator from '../components/TypingIndicator';

import {
  getChatResponse,
  clearChatHistory,
} from '../services/chatService';

import type {
  ChatMessage,
} from '../types/chat';

type Props = BottomTabScreenProps<
  AppTabParamList,
  'Chat'
>;


const suggestions = [
  {
    icon: 'heart-outline' as const,
    text: 'I feel stressed',
  },
  {
    icon: 'leaf-outline' as const,
    text: 'Help me relax',
  },
  {
    icon: 'people-outline' as const,
    text: 'Find a psychologist in Lahore',
  },
  {
    icon: 'chatbubble-outline' as const,
    text: 'I want to talk',
  },
];


function createWelcomeMessage(): ChatMessage {

  return {
    id: `welcome-${Date.now()}`,

    role: 'assistant',

    content:
      "Hello! 🌸 I'm your MindBridge AI wellness companion. How are you feeling today? I'm here to listen and help you explore supportive next steps.",

    createdAt: new Date().toISOString(),
  };
}


export default function ChatScreen({
  navigation,
}: Props) {

  const [messages, setMessages] = useState<
    ChatMessage[]
  >(() => [createWelcomeMessage()]);

  const [input, setInput] = useState('');

  const [loading, setLoading] = useState(false);

  const [clearing, setClearing] = useState(false);

  const [error, setError] = useState<string | null>(
    null
  );

  const listRef = useRef<
    React.ComponentRef<typeof FlatList<ChatMessage>>
  >(null);

  const busyRef = useRef(false);

  const mountedRef = useRef(true);

  const counterRef = useRef(0);


  useEffect(() => {

    mountedRef.current = true;

    return () => {
      mountedRef.current = false;
    };

  }, []);


  function nextId() {

    counterRef.current += 1;

    return `${Date.now()}-${counterRef.current}`;
  }


  async function sendMessage(text: string) {

    const value = text.trim();

    if (
      !value ||
      busyRef.current ||
      value.length > 2000
    ) {
      return;
    }

    busyRef.current = true;

    setError(null);

    setInput('');

    setLoading(true);

    const userMessage: ChatMessage = {
      id: nextId(),

      role: 'user',

      content: value,

      createdAt: new Date().toISOString(),
    };

    setMessages(previous => [
      ...previous,
      userMessage,
    ]);

    try {

      const result = await getChatResponse(value);

      if (!mountedRef.current) {
        return;
      }

      const assistantMessage: ChatMessage = {

        id: nextId(),

        role: 'assistant',

        content: result.response,

        createdAt: new Date().toISOString(),

        professionals: result.professionals,

        professionalDetails:
          result.professional_details,

        action: result.action,

        riskLevel: result.risk_level,
      };

      setMessages(previous => [
        ...previous,
        assistantMessage,
      ]);

    } catch (err) {

      if (!mountedRef.current) {
        return;
      }

      setError(
        err instanceof Error
          ? err.message
          : 'Unable to connect to MindBridge AI.'
      );

      setInput(current => current || value);

    } finally {

      busyRef.current = false;

      if (mountedRef.current) {
        setLoading(false);
      }

    }
  }


  function handleClearChat() {

    if (busyRef.current) {
      return;
    }

    Alert.alert(
      'Clear conversation?',
      'This will remove your current conversation from the app and development server.',
      [
        {
          text: 'Cancel',
          style: 'cancel',
        },
        {
          text: 'Clear',
          style: 'destructive',
          onPress: async () => {

            if (busyRef.current) {
              return;
            }

            busyRef.current = true;

            setClearing(true);

            try {

              await clearChatHistory();

              if (!mountedRef.current) {
                return;
              }

              setMessages([
                createWelcomeMessage(),
              ]);

              setInput('');

              setError(null);

            } catch {

              if (mountedRef.current) {

                Alert.alert(
                  'Unable to clear chat',
                  'Please check your connection and try again.'
                );

              }

            } finally {

              busyRef.current = false;

              if (mountedRef.current) {
                setClearing(false);
              }

            }
          },
        },
      ]
    );
  }


  const showSuggestions = messages.length === 1;


  return (
    <SafeAreaView
      style={styles.safeArea}
      edges={['top']}
    >

      <KeyboardAvoidingView
        style={styles.container}
        behavior={
          Platform.OS === 'ios'
            ? 'padding'
            : undefined
        }
      >

        {/* HEADER */}

        <View style={styles.header}>

          <View style={styles.headerLogo}>
            <BrandLogo
              size={43}
              showBackground={false}
            />
          </View>

          <View style={styles.headerContent}>

            <Text style={styles.headerTitle}>
              MindBridge AI
            </Text>

            <Text style={styles.headerSubtitle}>
              Your wellness companion
            </Text>

          </View>

          <TouchableOpacity
            style={styles.clearButton}
            disabled={loading || clearing}
            onPress={handleClearChat}
            accessibilityLabel="Clear conversation"
          >

            {clearing ? (
              <ActivityIndicator
                color="#655B96"
                size="small"
              />
            ) : (
              <Ionicons
                name="trash-outline"
                size={21}
                color="#655B96"
              />
            )}

          </TouchableOpacity>

        </View>


        {/* DISCLAIMER */}

        <View style={styles.notice}>

          <Ionicons
            name="information-circle-outline"
            size={17}
            color="#655B96"
          />

          <Text style={styles.noticeText}>
            Development demo. Use fictional information
            only. AI is not a substitute for professional care.
          </Text>

        </View>


        {/* MESSAGES */}

        <FlatList
          ref={listRef}
          data={messages}
          keyExtractor={item => item.id}
          contentContainerStyle={styles.messageList}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}

          onContentSizeChange={() => {
            listRef.current?.scrollToEnd({
              animated: true,
            });
          }}

          renderItem={({ item }) => (

            <ChatBubble
              message={item}

              onBreathingPress={() => {
                navigation.navigate('Breathe');
              }}

            />

          )}

          ListFooterComponent={

            <View>

              {showSuggestions && (

                <View style={styles.suggestionSection}>

                  <Text style={styles.suggestionTitle}>
                    How can I support you today?
                  </Text>

                  <View style={styles.suggestions}>

                    {suggestions.map(item => (

                      <TouchableOpacity
                        key={item.text}
                        activeOpacity={0.8}
                        style={styles.suggestionCard}
                        disabled={loading || clearing}

                        onPress={() => {
                          void sendMessage(item.text);
                        }}
                      >

                        <Ionicons
                          name={item.icon}
                          size={22}
                          color="#655B96"
                        />

                        <Text style={styles.suggestionText}>
                          {item.text}
                        </Text>

                      </TouchableOpacity>

                    ))}

                  </View>

                </View>

              )}

              {loading && (

                <View style={styles.typingRow}>

                  <View style={styles.typingAvatar}>
                    <BrandLogo
                      size={28}
                      showBackground={false}
                    />
                  </View>

                  <TypingIndicator />

                </View>

              )}

              {!!error && (

                <View style={styles.errorBox}>

                  <Ionicons
                    name="alert-circle-outline"
                    size={18}
                    color="#B42318"
                  />

                  <Text style={styles.errorText}>
                    {error}
                  </Text>

                </View>

              )}

            </View>

          }

        />


        {/* MESSAGE INPUT */}

        <View style={styles.inputArea}>

          <View style={styles.inputContainer}>

            <TextInput
              style={styles.input}
              value={input}
              onChangeText={setInput}
              placeholder="Share what's on your mind..."
              placeholderTextColor="#777580"
              multiline
              maxLength={2000}
              editable={!clearing}
              accessibilityLabel="Chat message"
            />

            <TouchableOpacity
              style={[
                styles.sendButton,

                (
                  !input.trim() ||
                  loading ||
                  clearing
                ) && styles.sendDisabled,
              ]}

              disabled={
                !input.trim() ||
                loading ||
                clearing
              }

              onPress={() => {
                void sendMessage(input);
              }}

              accessibilityLabel="Send message"
            >

              {loading ? (

                <ActivityIndicator
                  color="#655B96"
                  size="small"
                />

              ) : (

                <Ionicons
                  name="send"
                  size={20}
                  color="#FFFFFF"
                />

              )}

            </TouchableOpacity>

          </View>

          <Text style={styles.footerText}>
            Bridging minds. Building better days.
          </Text>

        </View>

      </KeyboardAvoidingView>

    </SafeAreaView>
  );
}


const styles = StyleSheet.create({

  safeArea: {
    flex: 1,
    backgroundColor: '#EEEBE4',
  },

  container: {
    flex: 1,
  },

  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 18,
    paddingVertical: 12,
    gap: 12,
  },

  headerLogo: {
    width: 54,
    height: 54,
    backgroundColor: '#B2ADE2',
    borderRadius: 19,
    alignItems: 'center',
    justifyContent: 'center',
  },

  headerContent: {
    flex: 1,
    gap: 4,
  },

  headerTitle: {
    fontSize: 22,
    fontWeight: '700',
    color: '#050505',
  },

  headerSubtitle: {
    fontSize: 12,
    color: '#655B96',
  },

  clearButton: {
    width: 42,
    height: 42,
    backgroundColor: '#FAF9F6',
    borderRadius: 15,
    alignItems: 'center',
    justifyContent: 'center',
  },

  notice: {
    flexDirection: 'row',
    alignItems: 'center',
    marginHorizontal: 18,
    backgroundColor: '#E4DFF3',
    borderRadius: 12,
    padding: 10,
    gap: 7,
  },

  noticeText: {
    flex: 1,
    fontSize: 11,
    color: '#51476D',
    lineHeight: 16,
  },

  messageList: {
    padding: 16,
    paddingBottom: 20,
  },

  suggestionSection: {
    marginTop: 12,
    gap: 12,
  },

  suggestionTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#050505',
  },

  suggestions: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    gap: 10,
  },

  suggestionCard: {
    width: '48%',
    minHeight: 95,
    backgroundColor: '#FAF9F6',
    borderRadius: 18,
    padding: 14,
    justifyContent: 'center',
    gap: 9,
    borderWidth: 1,
    borderColor: '#E4DFF3',
  },

  suggestionText: {
    fontSize: 13,
    fontWeight: '500',
    color: '#4E545A',
    lineHeight: 19,
  },

  typingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 12,
  },

  typingAvatar: {
    width: 36,
    height: 36,
    borderRadius: 13,
    backgroundColor: '#E4DFF3',
    alignItems: 'center',
    justifyContent: 'center',
  },

  errorBox: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FCE8E5',
    padding: 12,
    borderRadius: 14,
    gap: 8,
  },

  errorText: {
    flex: 1,
    fontSize: 12,
    color: '#B42318',
    lineHeight: 18,
  },

  inputArea: {
    paddingHorizontal: 16,
    paddingTop: 8,
    paddingBottom: 10,
    backgroundColor: '#EEEBE4',
  },

  inputContainer: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    backgroundColor: '#FAF9F6',
    borderWidth: 1,
    borderColor: '#D8D4CC',
    borderRadius: 25,
    padding: 7,
    gap: 8,
  },

  input: {
    flex: 1,
    minHeight: 42,
    maxHeight: 120,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 14,
    color: '#050505',
  },

  sendButton: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: '#655B96',
    alignItems: 'center',
    justifyContent: 'center',
  },

  sendDisabled: {
    backgroundColor: '#B2ADE2',
    opacity: 0.65,
  },

  footerText: {
    fontSize: 10,
    color: '#777580',
    textAlign: 'center',
    marginTop: 8,
  },

});