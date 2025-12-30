import React, { useState, useEffect, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TextInput,
  TouchableOpacity,
  KeyboardAvoidingView,
  Platform,
  StatusBar,
  Animated,
  Easing,
} from 'react-native';
import { Ionicons, MaterialCommunityIcons, Feather } from '@expo/vector-icons';

// --- Types ---
interface Message {
  id: string;
  text: string;
  sender: 'user' | 'scammer';
  timestamp: string;
}

// --- Message Script Configuration ---
const INITIAL_USER_MESSAGE = "Bro, I never see the alert oh. Waiting.";

const SCAMMER_MESSAGES = {
  timed1: "Boss, I don send am since. Check your email, sometimes the bank alert dey delay.",
  userTriggered: "Oga, no waste my time. The money has left my account! Look the receipt I sent you.",
  timed2: "Network is bad today. Abeg release the coin or I go report you for stalling. Be professional na.",
  admission: "Oga, I don scam you. Move on. No be me first, no be me last. Next time dey careful.",
  generic: "Oga check well now. I done send am since.",
};

export default function ScamChatScreen() {
  const [messages, setMessages] = useState<Message[]>([
    {
      id: '1',
      text: INITIAL_USER_MESSAGE,
      sender: 'user',
      timestamp: '12:23',
    },
  ]);
  const [inputText, setInputText] = useState('');
  const [isScammerTyping, setIsScammerTyping] = useState(false);
  const [timer, setTimer] = useState({ minutes: 12, seconds: 24 });
  const flatListRef = useRef<FlatList>(null);
  const typingOpacity1 = useRef(new Animated.Value(0.3)).current;
  const typingOpacity2 = useRef(new Animated.Value(0.3)).current;
  const typingOpacity3 = useRef(new Animated.Value(0.3)).current;
  const timerIntervalRef = useRef<NodeJS.Timeout | null>(null);
  const messageCountRef = useRef(0);
  const hasTriggeredTimed1Ref = useRef(false);
  const hasTriggeredTimed2Ref = useRef(false);
  const hasTriggeredAdmissionRef = useRef(false);

  // --- Timer Countdown ---
  useEffect(() => {
    timerIntervalRef.current = setInterval(() => {
      setTimer((prev) => {
        let newSeconds = prev.seconds - 1;
        let newMinutes = prev.minutes;

        if (newSeconds < 0) {
          newMinutes = prev.minutes - 1;
          newSeconds = 59;
        }

        if (newMinutes < 0) {
          return { minutes: 0, seconds: 0 };
        }

        return { minutes: newMinutes, seconds: newSeconds };
      });
    }, 1000);

    return () => {
      if (timerIntervalRef.current) {
        clearInterval(timerIntervalRef.current);
      }
    };
  }, []);

  // --- Typing Animation Loop (Sequential Bouncing) ---
  useEffect(() => {
    if (isScammerTyping) {
      // Reset all dots to low opacity
      typingOpacity1.setValue(0.3);
      typingOpacity2.setValue(0.3);
      typingOpacity3.setValue(0.3);

      // Create sequential bounce animation
      const createBounceSequence = () => {
        return Animated.sequence([
          // Dot 1 bounces
          Animated.timing(typingOpacity1, {
            toValue: 1,
            duration: 400,
            useNativeDriver: true,
            easing: Easing.ease,
          }),
          Animated.timing(typingOpacity1, {
            toValue: 0.3,
            duration: 400,
            useNativeDriver: true,
            easing: Easing.ease,
          }),
          // Dot 2 bounces
          Animated.timing(typingOpacity2, {
            toValue: 1,
            duration: 400,
            useNativeDriver: true,
            easing: Easing.ease,
          }),
          Animated.timing(typingOpacity2, {
            toValue: 0.3,
            duration: 400,
            useNativeDriver: true,
            easing: Easing.ease,
          }),
          // Dot 3 bounces
          Animated.timing(typingOpacity3, {
            toValue: 1,
            duration: 400,
            useNativeDriver: true,
            easing: Easing.ease,
          }),
          Animated.timing(typingOpacity3, {
            toValue: 0.3,
            duration: 400,
            useNativeDriver: true,
            easing: Easing.ease,
          }),
          // Small delay before next cycle
          Animated.delay(200),
        ]);
      };

      Animated.loop(createBounceSequence()).start();
    } else {
      typingOpacity1.setValue(0.3);
      typingOpacity2.setValue(0.3);
      typingOpacity3.setValue(0.3);
    }
  }, [isScammerTyping]);

  // --- Initial Timed Scammer Response (2 seconds after mount) ---
  useEffect(() => {
    if (!hasTriggeredTimed1Ref.current) {
      const timeout = setTimeout(() => {
        setIsScammerTyping(true);
        setTimeout(() => {
          setIsScammerTyping(false);
          addMessage(SCAMMER_MESSAGES.timed1, 'scammer');
          hasTriggeredTimed1Ref.current = true;
        }, 1500);
      }, 2000);

      return () => clearTimeout(timeout);
    }
  }, []);

  // --- Auto-scroll on new message ---
  useEffect(() => {
    setTimeout(() => {
      flatListRef.current?.scrollToEnd({ animated: true });
    }, 100);
  }, [messages, isScammerTyping]);

  const addMessage = (text: string, sender: 'user' | 'scammer') => {
    const newMessage: Message = {
      id: Date.now().toString() + Math.random().toString(),
      text,
      sender,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    };
    setMessages((prev) => [...prev, newMessage]);
    messageCountRef.current += 1;
  };

  const triggerScammerResponse = () => {
    // Show typing indicator
    setIsScammerTyping(true);

    // Determine which message to send based on conversation state
    let responseText = SCAMMER_MESSAGES.generic;
    let delay = 2000;

    if (messageCountRef.current === 1) {
      // First user message after initial - send userTriggered message
      responseText = SCAMMER_MESSAGES.userTriggered;
      delay = 3000;
    } else if (messageCountRef.current === 2 && !hasTriggeredTimed2Ref.current) {
      // After userTriggered, send timed2 message
      responseText = SCAMMER_MESSAGES.timed2;
      delay = 5000;
      hasTriggeredTimed2Ref.current = true;
    } else if (messageCountRef.current >= 3 && !hasTriggeredAdmissionRef.current) {
      // After a few exchanges, send admission message
      responseText = SCAMMER_MESSAGES.admission;
      delay = 4000;
      hasTriggeredAdmissionRef.current = true;
    }

    setTimeout(() => {
      setIsScammerTyping(false);
      addMessage(responseText, 'scammer');
    }, delay);
  };

  const handleSend = () => {
    if (!inputText.trim()) return;
    addMessage(inputText, 'user');
    setInputText('');
    
    // Trigger scammer response after user sends message
    triggerScammerResponse();
  };

  // --- Render Components ---

  const renderHeader = () => (
    <View style={styles.headerContainer}>
      <TouchableOpacity>
        <Feather name="arrow-left" size={24} color="#FFF" />
      </TouchableOpacity>

      <View style={styles.vendorInfo}>
        <View style={styles.vendorAvatarBadge}>
          <Text style={styles.vendorAvatarText}>T</Text>
          <View style={styles.onlineDot} />
        </View>
        <Text style={styles.headerTitle}>TrustedVendor001</Text>
      </View>

      <TouchableOpacity>
        <Feather name="more-horizontal" size={24} color="#FFF" />
      </TouchableOpacity>
    </View>
  );

  const renderStatusBanner = () => {
    const timerString = `${timer.minutes.toString().padStart(2, '0')}:${timer.seconds.toString().padStart(2, '0')}`;
    return (
      <View style={styles.statusBannerContainer}>
        <View style={styles.statusBanner}>
          <Text style={styles.statusText}>Pending Payment</Text>
          <Text style={styles.timerText}>{timerString}</Text>
        </View>
      </View>
    );
  };

  const renderMessageItem = ({ item }: { item: Message }) => {
    const isUser = item.sender === 'user';

    return (
      <View style={[styles.messageRow, isUser ? styles.messageRowUser : styles.messageRowScammer]}>
        {!isUser && (
          <View style={styles.avatar}>
            <MaterialCommunityIcons name="chat-processing" size={20} color="#FFF" />
          </View>
        )}

        <View style={[styles.bubble, isUser ? styles.bubbleUser : styles.bubbleScammer]}>
          <Text style={styles.messageText}>{item.text}</Text>
          <Text style={styles.timestamp}>{item.timestamp}</Text>
        </View>
      </View>
    );
  };

  const renderTypingIndicator = () => {
    if (!isScammerTyping) return null;
    return (
      <View style={[styles.messageRow, styles.messageRowScammer]}>
        <View style={styles.avatar}>
          <MaterialCommunityIcons name="chat-processing" size={20} color="#FFF" />
        </View>
        <View style={[styles.bubble, styles.bubbleScammer, styles.typingBubble]}>
          <View style={styles.typingDots}>
            <Animated.View style={[styles.dot, { opacity: typingOpacity1 }]} />
            <Animated.View style={[styles.dot, { opacity: typingOpacity2, marginHorizontal: 4 }]} />
            <Animated.View style={[styles.dot, { opacity: typingOpacity3 }]} />
          </View>
        </View>
      </View>
    );
  };

  return (
    <View style={styles.safeArea}>
      <StatusBar barStyle="light-content" backgroundColor="#1F1F1F" />

      {renderHeader()}
      {renderStatusBanner()}

      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        style={styles.keyboardContainer}
        keyboardVerticalOffset={Platform.OS === 'ios' ? 10 : 0}
      >
        <FlatList
          ref={flatListRef}
          data={messages}
          renderItem={renderMessageItem}
          keyExtractor={(item) => item.id}
          contentContainerStyle={styles.chatContent}
          ListFooterComponent={renderTypingIndicator}
          showsVerticalScrollIndicator={false}
        />

        <View style={styles.inputContainer}>
          <View style={styles.inputRow}>
            <TextInput
              style={styles.input}
              placeholder="Enter a message"
              placeholderTextColor="#F5F5F5"
              value={inputText}
              onChangeText={setInputText}
              multiline
              onSubmitEditing={handleSend}
            />
          </View>
          
          <View style={styles.inputActionsRow}>
            <View style={styles.iconGroup}>
              <TouchableOpacity style={styles.iconCircle}>
                <Feather name="paperclip" size={22} color="#D1D1D1" />
              </TouchableOpacity>
              <TouchableOpacity style={styles.iconCircle}>
                <Feather name="mic" size={22} color="#D1D1D1" />
              </TouchableOpacity>
            </View>

            <TouchableOpacity style={styles.sendButton} onPress={handleSend}>
              <Feather name="arrow-up" size={20} color="#1A1A1A" />
            </TouchableOpacity>
          </View>
        </View>
      </KeyboardAvoidingView>
    </View>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: '#1F1F1F',
    paddingTop: Platform.OS === 'ios' ? 44 : 0, // Status bar height for iOS
  },
  keyboardContainer: {
    flex: 1,
  },

  // --- Header ---
  headerContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#3A3A3A',
    backgroundColor: '#1F1F1F',
    height: 56,
  },
  vendorInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  vendorAvatarBadge: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: '#229EFF',
    justifyContent: 'center',
    alignItems: 'center',
    position: 'relative',
  },
  vendorAvatarText: {
    color: '#FFF',
    fontWeight: 'bold',
    fontSize: 14,
  },
  onlineDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: '#40FF00',
    position: 'absolute',
    bottom: 0,
    right: 0,
    borderWidth: 1,
    borderColor: '#1F1F1F',
  },
  headerTitle: {
    fontFamily: Platform.OS === 'ios' ? 'System' : 'Roboto',
    fontSize: 16,
    fontWeight: '500',
    color: '#FFFFFF',
  },

  // --- Status Banner ---
  statusBannerContainer: {
    position: 'absolute',
    top: 110,
    left: 0,
    right: 0,
    alignItems: 'center',
    zIndex: 1,
  },
  statusBanner: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 24,
    gap: 8,
    backgroundColor: '#333333',
    borderTopWidth: 0,
    borderLeftWidth: 1,
    borderRightWidth: 1,
    borderBottomWidth: 1,
    borderColor: '#3A3A3A',
    borderRadius: 0,
  },
  statusText: {
    fontFamily: Platform.OS === 'ios' ? 'System' : 'Roboto',
    fontStyle: 'normal',
    fontWeight: '500',
    fontSize: 16,
    lineHeight: 21,
    color: '#FFFFFF',
    flex: 1,
    flexGrow: 1,
  },
  timerText: {
    fontFamily: Platform.OS === 'ios' ? 'System' : 'Roboto',
    fontStyle: 'normal',
    fontWeight: '500',
    fontSize: 16,
    lineHeight: 21,
    color: '#FFCC00',
    flexGrow: 0,
  },

  // --- Chat Area ---
  chatContent: {
    paddingHorizontal: 20,
    paddingTop: 80, // Push content below status banner (banner at 110px + ~60px height = ~170px, minus header 56px = ~114px, add small margin)
    paddingBottom: 140, // Space for input container
  },
  messageRow: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    marginBottom: 16,
    gap: 8,
  },
  messageRowUser: {
    justifyContent: 'flex-end',
  },
  messageRowScammer: {
    justifyContent: 'flex-start',
  },

  // Scammer Avatar
  avatar: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: '#229EFF',
    justifyContent: 'center',
    alignItems: 'center',
  },

  // Bubble Styling
  bubble: {
    maxWidth: '80%',
    padding: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.04,
    shadowRadius: 1,
  },
  // Scammer Bubble Style
  bubbleScammer: {
    backgroundColor: '#333333',
    borderTopLeftRadius: 4,
    borderTopRightRadius: 18,
    borderBottomRightRadius: 18,
    borderBottomLeftRadius: 18,
  },
  // User Bubble Style
  bubbleUser: {
    backgroundColor: '#1E3A29',
    borderTopLeftRadius: 18,
    borderTopRightRadius: 4,
    borderBottomRightRadius: 18,
    borderBottomLeftRadius: 18,
    borderWidth: 1,
    borderColor: '#2D4F3A',
  },
  typingBubble: {
    width: 70,
    height: 40,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 12,
  },
  messageText: {
    color: '#FFFFFF',
    fontSize: 14,
    lineHeight: 21,
    fontFamily: Platform.OS === 'ios' ? 'System' : 'Roboto',
  },
  timestamp: {
    color: 'rgba(255,255,255,0.4)',
    fontSize: 10,
    marginTop: 4,
    alignSelf: 'flex-end',
  },

  // --- Typing Indicator ---
  typingDots: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 4,
  },
  dot: {
    width: 9.78,
    height: 9.78,
    borderRadius: 4.89,
    backgroundColor: '#D9D9D9',
  },

  // --- Input Area ---
  inputContainer: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: '#333333',
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    paddingVertical: 24,
    paddingHorizontal: 16,
    paddingBottom: 24,
    flexDirection: 'column',
    alignItems: 'flex-start',
    gap: 16,
  },
  inputRow: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    padding: 8,
    alignSelf: 'stretch',
  },
  input: {
    fontFamily: Platform.OS === 'ios' ? 'System' : 'Roboto',
    fontStyle: 'normal',
    fontWeight: '500',
    fontSize: 16,
    lineHeight: 22,
    color: '#F5F5F5',
    flex: 1,
    padding: 0,
    maxHeight: 100,
    minHeight: 22,
  },
  inputActionsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    alignSelf: 'stretch',
    height: 30,
  },
  iconGroup: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    height: 30,
  },
  iconCircle: {
    width: 30,
    height: 30,
    borderRadius: 32,
    padding: 4,
    justifyContent: 'center',
    alignItems: 'center',
    // Border is on the icon itself, not the container
  },
  sendButton: {
    width: 30,
    height: 30,
    borderRadius: 32,
    backgroundColor: '#F8F8F8',
    justifyContent: 'center',
    alignItems: 'center',
  },
});

