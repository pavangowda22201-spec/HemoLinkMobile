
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
      <View style={styles.backgroundGlow} />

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
            <Text
              style={[
                styles.tabText,
                !isRegister && styles.activeTabText,
              ]}
            >
              LOGIN
            </Text>
          </Pressable>

          <Pressable
            onPress={() => setMode('register')}
            style={[styles.tab, isRegister && styles.activeTab]}
          >
            <Text
              style={[
                styles.tabText,
                isRegister && styles.activeTabText,
              ]}
            >
              REGISTER
            </Text>
          </Pressable>
        </View>

        <View style={styles.form}>
          <Text style={styles.label}>MOBILE NUMBER</Text>

          <View style={styles.phoneInput}>
            <Text style={styles.country}>+91</Text>

            <View style={styles.divider} />

            <TextInput
              style={styles.phoneField}
              placeholder="Enter mobile number"
              placeholderTextColor="#9A9693"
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
            placeholderTextColor="#9A9693"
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
        REDSYNC • SECURE DONOR ACCESS
      </Text>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F8F5F1',
  },

  backgroundGlow: {
    position: 'absolute',
    width: 260,
    height: 260,
    borderRadius: 130,
    backgroundColor: 'rgba(198, 38, 48, 0.055)',
    top: -125,
    right: -85,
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
    backgroundColor: '#FFFDFC',
    borderWidth: 1,
    borderColor: '#E8E1DC',
  },

  backArrow: {
    marginTop: -3,
    fontSize: 31,
    fontWeight: '300',
    color: '#292625',
  },

  logo: {
    width: 54,
    height: 54,
    borderRadius: 27,
    marginTop: 23,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#FFFDFC',
    borderWidth: 1,
    borderColor: '#E8E1DC',
  },

  drop: {
    width: 19,
    height: 25,
    borderRadius: 14,
    backgroundColor: '#C62630',
    transform: [{ rotate: '45deg' }],
  },

  brand: {
    marginTop: 13,
    fontSize: 15,
    fontWeight: '900',
    letterSpacing: 3,
    color: '#77706C',
  },

  title: {
    marginTop: 28,
    fontSize: 31,
    lineHeight: 37,
    fontWeight: '800',
    color: '#211F1E',
  },

  subtitle: {
    marginTop: 10,
    maxWidth: 340,
    fontSize: 14,
    lineHeight: 21,
    color: '#756F6B',
  },

  tabs: {
    flexDirection: 'row',
    marginTop: 27,
    padding: 4,
    borderRadius: 15,
    backgroundColor: '#EEE9E5',
    borderWidth: 1,
    borderColor: '#E2DCD7',
  },

  tab: {
    flex: 1,
    height: 44,
    borderRadius: 11,
    alignItems: 'center',
    justifyContent: 'center',
  },

  activeTab: {
    backgroundColor: '#C62630',
  },

  tabText: {
    fontSize: 11,
    fontWeight: '800',
    letterSpacing: 1.2,
    color: '#8C8581',
  },

  activeTabText: {
    color: '#FFFFFF',
  },

  form: {
    marginTop: 24,
  },

  label: {
    marginBottom: 8,
    fontSize: 10,
    fontWeight: '800',
    letterSpacing: 1.3,
    color: '#716A66',
  },

  phoneInput: {
    height: 56,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 15,
    marginBottom: 19,
    borderRadius: 15,
    backgroundColor: '#FFFDFC',
    borderWidth: 1,
    borderColor: '#DED7D2',
  },

  country: {
    marginRight: 12,
    fontSize: 14,
    fontWeight: '700',
    color: '#373331',
  },

  divider: {
    width: 1,
    height: 22,
    marginRight: 12,
    backgroundColor: '#DED7D2',
  },

  phoneField: {
    flex: 1,
    height: '100%',
    fontSize: 14,
    color: '#242120',
  },

  input: {
    height: 56,
    paddingHorizontal: 15,
    borderRadius: 15,
    fontSize: 14,
    color: '#242120',
    backgroundColor: '#FFFDFC',
    borderWidth: 1,
    borderColor: '#DED7D2',
  },

  helper: {
    marginTop: 8,
    fontSize: 11,
    color: '#8A827D',
  },

  button: {
    height: 57,
    marginTop: 24,
    paddingHorizontal: 19,
    borderRadius: 17,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#C62630',
  },

  buttonPressed: {
    opacity: 0.82,
  },

  buttonText: {
    fontSize: 11,
    fontWeight: '900',
    letterSpacing: 1.25,
    color: '#FFFFFF',
  },

  arrow: {
    position: 'absolute',
    right: 19,
    fontSize: 24,
    color: '#FFFFFF',
  },

  forgot: {
    alignItems: 'center',
    marginTop: 17,
  },

  forgotText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#C62630',
  },

  footer: {
    paddingBottom: 25,
    textAlign: 'center',
    fontSize: 8,
    fontWeight: '800',
    letterSpacing: 1.8,
    color: '#A39B96',
  },
});
