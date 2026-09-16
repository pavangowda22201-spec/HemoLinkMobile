import { router } from 'expo-router';
import { useState } from 'react';
import {
    KeyboardAvoidingView,
    Platform,
    Pressable,
    StyleSheet,
    Text,
    TextInput,
    View,
} from 'react-native';

export default function LoginScreen() {
  const [mode, setMode] = useState<'login' | 'register'>('login');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');

  const isRegister = mode === 'register';

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <View style={styles.glow} />

      <View style={styles.content}>
        <Pressable onPress={() => router.back()} style={styles.backButton}>
          <Text style={styles.backArrow}>‹</Text>
        </Pressable>

        <View style={styles.logo}>
          <View style={styles.drop} />
        </View>

        <Text style={styles.brand}>REDSYNC</Text>

        <Text style={styles.title}>
          {isRegister ? 'Become a donor.' : 'Welcome back.'}
        </Text>

        <Text style={styles.subtitle}>
          {isRegister
            ? 'Create your donor profile and be ready when someone needs help.'
            : 'Sign in to continue to your donor account.'}
        </Text>

        <View style={styles.tabs}>
          <Pressable
            onPress={() => setMode('login')}
            style={[styles.tab, !isRegister && styles.activeTab]}
          >
            <Text style={[styles.tabText, !isRegister && styles.activeTabText]}>
              LOGIN
            </Text>
          </Pressable>

          <Pressable
            onPress={() => setMode('register')}
            style={[styles.tab, isRegister && styles.activeTab]}
          >
            <Text style={[styles.tabText, isRegister && styles.activeTabText]}>
              REGISTER
            </Text>
          </Pressable>
        </View>

        <View style={styles.form}>
          <Text style={styles.label}>MOBILE NUMBER</Text>

          <View style={styles.phoneInput}>
            <Text style={styles.country}>+91</Text>

            <TextInput
              style={styles.phoneField}
              placeholder="Enter mobile number"
              placeholderTextColor="#58706D"
              keyboardType="phone-pad"
              maxLength={10}
              value={phone}
              onChangeText={setPhone}
            />
          </View>

          <Text style={styles.label}>PASSWORD</Text>

          <TextInput
            style={styles.input}
            placeholder={
              isRegister ? 'Create a password' : 'Enter your password'
            }
            placeholderTextColor="#58706D"
            secureTextEntry
            value={password}
            onChangeText={setPassword}
          />

          {isRegister && (
            <Text style={styles.helper}>
              Use at least 8 characters.
            </Text>
          )}

          <Pressable
            style={({ pressed }) => [
              styles.button,
              pressed && styles.buttonPressed,
            ]}
            onPress={() => router.push('/home')}
          >
            <Text style={styles.buttonText}>
              {isRegister ? 'CREATE DONOR ACCOUNT' : 'SIGN IN'}
            </Text>

            <Text style={styles.arrow}>→</Text>
          </Pressable>

          {!isRegister && (
            <Pressable style={styles.forgot}>
              <Text style={styles.forgotText}>Forgot password?</Text>
            </Pressable>
          )}
        </View>
      </View>

      <Text style={styles.footer}>
        HEMOLINK • SECURE DONOR ACCESS
      </Text>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#071114',
  },

  glow: {
    position: 'absolute',
    width: 260,
    height: 260,
    borderRadius: 130,
    backgroundColor: 'rgba(40,214,188,0.06)',
    top: -120,
    right: -80,
  },

  content: {
    flex: 1,
    paddingHorizontal: 24,
    paddingTop: 24,
  },

  backButton: {
    width: 42,
    height: 42,
    borderRadius: 21,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#0C1C20',
    borderWidth: 1,
    borderColor: '#183438',
  },

  backArrow: {
    marginTop: -3,
    fontSize: 31,
    fontWeight: '300',
    color: '#DCE9E7',
  },

  logo: {
    width: 54,
    height: 54,
    borderRadius: 27,
    marginTop: 23,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#0C1C20',
    borderWidth: 1,
    borderColor: '#1B3A3D',
  },

  drop: {
    width: 19,
    height: 25,
    borderRadius: 14,
    backgroundColor: '#28D6BC',
    transform: [{ rotate: '45deg' }],
  },

  brand: {
    marginTop: 13,
    fontSize: 15,
    fontWeight: '900',
    letterSpacing: 3,
    color: '#8FAAA6',
  },

  title: {
    marginTop: 28,
    fontSize: 31,
    lineHeight: 37,
    fontWeight: '800',
    color: '#F3FAF8',
  },

  subtitle: {
    marginTop: 10,
    maxWidth: 340,
    fontSize: 14,
    lineHeight: 21,
    color: '#8EA6A3',
  },

  tabs: {
    flexDirection: 'row',
    marginTop: 27,
    padding: 4,
    borderRadius: 15,
    backgroundColor: '#0C1C20',
    borderWidth: 1,
    borderColor: '#173438',
  },

  tab: {
    flex: 1,
    height: 44,
    borderRadius: 11,
    alignItems: 'center',
    justifyContent: 'center',
  },

  activeTab: {
    backgroundColor: '#28D6BC',
  },

  tabText: {
    fontSize: 11,
    fontWeight: '800',
    letterSpacing: 1.2,
    color: '#6E8985',
  },

  activeTabText: {
    color: '#061012',
  },

  form: {
    marginTop: 24,
  },

  label: {
    marginBottom: 8,
    fontSize: 10,
    fontWeight: '800',
    letterSpacing: 1.3,
    color: '#819B97',
  },

  phoneInput: {
    height: 56,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 15,
    marginBottom: 19,
    borderRadius: 15,
    backgroundColor: '#0C1C20',
    borderWidth: 1,
    borderColor: '#1A3538',
  },

  country: {
    marginRight: 11,
    fontSize: 14,
    fontWeight: '700',
    color: '#C8D7D5',
  },

  phoneField: {
    flex: 1,
    height: '100%',
    fontSize: 14,
    color: '#F3FAF8',
  },

  input: {
    height: 56,
    paddingHorizontal: 15,
    borderRadius: 15,
    fontSize: 14,
    color: '#F3FAF8',
    backgroundColor: '#0C1C20',
    borderWidth: 1,
    borderColor: '#1A3538',
  },

  helper: {
    marginTop: 8,
    fontSize: 11,
    color: '#5F7774',
  },

  button: {
    height: 57,
    marginTop: 24,
    paddingHorizontal: 19,
    borderRadius: 17,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#28D6BC',
  },

  buttonPressed: {
    opacity: 0.8,
  },

  buttonText: {
    fontSize: 11,
    fontWeight: '900',
    letterSpacing: 1.25,
    color: '#061012',
  },

  arrow: {
    position: 'absolute',
    right: 19,
    fontSize: 24,
    color: '#061012',
  },

  forgot: {
    alignItems: 'center',
    marginTop: 17,
  },

  forgotText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#28D6BC',
  },

  footer: {
    paddingBottom: 25,
    textAlign: 'center',
    fontSize: 8,
    fontWeight: '800',
    letterSpacing: 1.8,
    color: '#435653',
  },
});