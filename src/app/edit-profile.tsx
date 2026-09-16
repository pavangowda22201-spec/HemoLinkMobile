import AsyncStorage from '@react-native-async-storage/async-storage';
import { router } from 'expo-router';
import { useState } from 'react';
import {
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
export default function EditProfileScreen() {
  const [name, setName] = useState('Pavan Gowda');
  const [email, setEmail] = useState('pavan@example.com');
  const [phone, setPhone] = useState('+91 98765 43210');
  const [age, setAge] = useState('24');
  const [gender, setGender] = useState('Male');
  const [location, setLocation] = useState('Bengaluru');
  return (
    <View style={styles.container}>
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        <Text style={styles.eyebrow}>REDSYNC</Text>
        <Text style={styles.title}>Edit Profile</Text>
        <Text style={styles.subtitle}>
          Keep your donor information accurate and up to date.
        </Text>

        <View style={styles.avatarSection}>
          <View style={styles.avatar}>
            <Text style={styles.avatarText}>PG</Text>
          </View>

          <View>
            <Text style={styles.profileName}>Pavan Gowda</Text>
            <Text style={styles.profileMeta}>Verified donor</Text>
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
            <Text style={styles.lockedValue}>O+</Text>
            <Text style={styles.lockedText}>VERIFIED</Text>
          </View>

          <Text style={styles.helperText}>
            Your verified blood group cannot be changed from this screen.
          </Text>
        </View>

      <Pressable
  style={styles.saveButton}
  onPress={async () => {
    await AsyncStorage.setItem(
      'redsync_profile',
      JSON.stringify({
        name,
        email,
        phone,
        age,
        gender,
        location,
      })
    );

    router.back();
  }}
>
  <Text style={styles.saveButtonText}>SAVE CHANGES</Text>
</Pressable>
        <Pressable style={styles.cancelButton}>
          <Text style={styles.cancelButtonText}>CANCEL</Text>
        </Pressable>

        <View style={styles.footerCard}>
          <Text style={styles.footerTitle}>Keep your information current</Text>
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