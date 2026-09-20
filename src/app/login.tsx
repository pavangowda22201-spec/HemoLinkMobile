import AsyncStorage from '@react-native-async-storage/async-storage';
import { useRouter } from 'expo-router';
import { useState } from 'react';
import {
    ActivityIndicator,
    Alert,
    KeyboardAvoidingView,
    Platform,
    SafeAreaView,
    ScrollView,
    StatusBar,
    StyleSheet,
    Text,
    TextInput,
    TouchableOpacity,
    View,
} from 'react-native';
import { apiGet, apiPost } from '../services/api';

type Donor = {
  id: string;
  name: string;
  phone: string;
  blood_group: string;
  is_available: boolean;
  is_verified: boolean;
  is_suspended: boolean;
  reliability_score: number;
  total_donations: number;
  total_no_shows: number;
  cooldown_until: string | null;
};

type Mode = 'login' | 'register';

export default function LoginScreen() {
  const router = useRouter();

  const [mode, setMode] = useState<Mode>('login');
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [bloodGroup, setBloodGroup] = useState('A-');

  const [otpSent, setOtpSent] = useState(false);
  const [otp, setOtp] = useState('');
  const [demoOtp, setDemoOtp] = useState('');

  const [loading, setLoading] = useState(false);

  function normalizePhone(value: string) {
    return value.replace(/\D/g, '').slice(-10);
  }

  async function saveDonorAndContinue(donor: Donor) {
    await AsyncStorage.setItem(
      'redsync_donor',
      JSON.stringify(donor),
    );

    await AsyncStorage.setItem(
      'redsync_availability',
      donor.is_available ? 'true' : 'false',
    );

    router.replace('/home');
  }

  function generateOtp() {
    return Math.floor(
      100000 + Math.random() * 900000,
    ).toString();
  }

  function resetOtpFlow() {
    setOtpSent(false);
    setOtp('');
    setDemoOtp('');
  }

  async function sendOtp() {
    const cleanPhone = normalizePhone(phone);

    if (cleanPhone.length !== 10) {
      Alert.alert(
        'Enter a valid number',
        'Please enter a 10-digit mobile number.',
      );
      return;
    }

    if (mode === 'register' && !name.trim()) {
      Alert.alert(
        'Name required',
        'Please enter your name first.',
      );
      return;
    }

    setLoading(true);

    try {
      const generatedOtp = generateOtp();

      setDemoOtp(generatedOtp);
      setOtp('');
      setOtpSent(true);
    } finally {
      setLoading(false);
    }
  }

  async function verifyOtp() {
    const cleanPhone = normalizePhone(phone);

    if (otp.length !== 6) {
      Alert.alert(
        'Invalid OTP',
        'Please enter the 6-digit verification code shown on the screen.',
      );
      return;
    }

    if (otp !== demoOtp) {
      Alert.alert(
        'Incorrect OTP',
        'The verification code is incorrect. Please check the DEMO OTP shown above.',
      );
      return;
    }

    setLoading(true);

    try {
      const response = await apiGet<
        Donor[] | { value: Donor[] }
      >('/donors/');

      const donors = Array.isArray(response)
        ? response
        : Array.isArray(response?.value)
          ? response.value
          : [];

      const existing = donors.find(
        (item) =>
          normalizePhone(item.phone) === cleanPhone,
      );

      if (existing) {
        if (existing.is_suspended) {
          Alert.alert(
            'Account unavailable',
            'This donor account is currently suspended.',
          );
          return;
        }

        await saveDonorAndContinue(existing);
        return;
      }

      const created = await apiPost<Donor>(
        '/donors/',
        {
          name: name.trim() || 'RedSync Donor',
          phone: cleanPhone,
          blood_group: bloodGroup || 'A-',
          latitude: 12.9716,
          longitude: 77.5946,
        },
      );

      await saveDonorAndContinue(created);
    } catch (error) {
      console.error(
        'OTP verification/login error:',
        error,
      );

      Alert.alert(
        'Connection problem',
        'RedSync could not reach the server. Please check your internet connection and try again.',
      );
    } finally {
      setLoading(false);
    }
  }

  function switchMode(nextMode: Mode) {
    setMode(nextMode);
    setName('');
    setPhone('');
    setOtp('');
    setDemoOtp('');
    setOtpSent(false);
  }

  return (
    <SafeAreaView style={styles.safeArea}>
      <StatusBar
        barStyle="dark-content"
        backgroundColor="#F8F5F0"
      />

      <KeyboardAvoidingView
        style={styles.keyboard}
        behavior={
          Platform.OS === 'ios'
            ? 'padding'
            : undefined
        }
      >
        <ScrollView
          contentContainerStyle={styles.content}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          {/* BRAND */}
          <View style={styles.brandBlock}>
            <View style={styles.logoCircle}>
              <Text style={styles.logoPlus}>+</Text>
            </View>

            <Text style={styles.brand}>
              REDSYNC
            </Text>

            <Text style={styles.tagline}>
              BLOOD RESPONSE NETWORK
            </Text>
          </View>

          {/* HEADING */}
          <View style={styles.headingBlock}>
            <Text style={styles.heading}>
              {otpSent
                ? 'Verify your number.'
                : mode === 'login'
                  ? 'Welcome back.'
                  : 'Join the network.'}
            </Text>

            <Text style={styles.subheading}>
              {otpSent
                ? `Enter the 6-digit demo code shown below for +91 ${normalizePhone(phone)}`
                : mode === 'login'
                  ? 'Respond when someone needs you.'
                  : 'Become a donor and help someone when it matters.'}
            </Text>
          </View>

          {/* MODE SWITCH */}
          {!otpSent && (
            <View style={styles.switchContainer}>
              <TouchableOpacity
                style={[
                  styles.switchButton,
                  mode === 'login' &&
                    styles.switchButtonActive,
                ]}
                onPress={() =>
                  switchMode('login')
                }
                activeOpacity={0.8}
              >
                <Text
                  style={[
                    styles.switchText,
                    mode === 'login' &&
                      styles.switchTextActive,
                  ]}
                >
                  LOGIN
                </Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={[
                  styles.switchButton,
                  mode === 'register' &&
                    styles.switchButtonActive,
                ]}
                onPress={() =>
                  switchMode('register')
                }
                activeOpacity={0.8}
              >
                <Text
                  style={[
                    styles.switchText,
                    mode === 'register' &&
                      styles.switchTextActive,
                  ]}
                >
                  REGISTER
                </Text>
              </TouchableOpacity>
            </View>
          )}

          {/* FORM */}
          <View style={styles.form}>
            {!otpSent &&
              mode === 'register' && (
                <View style={styles.inputGroup}>
                  <Text style={styles.label}>
                    FULL NAME
                  </Text>

                  <TextInput
                    value={name}
                    onChangeText={setName}
                    placeholder="Your name"
                    placeholderTextColor="#AAA2A0"
                    style={styles.input}
                    autoCapitalize="words"
                  />
                </View>
              )}

            {!otpSent && (
              <View style={styles.inputGroup}>
                <Text style={styles.label}>
                  MOBILE NUMBER
                </Text>

                <TextInput
                  value={phone}
                  onChangeText={(value) =>
                    setPhone(
                      value
                        .replace(/\D/g, '')
                        .slice(0, 10),
                    )
                  }
                  placeholder="10-digit mobile number"
                  placeholderTextColor="#AAA2A0"
                  keyboardType="phone-pad"
                  style={styles.input}
                  maxLength={10}
                />
              </View>
            )}

            {!otpSent &&
              mode === 'register' && (
                <View style={styles.inputGroup}>
                  <Text style={styles.label}>
                    BLOOD GROUP
                  </Text>

                  <View style={styles.bloodGrid}>
                    {[
                      'A+',
                      'A-',
                      'B+',
                      'B-',
                      'O+',
                      'O-',
                      'AB+',
                      'AB-',
                    ].map((group) => (
                      <TouchableOpacity
                        key={group}
                        style={[
                          styles.bloodOption,
                          bloodGroup === group &&
                            styles.bloodOptionActive,
                        ]}
                        onPress={() =>
                          setBloodGroup(group)
                        }
                        activeOpacity={0.8}
                      >
                        <Text
                          style={[
                            styles.bloodOptionText,
                            bloodGroup === group &&
                              styles.bloodOptionTextActive,
                          ]}
                        >
                          {group}
                        </Text>
                      </TouchableOpacity>
                    ))}
                  </View>
                </View>
              )}

            {otpSent && (
              <View style={styles.otpSection}>
                {/* DEMO OTP DISPLAY */}
                <View style={styles.demoOtpCard}>
                  <View style={styles.demoOtpHeader}>
                    <View
                      style={styles.demoOtpIcon}
                    >
                      <Text
                        style={
                          styles.demoOtpIconText
                        }
                      >
                        ✓
                      </Text>
                    </View>

                    <View>
                      <Text
                        style={
                          styles.demoOtpLabel
                        }
                      >
                        DEMO OTP
                      </Text>

                      <Text
                        style={
                          styles.demoOtpHint
                        }
                      >
                        Use this code to continue
                      </Text>
                    </View>
                  </View>

                  <Text style={styles.demoOtpNumber}>
                    {demoOtp}
                  </Text>

                  <Text
                    style={styles.demoOtpFooter}
                  >
                    No SMS is required for this
                    presentation build.
                  </Text>
                </View>

                <Text style={styles.label}>
                  ENTER VERIFICATION CODE
                </Text>

                <TextInput
                  value={otp}
                  onChangeText={(value) =>
                    setOtp(
                      value
                        .replace(/\D/g, '')
                        .slice(0, 6),
                    )
                  }
                  placeholder="000000"
                  placeholderTextColor="#AAA2A0"
                  keyboardType="number-pad"
                  style={styles.otpInput}
                  maxLength={6}
                  autoFocus
                  textAlign="center"
                />

                <View style={styles.otpInfoCard}>
                  <View style={styles.otpInfoDot} />

                  <View
                    style={
                      styles.otpInfoTextBlock
                    }
                  >
                    <Text
                      style={styles.otpInfoTitle}
                    >
                      DEMO VERIFICATION
                    </Text>

                    <Text
                      style={styles.otpInfoText}
                    >
                      RedSync currently uses a
                      local verification code for
                      the demo. Real SMS OTP can be
                      connected later.
                    </Text>
                  </View>
                </View>
              </View>
            )}
          </View>

          {/* SUBMIT */}
          <TouchableOpacity
            style={[
              styles.submitButton,
              loading &&
                styles.submitButtonDisabled,
            ]}
            onPress={
              otpSent ? verifyOtp : sendOtp
            }
            disabled={loading}
            activeOpacity={0.85}
          >
            {loading ? (
              <ActivityIndicator color="#FFFFFF" />
            ) : (
              <>
                <Text style={styles.submitText}>
                  {otpSent
                    ? 'VERIFY & ENTER REDSYNC'
                    : 'GENERATE DEMO OTP'}
                </Text>

                <Text style={styles.arrow}>
                  →
                </Text>
              </>
            )}
          </TouchableOpacity>

          {/* OTP CONTROLS */}
          {otpSent && !loading && (
            <View style={styles.otpActions}>
              <TouchableOpacity
                onPress={sendOtp}
                activeOpacity={0.7}
              >
                <Text style={styles.resendText}>
                  GENERATE NEW OTP
                </Text>
              </TouchableOpacity>

              <TouchableOpacity
                onPress={resetOtpFlow}
                activeOpacity={0.7}
              >
                <Text
                  style={
                    styles.changeNumberText
                  }
                >
                  CHANGE NUMBER
                </Text>
              </TouchableOpacity>
            </View>
          )}

          {/* NETWORK */}
          <View style={styles.networkCard}>
            <View style={styles.networkDot} />

            <View
              style={styles.networkTextBlock}
            >
              <Text style={styles.networkTitle}>
                REDSYNC NETWORK ONLINE
              </Text>

              <Text style={styles.networkText}>
                Emergency donor matching is
                connected to the live response
                service.
              </Text>
            </View>
          </View>

          <Text style={styles.footer}>
            Every donor can make a difference.
          </Text>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: '#F8F5F0',
  },

  keyboard: {
    flex: 1,
  },

  content: {
    paddingHorizontal: 24,
    paddingTop: 28,
    paddingBottom: 40,
  },

  brandBlock: {
    alignItems: 'center',
    marginBottom: 34,
  },

  logoCircle: {
    width: 58,
    height: 58,
    borderRadius: 29,
    backgroundColor: '#9B1C31',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 13,
    elevation: 4,
  },

  logoPlus: {
    color: '#FFFFFF',
    fontSize: 34,
    fontWeight: '300',
  },

  brand: {
    color: '#9B1C31',
    fontSize: 22,
    fontWeight: '900',
    letterSpacing: 4,
  },

  tagline: {
    color: '#8B8180',
    fontSize: 8,
    fontWeight: '800',
    letterSpacing: 2,
    marginTop: 5,
  },

  headingBlock: {
    marginBottom: 23,
  },

  heading: {
    color: '#241F20',
    fontSize: 31,
    lineHeight: 37,
    fontWeight: '900',
    marginBottom: 8,
  },

  subheading: {
    color: '#777071',
    fontSize: 14,
    lineHeight: 21,
  },

  switchContainer: {
    flexDirection: 'row',
    backgroundColor: '#EEEAE5',
    borderRadius: 15,
    padding: 4,
    marginBottom: 25,
  },

  switchButton: {
    flex: 1,
    height: 43,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },

  switchButtonActive: {
    backgroundColor: '#FFFFFF',
    elevation: 2,
  },

  switchText: {
    color: '#938A8B',
    fontSize: 11,
    fontWeight: '900',
    letterSpacing: 1,
  },

  switchTextActive: {
    color: '#9B1C31',
  },

  form: {
    marginBottom: 18,
  },

  inputGroup: {
    marginBottom: 18,
  },

  label: {
    color: '#665E5F',
    fontSize: 10,
    fontWeight: '900',
    letterSpacing: 1.2,
    marginBottom: 8,
  },

  input: {
    height: 54,
    backgroundColor: '#FFFFFF',
    borderRadius: 15,
    paddingHorizontal: 16,
    fontSize: 15,
    color: '#241F20',
    borderWidth: 1,
    borderColor: '#E8E2DD',
  },

  otpSection: {
    marginTop: 2,
  },

  demoOtpCard: {
    backgroundColor: '#9B1C31',
    borderRadius: 20,
    padding: 18,
    marginBottom: 18,
    elevation: 4,
  },

  demoOtpHeader: {
    flexDirection: 'row',
    alignItems: 'center',
  },

  demoOtpIcon: {
    width: 34,
    height: 34,
    borderRadius: 12,
    backgroundColor: '#FFFFFF',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 10,
  },

  demoOtpIconText: {
    color: '#9B1C31',
    fontSize: 17,
    fontWeight: '900',
  },

  demoOtpLabel: {
    color: '#FFFFFF',
    fontSize: 10,
    fontWeight: '900',
    letterSpacing: 1.5,
  },

  demoOtpHint: {
    color: '#F4D9DD',
    fontSize: 9,
    marginTop: 2,
  },

  demoOtpNumber: {
    color: '#FFFFFF',
    fontSize: 34,
    fontWeight: '900',
    letterSpacing: 9,
    textAlign: 'center',
    marginTop: 15,
    marginLeft: 8,
  },

  demoOtpFooter: {
    color: '#F4D9DD',
    fontSize: 9,
    textAlign: 'center',
    marginTop: 10,
  },

  otpInput: {
    height: 68,
    backgroundColor: '#FFFFFF',
    borderRadius: 17,
    paddingHorizontal: 16,
    fontSize: 27,
    fontWeight: '900',
    letterSpacing: 8,
    color: '#9B1C31',
    borderWidth: 1,
    borderColor: '#E8E2DD',
  },

  otpInfoCard: {
    flexDirection: 'row',
    backgroundColor: '#F0ECE7',
    borderRadius: 17,
    padding: 14,
    marginTop: 14,
  },

  otpInfoDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: '#9B1C31',
    marginTop: 5,
    marginRight: 10,
  },

  otpInfoTextBlock: {
    flex: 1,
  },

  otpInfoTitle: {
    color: '#9B1C31',
    fontSize: 9,
    fontWeight: '900',
    letterSpacing: 1,
    marginBottom: 4,
  },

  otpInfoText: {
    color: '#7D7473',
    fontSize: 10,
    lineHeight: 15,
  },

  bloodGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },

  bloodOption: {
    width: '23%',
    minHeight: 43,
    borderRadius: 12,
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#E8E2DD',
    alignItems: 'center',
    justifyContent: 'center',
  },

  bloodOptionActive: {
    backgroundColor: '#9B1C31',
    borderColor: '#9B1C31',
  },

  bloodOptionText: {
    color: '#6D6565',
    fontSize: 12,
    fontWeight: '800',
  },

  bloodOptionTextActive: {
    color: '#FFFFFF',
  },

  submitButton: {
    height: 58,
    borderRadius: 18,
    backgroundColor: '#9B1C31',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    elevation: 4,
  },

  submitButtonDisabled: {
    opacity: 0.7,
  },

  submitText: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: '900',
    letterSpacing: 1.1,
  },

  arrow: {
    color: '#FFFFFF',
    fontSize: 23,
    marginLeft: 12,
    marginTop: -2,
  },

  otpActions: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingHorizontal: 4,
    marginTop: 16,
  },

  resendText: {
    color: '#9B1C31',
    fontSize: 10,
    fontWeight: '900',
    letterSpacing: 1,
  },

  changeNumberText: {
    color: '#777071',
    fontSize: 10,
    fontWeight: '900',
    letterSpacing: 1,
  },

  networkCard: {
    flexDirection: 'row',
    backgroundColor: '#F0ECE7',
    borderRadius: 17,
    padding: 14,
    marginTop: 17,
  },

  networkDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: '#4E8A58',
    marginTop: 5,
    marginRight: 10,
  },

  networkTextBlock: {
    flex: 1,
  },

  networkTitle: {
    color: '#4E8A58',
    fontSize: 9,
    fontWeight: '900',
    letterSpacing: 1,
    marginBottom: 4,
  },

  networkText: {
    color: '#7D7473',
    fontSize: 10,
    lineHeight: 15,
  },

  footer: {
    textAlign: 'center',
    color: '#9A9190',
    fontSize: 11,
    marginTop: 19,
  },
});