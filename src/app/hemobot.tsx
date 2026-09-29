import { router } from 'expo-router';
import { useEffect, useRef, useState } from 'react';
import {
  Animated,
  Dimensions,
  Easing,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';

const { width } = Dimensions.get('window');

type Message = {
  id: string;
  sender: 'bot' | 'user';
  text: string;
};

export default function HemoBotScreen() {
  const floatAnim = useRef(new Animated.Value(0)).current;
  const pulseAnim = useRef(new Animated.Value(1)).current;
  const scanAnim = useRef(new Animated.Value(0)).current;
  const glowAnim = useRef(new Animated.Value(0.45)).current;
  const blinkAnim = useRef(new Animated.Value(1)).current;
  const rotateAnim = useRef(new Animated.Value(0)).current;

  const chatScrollRef = useRef<ScrollView>(null);

  const [messages, setMessages] = useState<Message[]>([
    {
      id: 'welcome',
      sender: 'bot',
      text: 'Hi! I’m HemoBot. Ask me about blood donation, emergency requests, your profile, availability, history, or HemoLink.',
    },
  ]);

  const [input, setInput] = useState('');
  const [isTyping, setIsTyping] = useState(false);

  useEffect(() => {
    const floatLoop = Animated.loop(
      Animated.sequence([
        Animated.timing(floatAnim, {
          toValue: -10,
          duration: 1500,
          easing: Easing.inOut(Easing.ease),
          useNativeDriver: true,
        }),
        Animated.timing(floatAnim, {
          toValue: 0,
          duration: 1500,
          easing: Easing.inOut(Easing.ease),
          useNativeDriver: true,
        }),
      ]),
    );

    const pulseLoop = Animated.loop(
      Animated.sequence([
        Animated.timing(pulseAnim, {
          toValue: 1.08,
          duration: 900,
          easing: Easing.inOut(Easing.ease),
          useNativeDriver: true,
        }),
        Animated.timing(pulseAnim, {
          toValue: 1,
          duration: 900,
          easing: Easing.inOut(Easing.ease),
          useNativeDriver: true,
        }),
      ]),
    );

    const scanLoop = Animated.loop(
      Animated.sequence([
        Animated.timing(scanAnim, {
          toValue: 1,
          duration: 1800,
          easing: Easing.inOut(Easing.ease),
          useNativeDriver: true,
        }),
        Animated.timing(scanAnim, {
          toValue: 0,
          duration: 1800,
          easing: Easing.inOut(Easing.ease),
          useNativeDriver: true,
        }),
      ]),
    );

    const glowLoop = Animated.loop(
      Animated.sequence([
        Animated.timing(glowAnim, {
          toValue: 1,
          duration: 1000,
          easing: Easing.inOut(Easing.ease),
          useNativeDriver: true,
        }),
        Animated.timing(glowAnim, {
          toValue: 0.35,
          duration: 1000,
          easing: Easing.inOut(Easing.ease),
          useNativeDriver: true,
        }),
      ]),
    );

    const rotateLoop = Animated.loop(
      Animated.timing(rotateAnim, {
        toValue: 1,
        duration: 8000,
        easing: Easing.linear,
        useNativeDriver: true,
      }),
    );

    const blinkLoop = Animated.loop(
      Animated.sequence([
        Animated.delay(2800),
        Animated.timing(blinkAnim, {
          toValue: 0.15,
          duration: 100,
          useNativeDriver: true,
        }),
        Animated.timing(blinkAnim, {
          toValue: 1,
          duration: 100,
          useNativeDriver: true,
        }),
        Animated.delay(2800),
      ]),
    );

    floatLoop.start();
    pulseLoop.start();
    scanLoop.start();
    glowLoop.start();
    rotateLoop.start();
    blinkLoop.start();

    return () => {
      floatLoop.stop();
      pulseLoop.stop();
      scanLoop.stop();
      glowLoop.stop();
      rotateLoop.stop();
      blinkLoop.stop();
    };
  }, [
    blinkAnim,
    floatAnim,
    glowAnim,
    pulseAnim,
    rotateAnim,
    scanAnim,
  ]);

  const scanTranslate = scanAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [-42, 42],
  });

  const rotate = rotateAnim.interpolate({
    inputRange: [0, 1],
    outputRange: ['0deg', '360deg'],
  });

  function getBotResponse(message: string): string {
    const text = message.toLowerCase().trim();

    if (
      text.includes('donat') ||
      text.includes('blood') ||
      text.includes('eligib') ||
      text.includes('eligible') ||
      text.includes('donor')
    ) {
      return 'Blood donation starts with checking your eligibility. Make sure you are feeling well and follow the eligibility guidance provided by the hospital or donation center. HemoLink can help connect eligible donors with compatible blood requests.';
    }

    if (
      text.includes('emergency') ||
      text.includes('request') ||
      text.includes('urgent') ||
      text.includes('critical')
    ) {
      return 'You can view live emergency blood requests from the Emergency Requests section. HemoLink checks compatibility and donor availability before matching donors with hospital requests.';
    }

    if (
      text.includes('profile') ||
      text.includes('account') ||
      text.includes('name') ||
      text.includes('email') ||
      text.includes('phone')
    ) {
      return 'You can manage your donor profile from the HemoLink app, including your contact details, blood group, location and health information.';
    }

    if (
      text.includes('available') ||
      text.includes('availability') ||
      text.includes('online')
    ) {
      return 'Your availability tells HemoLink whether you are currently able to respond to a donation request. You can update your availability from your donor profile.';
    }

    if (
      text.includes('history') ||
      text.includes('previous') ||
      text.includes('donated before')
    ) {
      return 'Your donation history is available inside your HemoLink profile. It helps you keep track of previous donations and donor activity.';
    }

    if (
      text.includes('how does') ||
      text.includes('how it works') ||
      text.includes('how hemo') ||
      text.includes('work')
    ) {
      return 'HemoLink connects compatible blood donors with hospital requests. When a suitable request is available, eligible and available donors can receive the request and respond through the app.';
    }

    if (
      text.includes('match') ||
      text.includes('matching') ||
      text.includes('compatible') ||
      text.includes('compatibility')
    ) {
      return 'HemoLink checks blood-group compatibility first, then considers donor availability and other matching information before sending a request.';
    }

    if (
      text.includes('hospital') ||
      text.includes('location') ||
      text.includes('map') ||
      text.includes('navigation')
    ) {
      return 'For an accepted donation request, HemoLink can show the hospital destination and provide the relevant request information so you can reach the hospital.';
    }

    if (
      text.includes('help') ||
      text.includes('what can you do') ||
      text.includes('what do you do')
    ) {
      return 'I can help with blood donation, emergency requests, donor availability, your profile, donation history, matching and navigating HemoLink.';
    }

    if (
      text === 'hi' ||
      text === 'hello' ||
      text === 'hey' ||
      text.startsWith('hi ') ||
      text.startsWith('hello ') ||
      text.startsWith('hey ')
    ) {
      return 'Hey! 👋 I’m HemoBot. What would you like help with?';
    }

    if (
      text.includes('thank') ||
      text.includes('thanks')
    ) {
      return 'You’re welcome! ❤️ Every donor can make a difference.';
    }

    return 'I can help with blood donation, emergency requests, donor availability, your profile, donation history, matching and HemoLink navigation. Try asking me about one of these.';
  }

  function addBotResponse(text: string) {
    setIsTyping(true);

    setTimeout(() => {
      setMessages((current) => [
        ...current,
        {
          id: `bot-${Date.now()}`,
          sender: 'bot',
          text,
        },
      ]);

      setIsTyping(false);
    }, 450);
  }

  function sendMessage(customMessage?: string) {
    const message = (customMessage ?? input).trim();

    if (!message || isTyping) {
      return;
    }

    setMessages((current) => [
      ...current,
      {
        id: `user-${Date.now()}`,
        sender: 'user',
        text: message,
      },
    ]);

    setInput('');

    addBotResponse(getBotResponse(message));
  }

  function showDonationInfo() {
    sendMessage('Tell me about blood donation');
  }

  function showEmergencyHelp() {
    sendMessage('Show me emergency requests');
  }

  function showProfileHelp() {
    sendMessage('How can I manage my profile?');
  }

  return (
    <SafeAreaView style={styles.safe}>
      <KeyboardAvoidingView
        style={styles.keyboard}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <ScrollView
          contentContainerStyle={styles.container}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
        >
          <View style={styles.header}>
            <Pressable
              style={styles.backButton}
              onPress={() => router.back()}
            >
              <Text style={styles.backText}>‹</Text>
            </Pressable>

            <View>
              <Text style={styles.eyebrow}>
                HEMOLINK ASSISTANT
              </Text>

              <Text style={styles.headerTitle}>
                HemoBot
              </Text>
            </View>

            <View style={styles.onlineBadge}>
              <View style={styles.onlineDot} />

              <Text style={styles.onlineText}>
                ONLINE
              </Text>
            </View>
          </View>

          <View style={styles.hero}>
            <Text style={styles.heroSmall}>
              YOUR BLOOD RESPONSE
            </Text>

            <Text style={styles.heroTitle}>
              Smart help when
              {'\n'}
              every second matters.
            </Text>

            <Text style={styles.heroDescription}>
              I can guide you through donations, emergency requests,
              navigation and HemoLink features.
            </Text>

            <View style={styles.botStage}>
              <Animated.View
                style={[
                  styles.outerRing,
                  {
                    transform: [{ rotate }],
                    opacity: glowAnim,
                  },
                ]}
              >
                <View style={styles.ringSegment} />
                <View style={styles.ringSegmentTwo} />
              </Animated.View>

              <Animated.View
                style={[
                  styles.energyRing,
                  {
                    transform: [{ scale: pulseAnim }],
                    opacity: glowAnim,
                  },
                ]}
              />

              <View style={[styles.particle, styles.particleOne]}>
                <View style={styles.particleDot} />
              </View>

              <View style={[styles.particle, styles.particleTwo]}>
                <View style={styles.particleDot} />
              </View>

              <View style={[styles.particle, styles.particleThree]}>
                <View style={styles.particleDot} />
              </View>

              <View style={[styles.particle, styles.particleFour]}>
                <View style={styles.particleDot} />
              </View>

              <Animated.View
                style={[
                  styles.bot,
                  {
                    transform: [{ translateY: floatAnim }],
                  },
                ]}
              >
                <View style={styles.antennaStem} />

                <Animated.View
                  style={[
                    styles.antennaGlow,
                    {
                      opacity: glowAnim,
                      transform: [{ scale: pulseAnim }],
                    },
                  ]}
                />

                <View style={styles.head}>
                  <View style={styles.headHighlight} />

                  <View style={styles.face}>
                    <Animated.View
                      style={[
                        styles.eye,
                        {
                          left: 31,
                          opacity: blinkAnim,
                        },
                      ]}
                    />

                    <Animated.View
                      style={[
                        styles.eye,
                        {
                          right: 31,
                          opacity: blinkAnim,
                        },
                      ]}
                    />

                    <Animated.View
                      style={[
                        styles.scanLine,
                        {
                          transform: [
                            {
                              translateY: scanTranslate,
                            },
                          ],
                        },
                      ]}
                    />

                    <View style={styles.mouth}>
                      <View style={styles.mouthLine} />
                    </View>
                  </View>
                </View>

                <View style={styles.neck} />

                <View style={styles.body}>
                  <View style={styles.shoulderLeft} />
                  <View style={styles.shoulderRight} />

                  <View style={styles.chestPanel}>
                    <Animated.View
                      style={[
                        styles.heartGlow,
                        {
                          opacity: glowAnim,
                          transform: [{ scale: pulseAnim }],
                        },
                      ]}
                    />

                    <View style={styles.bloodDrop}>
                      <View style={styles.dropHighlight} />
                    </View>

                    <Text style={styles.coreText}>
                      HL
                    </Text>
                  </View>

                  <View style={styles.bodyLineOne} />
                  <View style={styles.bodyLineTwo} />
                </View>

                <View style={styles.armLeft} />
                <View style={styles.armRight} />
              </Animated.View>
            </View>

            <View style={styles.speech}>
              <View style={styles.speechTail} />

              <View style={styles.speechTop}>
                <View style={styles.miniBot}>
                  <View style={styles.miniEye} />
                  <View style={styles.miniEye} />
                </View>

                <Text style={styles.speechLabel}>
                  HEMOBOT
                </Text>
              </View>

              <Text style={styles.speechText}>
                Hey! I am HemoBot.
              </Text>

              <Text style={styles.speechSub}>
                I can help you navigate your HemoLink donor journey.
              </Text>
            </View>
          </View>

          <View style={styles.sectionHeader}>
            <View>
              <Text style={styles.sectionEyebrow}>
                SMART SUPPORT
              </Text>

              <Text style={styles.sectionTitle}>
                What can I help with?
              </Text>
            </View>

            <View style={styles.livePill}>
              <View style={styles.liveDot} />

              <Text style={styles.liveText}>
                LIVE
              </Text>
            </View>
          </View>

          <View style={styles.cards}>
            <Pressable
              style={styles.card}
              onPress={showDonationInfo}
              android_ripple={{ color: '#F3E1E4' }}
            >
              <View style={[styles.cardIcon, styles.redIcon]}>
                <Text style={styles.cardSymbol}>
                  +
                </Text>
              </View>

              <View style={styles.cardContent}>
                <Text style={styles.cardTitle}>
                  Blood donation
                </Text>

                <Text style={styles.cardDescription}>
                  Learn about donation eligibility, preparation and
                  the response journey.
                </Text>
              </View>

              <Text style={styles.arrow}>
                ›
              </Text>
            </Pressable>

            <Pressable
              style={styles.card}
              onPress={() => router.push('/requests')}
              android_ripple={{ color: '#ECE9E7' }}
            >
              <View style={[styles.cardIcon, styles.darkIcon]}>
                <Text style={styles.cardSymbol}>
                  !
                </Text>
              </View>

              <View style={styles.cardContent}>
                <Text style={styles.cardTitle}>
                  Emergency requests
                </Text>

                <Text style={styles.cardDescription}>
                  View live emergency blood requests and respond to
                  nearby hospitals.
                </Text>
              </View>

              <Text style={styles.arrow}>
                ›
              </Text>
            </Pressable>

            <Pressable
              style={styles.card}
              onPress={() => router.push('/home')}
              android_ripple={{ color: '#EEEAF0' }}
            >
              <View style={[styles.cardIcon, styles.softIcon]}>
                <Text style={styles.cardSymbol}>
                  H
                </Text>
              </View>

              <View style={styles.cardContent}>
                <Text style={styles.cardTitle}>
                  Your HemoLink app
                </Text>

                <Text style={styles.cardDescription}>
                  Get help with your profile, availability, requests,
                  history and donor activity.
                </Text>
              </View>

              <Text style={styles.arrow}>
                ›
              </Text>
            </Pressable>
          </View>

          <View style={styles.chatSection}>
            <View style={styles.chatHeader}>
              <View>
                <Text style={styles.chatEyebrow}>
                  TALK TO HEMOBOT
                </Text>

                <Text style={styles.chatTitle}>
                  Ask me anything
                </Text>
              </View>

              <View style={styles.chatStatus}>
                <View style={styles.chatStatusDot} />

                <Text style={styles.chatStatusText}>
                  READY
                </Text>
              </View>
            </View>

            <ScrollView
              ref={chatScrollRef}
              style={styles.chatBox}
              contentContainerStyle={styles.chatMessages}
              showsVerticalScrollIndicator={false}
              keyboardShouldPersistTaps="handled"
              onContentSizeChange={() => {
                chatScrollRef.current?.scrollToEnd({
                  animated: true,
                });
              }}
            >
              {messages.map((message) => (
                <View
                  key={message.id}
                  style={[
                    styles.messageRow,
                    message.sender === 'user'
                      ? styles.userMessageRow
                      : styles.botMessageRow,
                  ]}
                >
                  <View
                    style={[
                      styles.messageBubble,
                      message.sender === 'user'
                        ? styles.userBubble
                        : styles.botBubble,
                    ]}
                  >
                    {message.sender === 'bot' && (
                      <Text style={styles.messageLabel}>
                        HEMOBOT
                      </Text>
                    )}

                    <Text
                      style={[
                        styles.messageText,
                        message.sender === 'user'
                          ? styles.userMessageText
                          : styles.botMessageText,
                      ]}
                    >
                      {message.text}
                    </Text>
                  </View>
                </View>
              ))}

              {isTyping && (
                <View style={styles.messageRow}>
                  <View
                    style={[
                      styles.messageBubble,
                      styles.botBubble,
                    ]}
                  >
                    <Text style={styles.messageLabel}>
                      HEMOBOT
                    </Text>

                    <Text style={styles.typingText}>
                      HemoBot is typing...
                    </Text>
                  </View>
                </View>
              )}
            </ScrollView>

            <View style={styles.quickActions}>
              <Pressable
                style={styles.quickButton}
                onPress={() =>
                  sendMessage('Tell me about blood donation')
                }
              >
                <Text style={styles.quickButtonText}>
                  Blood donation
                </Text>
              </Pressable>

              <Pressable
                style={styles.quickButton}
                onPress={() =>
                  sendMessage('Show me emergency requests')
                }
              >
                <Text style={styles.quickButtonText}>
                  Emergency help
                </Text>
              </Pressable>

              <Pressable
                style={styles.quickButton}
                onPress={() =>
                  sendMessage('How can I manage my profile?')
                }
              >
                <Text style={styles.quickButtonText}>
                  My profile
                </Text>
              </Pressable>
            </View>

            <View style={styles.inputRow}>
              <TextInput
                value={input}
                onChangeText={setInput}
                placeholder="Ask HemoBot..."
                placeholderTextColor="#9A928D"
                style={styles.chatInput}
                multiline
                maxLength={300}
                returnKeyType="send"
                onSubmitEditing={() => sendMessage()}
              />

              <Pressable
                style={[
                  styles.sendButton,
                  (!input.trim() || isTyping) &&
                    styles.sendButtonDisabled,
                ]}
                onPress={() => sendMessage()}
                disabled={!input.trim() || isTyping}
              >
                <Text style={styles.sendButtonText}>
                  ↑
                </Text>
              </Pressable>
            </View>
          </View>

          <View style={styles.footer}>
            <View style={styles.footerLine} />

            <Text style={styles.footerBrand}>
              HEMOBOT • HEMOLINK
            </Text>

            <Text style={styles.footerText}>
              Every donor can make a difference.
            </Text>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: '#F8F5F0',
  },

  keyboard: {
    flex: 1,
  },

  container: {
    paddingHorizontal: 20,
    paddingTop: 16,
    paddingBottom: 40,
  },

  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 22,
  },

  backButton: {
    width: 44,
    height: 44,
    borderRadius: 14,
    backgroundColor: '#FFFFFF',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: '#ECE5DE',
  },

  backText: {
    fontSize: 32,
    color: '#241F20',
    lineHeight: 34,
    marginTop: -4,
  },

  eyebrow: {
    color: '#A51D2D',
    fontSize: 10,
    fontWeight: '900',
    letterSpacing: 2,
  },

  headerTitle: {
    color: '#241F20',
    fontSize: 23,
    fontWeight: '900',
    marginTop: 2,
  },

  onlineBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#EFEAE4',
    borderRadius: 20,
    paddingHorizontal: 10,
    paddingVertical: 7,
  },

  onlineDot: {
    width: 7,
    height: 7,
    borderRadius: 4,
    backgroundColor: '#24A148',
    marginRight: 6,
  },

  onlineText: {
    color: '#246B3A',
    fontSize: 9,
    fontWeight: '900',
    letterSpacing: 1,
  },

  hero: {
    backgroundColor: '#FFFFFF',
    borderRadius: 30,
    padding: 22,
    borderWidth: 1,
    borderColor: '#ECE5DE',
    overflow: 'hidden',
  },

  heroSmall: {
    color: '#A51D2D',
    fontSize: 10,
    fontWeight: '900',
    letterSpacing: 1.8,
  },

  heroTitle: {
    color: '#241F20',
    fontSize: 30,
    lineHeight: 35,
    fontWeight: '900',
    marginTop: 7,
  },

  heroDescription: {
    color: '#77706B',
    fontSize: 13,
    lineHeight: 19,
    marginTop: 10,
    maxWidth: width - 90,
  },

  botStage: {
    height: 300,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 4,
  },

  outerRing: {
    position: 'absolute',
    width: 248,
    height: 248,
    borderRadius: 124,
    borderWidth: 2,
    borderColor: '#D72D3C',
  },

  ringSegment: {
    position: 'absolute',
    width: 62,
    height: 12,
    borderRadius: 6,
    backgroundColor: '#A51D2D',
    top: -6,
    left: 93,
  },

  ringSegmentTwo: {
    position: 'absolute',
    width: 40,
    height: 8,
    borderRadius: 4,
    backgroundColor: '#241F20',
    bottom: 5,
    right: 35,
  },

  energyRing: {
    position: 'absolute',
    width: 218,
    height: 218,
    borderRadius: 109,
    borderWidth: 12,
    borderColor: '#F3D7DA',
  },

  bot: {
    width: 170,
    height: 210,
    alignItems: 'center',
  },

  antennaStem: {
    width: 4,
    height: 18,
    backgroundColor: '#241F20',
    borderRadius: 2,
  },

  antennaGlow: {
    position: 'absolute',
    top: -9,
    width: 16,
    height: 16,
    borderRadius: 8,
    backgroundColor: '#D72D3C',
    shadowColor: '#D72D3C',
    shadowOpacity: 0.8,
    shadowRadius: 12,
    elevation: 8,
  },

  head: {
    width: 128,
    height: 94,
    borderRadius: 32,
    backgroundColor: '#2A2526',
    padding: 8,
    marginTop: 1,
    shadowColor: '#000',
    shadowOpacity: 0.2,
    shadowRadius: 12,
    elevation: 9,
  },

  headHighlight: {
    position: 'absolute',
    top: 6,
    left: 18,
    width: 45,
    height: 5,
    borderRadius: 3,
    backgroundColor: '#5C5554',
  },

  face: {
    flex: 1,
    borderRadius: 25,
    backgroundColor: '#111011',
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
    position: 'relative',
  },

  eye: {
    position: 'absolute',
    width: 13,
    height: 13,
    borderRadius: 7,
    backgroundColor: '#FF4656',
    top: 30,
    shadowColor: '#FF4656',
    shadowOpacity: 1,
    shadowRadius: 10,
    elevation: 8,
  },

  scanLine: {
    position: 'absolute',
    width: 90,
    height: 2,
    backgroundColor: '#FF5967',
    opacity: 0.7,
  },

  mouth: {
    position: 'absolute',
    bottom: 22,
    width: 36,
    height: 10,
    borderBottomWidth: 2,
    borderBottomColor: '#D72D3C',
    alignItems: 'center',
  },

  mouthLine: {
    width: 20,
    height: 2,
    backgroundColor: '#D72D3C',
    marginTop: 6,
  },

  neck: {
    width: 35,
    height: 12,
    backgroundColor: '#252122',
  },

  body: {
    width: 112,
    height: 88,
    backgroundColor: '#A51D2D',
    borderRadius: 28,
    marginTop: 4,
    alignItems: 'center',
    overflow: 'visible',
  },

  shoulderLeft: {
    position: 'absolute',
    width: 30,
    height: 54,
    borderRadius: 15,
    backgroundColor: '#7F1725',
    left: -22,
    top: 12,
    transform: [{ rotate: '12deg' }],
  },

  shoulderRight: {
    position: 'absolute',
    width: 30,
    height: 54,
    borderRadius: 15,
    backgroundColor: '#7F1725',
    right: -22,
    top: 12,
    transform: [{ rotate: '-12deg' }],
  },

  chestPanel: {
    width: 55,
    height: 55,
    borderRadius: 18,
    backgroundColor: '#241F20',
    marginTop: 10,
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'visible',
  },

  heartGlow: {
    position: 'absolute',
    width: 58,
    height: 58,
    borderRadius: 29,
    backgroundColor: '#FF4A58',
    opacity: 0.4,
  },

  bloodDrop: {
    width: 22,
    height: 29,
    backgroundColor: '#FFFFFF',
    borderRadius: 14,
    transform: [{ rotate: '45deg' }],
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: -4,
  },

  dropHighlight: {
    width: 5,
    height: 9,
    borderRadius: 3,
    backgroundColor: '#F1DDE0',
    position: 'absolute',
    top: 4,
    left: 5,
  },

  coreText: {
    position: 'absolute',
    bottom: 5,
    color: '#FF4656',
    fontSize: 7,
    fontWeight: '900',
    letterSpacing: 1,
  },

  bodyLineOne: {
    position: 'absolute',
    width: 48,
    height: 3,
    borderRadius: 2,
    backgroundColor: '#C95B66',
    bottom: 12,
  },

  bodyLineTwo: {
    position: 'absolute',
    width: 25,
    height: 3,
    borderRadius: 2,
    backgroundColor: '#D8838B',
    bottom: 6,
  },

  armLeft: {
    position: 'absolute',
    width: 24,
    height: 62,
    borderRadius: 14,
    backgroundColor: '#8D1827',
    left: 3,
    top: 109,
    transform: [{ rotate: '14deg' }],
  },

  armRight: {
    position: 'absolute',
    width: 24,
    height: 62,
    borderRadius: 14,
    backgroundColor: '#8D1827',
    right: 3,
    top: 109,
    transform: [{ rotate: '-14deg' }],
  },

  particle: {
    position: 'absolute',
    width: 8,
    height: 8,
    borderRadius: 4,
  },

  particleOne: {
    top: 58,
    left: 42,
  },

  particleTwo: {
    top: 112,
    right: 27,
  },

  particleThree: {
    bottom: 47,
    left: 58,
  },

  particleFour: {
    bottom: 72,
    right: 46,
  },

  particleDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: '#D72D3C',
  },

  speech: {
    backgroundColor: '#241F20',
    borderRadius: 22,
    padding: 18,
    marginTop: 2,
    position: 'relative',
  },

  speechTail: {
    position: 'absolute',
    width: 16,
    height: 16,
    backgroundColor: '#241F20',
    top: -7,
    left: '50%',
    marginLeft: -8,
    transform: [{ rotate: '45deg' }],
  },

  speechTop: {
    flexDirection: 'row',
    alignItems: 'center',
  },

  miniBot: {
    width: 27,
    height: 27,
    borderRadius: 9,
    backgroundColor: '#A51D2D',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 4,
  },

  miniEye: {
    width: 4,
    height: 4,
    borderRadius: 2,
    backgroundColor: '#FFFFFF',
  },

  speechLabel: {
    color: '#E4A4AA',
    fontSize: 9,
    fontWeight: '900',
    letterSpacing: 1.4,
    marginLeft: 9,
  },

  speechText: {
    color: '#FFFFFF',
    fontSize: 20,
    fontWeight: '900',
    marginTop: 10,
  },

  speechSub: {
    color: '#B9B1AC',
    fontSize: 12,
    lineHeight: 18,
    marginTop: 5,
  },

  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-end',
    marginTop: 30,
    marginBottom: 14,
  },

  sectionEyebrow: {
    color: '#A51D2D',
    fontSize: 9,
    fontWeight: '900',
    letterSpacing: 1.6,
  },

  sectionTitle: {
    color: '#241F20',
    fontSize: 21,
    fontWeight: '900',
    marginTop: 3,
  },

  livePill: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#E9F5EC',
    paddingHorizontal: 9,
    paddingVertical: 6,
    borderRadius: 14,
  },

  liveDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: '#24A148',
    marginRight: 5,
  },

  liveText: {
    color: '#28723E',
    fontSize: 8,
    fontWeight: '900',
  },

  cards: {
    gap: 10,
  },

  card: {
    backgroundColor: '#FFFFFF',
    borderRadius: 20,
    padding: 14,
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#ECE5DE',
  },

  cardIcon: {
    width: 48,
    height: 48,
    borderRadius: 15,
    alignItems: 'center',
    justifyContent: 'center',
  },

  redIcon: {
    backgroundColor: '#F8E5E7',
  },

  darkIcon: {
    backgroundColor: '#ECE9E7',
  },

  softIcon: {
    backgroundColor: '#EEEAF0',
  },

  cardSymbol: {
    fontSize: 22,
    fontWeight: '900',
    color: '#A51D2D',
  },

  cardContent: {
    flex: 1,
    marginLeft: 12,
    paddingRight: 8,
  },

  cardTitle: {
    color: '#241F20',
    fontSize: 14,
    fontWeight: '900',
  },

  cardDescription: {
    color: '#7C746F',
    fontSize: 11,
    lineHeight: 16,
    marginTop: 3,
  },

  arrow: {
    color: '#A51D2D',
    fontSize: 28,
    fontWeight: '300',
  },

  chatSection: {
    backgroundColor: '#FFFFFF',
    borderRadius: 24,
    borderWidth: 1,
    borderColor: '#ECE5DE',
    marginTop: 24,
    padding: 16,
  },

  chatHeader: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    justifyContent: 'space-between',
    marginBottom: 12,
  },

  chatEyebrow: {
    color: '#A51D2D',
    fontSize: 9,
    fontWeight: '900',
    letterSpacing: 1.5,
  },

  chatTitle: {
    color: '#241F20',
    fontSize: 20,
    fontWeight: '900',
    marginTop: 3,
  },

  chatStatus: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#E9F5EC',
    borderRadius: 14,
    paddingHorizontal: 8,
    paddingVertical: 6,
  },

  chatStatusDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: '#24A148',
    marginRight: 5,
  },

  chatStatusText: {
    color: '#28723E',
    fontSize: 8,
    fontWeight: '900',
    letterSpacing: 0.7,
  },

  chatBox: {
    maxHeight: 280,
    borderRadius: 18,
    backgroundColor: '#F8F5F0',
  },

  chatMessages: {
    padding: 12,
    gap: 9,
  },

  messageRow: {
    width: '100%',
    flexDirection: 'row',
  },

  botMessageRow: {
    justifyContent: 'flex-start',
  },

  userMessageRow: {
    justifyContent: 'flex-end',
  },

  messageBubble: {
    maxWidth: '86%',
    borderRadius: 17,
    paddingHorizontal: 13,
    paddingVertical: 10,
  },

  botBubble: {
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#E8DFD8',
    borderBottomLeftRadius: 5,
  },

  userBubble: {
    backgroundColor: '#A51D2D',
    borderBottomRightRadius: 5,
  },

  messageLabel: {
    color: '#A51D2D',
    fontSize: 8,
    fontWeight: '900',
    letterSpacing: 1,
    marginBottom: 4,
  },

  messageText: {
    fontSize: 12,
    lineHeight: 18,
  },

  botMessageText: {
    color: '#403A38',
  },

  userMessageText: {
    color: '#FFFFFF',
  },

  typingText: {
    color: '#8B827D',
    fontSize: 12,
    fontStyle: 'italic',
  },

  quickActions: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 7,
    marginTop: 11,
  },

  quickButton: {
    backgroundColor: '#F8E5E7',
    borderRadius: 14,
    paddingHorizontal: 10,
    paddingVertical: 8,
  },

  quickButtonText: {
    color: '#8F1B29',
    fontSize: 9,
    fontWeight: '800',
  },

  inputRow: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    marginTop: 11,
    gap: 8,
  },

  chatInput: {
    flex: 1,
    minHeight: 46,
    maxHeight: 90,
    backgroundColor: '#F8F5F0',
    borderWidth: 1,
    borderColor: '#E7DED7',
    borderRadius: 16,
    paddingHorizontal: 13,
    paddingTop: 12,
    paddingBottom: 10,
    color: '#241F20',
    fontSize: 12,
  },

  sendButton: {
    width: 46,
    height: 46,
    borderRadius: 16,
    backgroundColor: '#A51D2D',
    alignItems: 'center',
    justifyContent: 'center',
  },

  sendButtonDisabled: {
    backgroundColor: '#D9C4C7',
  },

  sendButtonText: {
    color: '#FFFFFF',
    fontSize: 24,
    fontWeight: '700',
    marginTop: -3,
  },

  footer: {
    alignItems: 'center',
    marginTop: 30,
  },

  footerLine: {
    width: 42,
    height: 3,
    borderRadius: 2,
    backgroundColor: '#A51D2D',
    marginBottom: 12,
  },

  footerBrand: {
    color: '#241F20',
    fontSize: 9,
    fontWeight: '900',
    letterSpacing: 1.7,
  },

  footerText: {
    color: '#958D88',
    fontSize: 10,
    marginTop: 5,
  },
});