import AsyncStorage from '@react-native-async-storage/async-storage';
import { router } from 'expo-router';
import { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { apiGet, apiPut } from '../services/api';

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
  latitude?: number;
  longitude?: number;
};

export default function EditProfileScreen() {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [age, setAge] = useState('');
  const [gender, setGender] = useState('');
  const [location, setLocation] = useState('Bengaluru');
  const [bloodGroup, setBloodGroup] = useState('O+');

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    const loadProfile = async () => {
      try {
        const [donorResponse, savedProfile] = await Promise.all([
          apiGet<Donor>('/donors/me'),
          AsyncStorage.getItem('redsync_profile'),
        ]);

        let localProfile: {
          email?: string;
          age?: string;
          gender?: string;
          location?: string;
        } = {};

        if (savedProfile) {
          try {
            localProfile = JSON.parse(savedProfile);
          } catch {
            localProfile = {};
          }
        }

        setName(donorResponse.name || '');
        setPhone(donorResponse.phone || '');
        setBloodGroup(donorResponse.blood_group || 'O+');

        setEmail(localProfile.email || '');
        setAge(localProfile.age || '');
        setGender(localProfile.gender || '');
        setLocation(localProfile.location || 'Bengaluru');

        await AsyncStorage.setItem(
          'redsync_donor',
          JSON.stringify(donorResponse),
        );
      } catch (error) {
        console.warn('Failed to load donor profile', error);

        Alert.alert(
          'Profile unavailable',
          'Could not load your donor profile. Please check your connection and try again.',
        );
      } finally {
        setLoading(false);
      }
    };

    loadProfile();
  }, []);

  const initials = name
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0])
    .join('')
    .toUpperCase();

  const saveProfile = async () => {
    const trimmedName = name.trim();
    const trimmedPhone = phone.replace(/\D/g, '');

    if (!trimmedName) {
      Alert.alert('Missing name', 'Please enter your full name.');
      return;
    }

    if (!/^\d{10}$/.test(trimmedPhone)) {
      Alert.alert('Invalid phone', 'Please enter a valid 10-digit phone number.');
      return;
    }

    setSaving(true);

    try {
      const updatedDonor = await apiPut<Donor>('/donors/me', {
        name: trimmedName,
        phone: trimmedPhone,
        blood_group: bloodGroup,
        latitude: 12.9716,
        longitude: 77.5946,
      });

      await AsyncStorage.setItem(
        'redsync_profile',
        JSON.stringify({
          name: trimmedName,
          email: email.trim(),
          phone: trimmedPhone,
          age: age.trim(),
          gender: gender.trim(),
          location: location.trim() || 'Bengaluru',
        }),
      );

      await AsyncStorage.setItem(
        'redsync_donor',
        JSON.stringify(updatedDonor),
      );

      Alert.alert('Profile updated', 'Your donor profile has been saved.', [
        {
          text: 'OK',
          onPress: () => router.back(),
        },
      ]);
    } catch (error) {
      console.warn('Failed to update donor profile', error);

      Alert.alert(
        'Update failed',
        error instanceof Error
          ? error.message
          : 'Could not update your donor profile.',
      );
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#C62630" />
        <Text style={styles.loadingText}>Loading your profile...</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
      >
        <Text style={styles.eyebrow}>HEMOLINK</Text>
        <Text style={styles.title}>Edit Profile</Text>
        <Text style={styles.subtitle}>
          Keep your donor information accurate and up to date.
        </Text>

        <View style={styles.avatarSection}>
          <View style={styles.avatar}>
            <Text style={styles.avatarText}>{initials || 'HL'}</Text>
          </View>

          <View>
            <Text style={styles.profileName}>{name || 'Donor'}</Text>
            <Text style={styles.profileMeta}>
              Donor profile
            </Text>
          </View>
        </View>

        <Text style={styles.sectionTitle}>Personal information</Text>

        <View style={styles.formCard}>
          <Text style={styles.label}>FULL NAME</Text>
          <TextInput
            style={styles.input}
            value={name}
            onChangeText={setName}
            placeholder="Enter your full name"
            placeholderTextColor="#99918B"
            autoCapitalize="words"
          />

          <Text style={styles.label}>EMAIL</Text>
          <TextInput
            style={styles.input}
            value={email}
            onChangeText={setEmail}
            placeholder="Enter your email"
            placeholderTextColor="#99918B"
            keyboardType="email-address"
            autoCapitalize="none"
          />

          <Text style={styles.label}>PHONE</Text>
          <TextInput
            style={styles.input}
            value={phone}
            onChangeText={setPhone}
            placeholder="Enter your phone number"
            placeholderTextColor="#99918B"
            keyboardType="phone-pad"
          />

          <Text style={styles.label}>AGE</Text>
          <TextInput
            style={styles.input}
            value={age}
            onChangeText={setAge}
            placeholder="Enter your age"
            placeholderTextColor="#99918B"
            keyboardType="number-pad"
          />

          <Text style={styles.label}>GENDER</Text>
          <TextInput
            style={styles.input}
            value={gender}
            onChangeText={setGender}
            placeholder="Enter your gender"
            placeholderTextColor="#99918B"
          />

          <Text style={styles.label}>LOCATION</Text>
          <TextInput
            style={styles.input}
            value={location}
            onChangeText={setLocation}
            placeholder="Enter your city"
            placeholderTextColor="#99918B"
          />
        </View>

        <Text style={styles.sectionTitle}>Donor information</Text>

        <View style={styles.infoCard}>
          <Text style={styles.label}>BLOOD GROUP</Text>

          <View style={styles.lockedField}>
            <Text style={styles.lockedValue}>{bloodGroup}</Text>
            <Text style={styles.lockedText}>VERIFIED</Text>
          </View>

          <Text style={styles.helperText}>
            Your blood group is managed as part of your donor profile.
          </Text>
        </View>

        <Pressable
          style={[styles.saveButton, saving && styles.saveButtonDisabled]}
          onPress={saveProfile}
          disabled={saving}
        >
          {saving ? (
            <ActivityIndicator color="#FFFFFF" />
          ) : (
            <Text style={styles.saveButtonText}>SAVE CHANGES</Text>
          )}
        </Pressable>

        <Pressable
          style={styles.cancelButton}
          onPress={() => router.back()}
          disabled={saving}
        >
          <Text style={styles.cancelButtonText}>CANCEL</Text>
        </Pressable>

        <View style={styles.footerCard}>
          <Text style={styles.footerTitle}>
            Keep your information current
          </Text>

          <Text style={styles.footerText}>
            Accurate donor details help hospitals contact the right donor when
            an emergency request is created.
          </Text>
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F8F5F1',
  },

  loadingContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#F8F5F1',
  },

  loadingText: {
    marginTop: 12,
    fontSize: 12,
    fontWeight: '700',
    color: '#817A76',
  },

  scrollContent: {
    paddingHorizontal: 20,
    paddingTop: 54,
    paddingBottom: 40,
  },

  eyebrow: {
    fontSize: 10,
    fontWeight: '800',
    letterSpacing: 2,
    color: '#C62630',
    marginBottom: 7,
  },

  title: {
    fontSize: 30,
    fontWeight: '800',
    color: '#292725',
  },

  subtitle: {
    marginTop: 7,
    fontSize: 13,
    lineHeight: 19,
    color: '#8B8580',
    maxWidth: 330,
  },

  avatarSection: {
    marginTop: 24,
    padding: 18,
    borderRadius: 18,
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#E6DFDA',
    flexDirection: 'row',
    alignItems: 'center',
  },

  avatar: {
    width: 58,
    height: 58,
    borderRadius: 29,
    backgroundColor: '#F9E2E3',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 14,
  },

  avatarText: {
    fontSize: 18,
    fontWeight: '800',
    color: '#C62630',
  },

  profileName: {
    fontSize: 17,
    fontWeight: '800',
    color: '#292725',
  },

  profileMeta: {
    marginTop: 4,
    fontSize: 12,
    color: '#8B8580',
  },

  sectionTitle: {
    marginTop: 25,
    marginBottom: 10,
    fontSize: 15,
    fontWeight: '800',
    color: '#292725',
  },

  formCard: {
    padding: 17,
    borderRadius: 18,
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#E6DFDA',
  },

  label: {
    fontSize: 8,
    fontWeight: '800',
    letterSpacing: 1.2,
    color: '#918A84',
    marginBottom: 7,
  },

  input: {
    height: 46,
    borderRadius: 11,
    borderWidth: 1,
    borderColor: '#E3DDD8',
    backgroundColor: '#FCFAF8',
    paddingHorizontal: 13,
    fontSize: 13,
    fontWeight: '600',
    color: '#292725',
    marginBottom: 16,
  },

  infoCard: {
    padding: 17,
    borderRadius: 18,
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#E6DFDA',
  },

  lockedField: {
    height: 46,
    borderRadius: 11,
    borderWidth: 1,
    borderColor: '#E3DDD8',
    backgroundColor: '#F5F1EE',
    paddingHorizontal: 13,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },

  lockedValue: {
    fontSize: 14,
    fontWeight: '800',
    color: '#292725',
  },

  lockedText: {
    fontSize: 8,
    fontWeight: '800',
    letterSpacing: 1,
    color: '#C62630',
  },

  helperText: {
    marginTop: 9,
    fontSize: 11,
    lineHeight: 16,
    color: '#8B8580',
  },

  saveButton: {
    height: 52,
    marginTop: 25,
    borderRadius: 15,
    backgroundColor: '#C62630',
    alignItems: 'center',
    justifyContent: 'center',
  },

  saveButtonDisabled: {
    opacity: 0.7,
  },

  saveButtonText: {
    fontSize: 12,
    fontWeight: '800',
    letterSpacing: 1.1,
    color: '#FFFFFF',
  },

  cancelButton: {
    height: 48,
    marginTop: 10,
    borderRadius: 15,
    borderWidth: 1,
    borderColor: '#D9D1CC',
    backgroundColor: '#FFFFFF',
    alignItems: 'center',
    justifyContent: 'center',
  },

  cancelButtonText: {
    fontSize: 11,
    fontWeight: '800',
    letterSpacing: 1,
    color: '#5F5954',
  },

  footerCard: {
    marginTop: 18,
    padding: 17,
    borderRadius: 18,
    backgroundColor: '#F9E2E3',
    borderWidth: 1,
    borderColor: '#F0D2D4',
  },

  footerTitle: {
    fontSize: 13,
    fontWeight: '800',
    color: '#8F2027',
  },

  footerText: {
    marginTop: 6,
    fontSize: 11,
    lineHeight: 17,
    color: '#7B5557',
  },
});