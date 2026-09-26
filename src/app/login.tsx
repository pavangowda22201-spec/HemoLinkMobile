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

type AuthResponse = {
  message: string;
  access_token: string;
  token_type: string;
  user_id: string;
  user_type: string;
};

type Mode = 'login' | 'register';

const API_BASE_URL = 'https://hemolink-api-tm3c.onrender.com';

export default function LoginScreen() {
  const router = useRouter();

  const [mode, setMode] = useState<Mode>('login');
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [bloodGroup, setBloodGroup] = useState('A-');

  const [loading, setLoading] = useState(false);

  function normalizePhone(value: string) {
    return value.replace(/\D/g, '').slice(-10);
  }

  async function saveSession(
    token: string,
    donor: Donor,
  ) {
    await AsyncStorage.setItem(
      'hemolink_access_token',
      token,
    );

    await AsyncStorage.setItem(
      'redsync_access_token',
      token,
    );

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

  async function fetchMyDonorProfile(
    token: string,
  ): Promise<Donor | null> {
    const response = await fetch(
      `${API_BASE_URL}/donors/me`,
      {
        method: 'GET',
        headers: {
          Authorization: `Bearer ${token}`,
        },
      },
    );

    if (response.status === 404) {
      return null;
    }

    const responseText = await response.text();

    let data: any = null;

    try {
      data = responseText
        ? JSON.parse(responseText)
        : null;
    } catch {
      throw new Error(
        `Donor profile request failed: ${response.status}. Server response: ${responseText.slice(0, 200)}`,
      );
    }

    if (!response.ok) {
      throw new Error(
        data?.detail ||
          data?.message ||
          `Donor profile request failed: ${response.status}`,
      );
    }

    return data as Donor;
  }

  async function createMyDonorProfile(
    token: string,
  ): Promise<Donor> {
    const response = await fetch(
      `${API_BASE_URL}/donors/me`,
      {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          name: name.trim(),
          phone: normalizePhone(phone),
          blood_group: bloodGroup,
          latitude: 12.9716,
          longitude: 77.5946,
        }),
      },
    );

    const responseText = await response.text();

    let data: any = null;

    try {
      data = responseText
        ? JSON.parse(responseText)
        : null;
    } catch {
      throw new Error(
        `Donor profile request failed: ${response.status}. Server response: ${responseText.slice(0, 200)}`,
      );
    }

    if (!response.ok) {
      throw new Error(
        data?.detail ||
          data?.message ||
          `Donor profile creation failed: ${response.status}`,
      );
    }

    return data as Donor;
  }

  async function login() {
    const cleanPhone = normalizePhone(phone);

    if (cleanPhone.length !== 10) {
      Alert.alert(
        'Enter a valid number',
        'Please enter a 10-digit mobile number.',
      );
      return;
    }

    if (!password) {
      Alert.alert(
        'Password required',
        'Please enter your password.',
      );
      return;
    }

    setLoading(true);

    try {
      const params = new URLSearchParams();

      params.append('phone', cleanPhone);
      params.append('password', password);

      const response = await fetch(
        `${API_BASE_URL}/auth/login?${params.toString()}`,
        {
          method: 'POST',
        },
      );

      const responseText = await response.text();

      let data: any = null;

      try {
        data = responseText
          ? JSON.parse(responseText)
          : null;
      } catch {
        throw new Error(
          `Login request failed: ${response.status}. Server response: ${responseText.slice(0, 200)}`,
        );
      }

      if (!response.ok) {
        throw new Error(
          data?.detail ||
            data?.message ||
            'Invalid login credentials.',
        );
      }

      const authData = data as AuthResponse;

      if (
        authData.user_type &&
        authData.user_type !== 'donor'
      ) {
        throw new Error(
          'This account is not registered as a donor.',
        );
      }

      const donor = await fetchMyDonorProfile(
        authData.access_token,
      );

      if (!donor) {
        Alert.alert(
          'Profile incomplete',
          'Your account is valid, but your donor profile has not been created yet.',
        );
        return;
      }

      if (donor.is_suspended) {
        Alert.alert(
          'Account unavailable',
          'This donor account is currently suspended.',
        );
        return;
      }

      await saveSession(
        authData.access_token,
        donor,
      );
    } catch (error) {
      console.error(
        'HemoLink login error:',
        error,
      );

      Alert.alert(
        'Login failed',
        error instanceof Error
          ? error.message
          : 'HemoLink could not complete the login. Please check your connection and try again.',
      );
    } finally {
      setLoading(false);
    }
  }

  async function register() {
    const cleanPhone = normalizePhone(phone);

    if (!name.trim()) {
      Alert.alert(
        'Name required',
        'Please enter your full name.',
      );
      return;
    }

    if (cleanPhone.length !== 10) {
      Alert.alert(
        'Enter a valid number',
        'Please enter a 10-digit mobile number.',
      );
      return;
    }

    if (password.length < 8) {
      Alert.alert(
        'Password too short',
        'Your password must contain at least 8 characters.',
      );
      return;
    }

    setLoading(true);

    try {
      const params = new URLSearchParams();

      params.append('phone', cleanPhone);
      params.append('password', password);
      params.append('user_type', 'donor');

      const response = await fetch(
        `${API_BASE_URL}/auth/register?${params.toString()}`,
        {
          method: 'POST',
        },
      );

      const responseText = await response.text();

      let data: any = null;

      try {
        data = responseText
          ? JSON.parse(responseText)
          : null;
      } catch {
        throw new Error(
          `Registration request failed: ${response.status}. Server response: ${responseText.slice(0, 200)}`,
        );
      }

      if (!response.ok) {
        throw new Error(
          data?.detail ||
            data?.message ||
            'Registration failed.',
        );
      }

      const authData = data as AuthResponse;

      const donor = await createMyDonorProfile(
        authData.access_token,
      );

      await saveSession(
        authData.access_token,
        donor,
      );
    } catch (error) {
      console.error(
        'HemoLink registration error:',
        error,
      );

      Alert.alert(
        'Registration failed',
        error instanceof Error
          ? error.message
          : 'HemoLink could not create your account. Please try again.',
      );
    } finally {
      setLoading(false);
    }
  }

  function submit() {
    if (mode === 'login') {
      login();
    } else {
      register();
    }
  }

  function switchMode(nextMode: Mode) {
    setMode(nextMode);
    setName('');
    setPhone('');
    setPassword('');
    setBloodGroup('A-');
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
          <View style={styles.brandBlock}>
            <View style={styles.logoCircle}>
              <Text style={styles.logoPlus}>+</Text>
            </View>

            <Text style={styles.brand}>
              HEMOLINK
            </Text>

            <Text style={styles.tagline}>
              BLOOD RESPONSE NETWORK
            </Text>
          </View>

          <View style={styles.headingBlock}>
            <Text style={styles.heading}>
              {mode === 'login'
                ? 'Welcome back.'
                : 'Join the network.'}
            </Text>

            <Text style={styles.subheading}>
              {mode === 'login'
                ? 'Respond when someone needs you.'
                : 'Become a donor and help someone when it matters.'}
            </Text>
          </View>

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

          <View style={styles.form}>
            {mode === 'register' && (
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

            <View style={styles.inputGroup}>
              <Text style={styles.label}>
                PASSWORD
              </Text>

              <TextInput
                value={password}
                onChangeText={setPassword}
                placeholder="Minimum 8 characters"
                placeholderTextColor="#AAA2A0"
                secureTextEntry
                autoCapitalize="none"
                style={styles.input}
              />
            </View>

            {mode === 'register' && (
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
          </View>

          <View style={styles.securityCard}>
            <View style={styles.securityDot} />

            <View style={styles.securityTextBlock}>
              <Text style={styles.securityTitle}>
                SECURE ACCOUNT ACCESS
              </Text>

              <Text style={styles.securityText}>
                Your HemoLink account uses secure
                password authentication and a
                protected session.
              </Text>
            </View>
          </View>

          <TouchableOpacity
            style={[
              styles.submitButton,
              loading &&
                styles.submitButtonDisabled,
            ]}
            onPress={submit}
            disabled={loading}
            activeOpacity={0.85}
          >
            {loading ? (
              <ActivityIndicator color="#FFFFFF" />
            ) : (
              <>
                <Text style={styles.submitText}>
                  {mode === 'login'
                    ? 'LOGIN TO HEMOLINK'
                    : 'CREATE HEMOLINK ACCOUNT'}
                </Text>

                <Text style={styles.arrow}>
                  →
                </Text>
              </>
            )}
          </TouchableOpacity>

          <View style={styles.networkCard}>
            <View style={styles.networkDot} />

            <View style={styles.networkTextBlock}>
              <Text style={styles.networkTitle}>
                HEMOLINK NETWORK ONLINE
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

  securityCard: {
    flexDirection: 'row',
    backgroundColor: '#F0ECE7',
    borderRadius: 17,
    padding: 14,
    marginBottom: 17,
  },

  securityDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: '#9B1C31',
    marginTop: 5,
    marginRight: 10,
  },

  securityTextBlock: {
    flex: 1,
  },

  securityTitle: {
    color: '#9B1C31',
    fontSize: 9,
    fontWeight: '900',
    letterSpacing: 1,
    marginBottom: 4,
  },

  securityText: {
    color: '#7D7473',
    fontSize: 10,
    lineHeight: 15,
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