import AsyncStorage from '@react-native-async-storage/async-storage';
import { router } from 'expo-router';
import { useEffect, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import BottomNav from '../components/BottomNav';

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

type ProfileData = {
  name: string;
  email: string;
  phone: string;
  age: string;
  gender: string;
  location: string;
  bloodGroup: string;
  isAvailable: boolean;
  isVerified: boolean;
  reliabilityScore: number;
  totalDonations: number;
};

export default function ProfileScreen() {
  const [profile, setProfile] = useState<ProfileData>({
    name: 'Pavan Gowda',
    email: 'pavan@example.com',
    phone: '+91 98765 43210',
    age: '24',
    gender: 'Male',
    location: 'Bengaluru',
    bloodGroup: 'O+',
    isAvailable: true,
    isVerified: false,
    reliabilityScore: 96,
    totalDonations: 0,
  });

  useEffect(() => {
    const loadProfile = async () => {
      try {
        const savedDonor = await AsyncStorage.getItem('redsync_donor');

        if (savedDonor) {
          const donor: Donor = JSON.parse(savedDonor);

          setProfile((current) => ({
            ...current,
            name: donor.name || current.name,
            phone: donor.phone
              ? `+91 ${donor.phone.replace(/^(\d{5})(\d{5})$/, '$1 $2')}`
              : current.phone,
            bloodGroup: donor.blood_group || current.bloodGroup,
            isAvailable: donor.is_available,
            isVerified: donor.is_verified,
            reliabilityScore: Math.round(donor.reliability_score),
            totalDonations: donor.total_donations,
          }));

          return;
        }

        const savedProfile = await AsyncStorage.getItem('redsync_profile');

        if (savedProfile) {
          const oldProfile = JSON.parse(savedProfile);

          setProfile((current) => ({
            ...current,
            ...oldProfile,
            bloodGroup: oldProfile.bloodGroup || current.bloodGroup,
          }));
        }
      } catch (error) {
        console.warn('Failed to load donor profile', error);
      }
    };

    loadProfile();
  }, []);

  const initials = profile.name
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0])
    .join('')
    .toUpperCase();

  return (
    <View style={styles.container}>
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        <Text style={styles.eyebrow}>REDSYNC</Text>
        <Text style={styles.title}>My Profile</Text>
        <Text style={styles.subtitle}>
          Your donor identity and readiness at a glance.
        </Text>

        <View style={styles.profileCard}>
          <View style={styles.avatar}>
            <Text style={styles.avatarText}>{initials || 'RD'}</Text>
          </View>

          <View style={styles.profileInfo}>
            <View style={styles.nameRow}>
              <Text style={styles.name}>{profile.name}</Text>

              {profile.isVerified && (
                <View style={styles.verifiedBadge}>
                  <Text style={styles.verifiedText}>✓ VERIFIED</Text>
                </View>
              )}
            </View>

            <Text style={styles.profileMeta}>
              {profile.bloodGroup} • {profile.location}
            </Text>

            <Text style={styles.profileEmail}>{profile.email}</Text>

            <Pressable
              style={styles.editButton}
              onPress={() => router.push('/edit-profile')}
            >
              <Text style={styles.editButtonText}>EDIT PROFILE</Text>
            </Pressable>
          </View>
        </View>

        <View
          style={[
            styles.readinessCard,
            !profile.isAvailable && styles.readinessCardOffline,
          ]}
        >
          <View>
            <Text style={styles.readinessLabel}>DONOR STATUS</Text>
            <Text style={styles.readinessTitle}>
              {profile.isAvailable
                ? 'Available to donate'
                : 'Currently unavailable'}
            </Text>
          </View>

          <View style={styles.statusDot} />
        </View>

        <Text style={styles.sectionTitle}>Donor information</Text>

        <View style={styles.infoCard}>
          <View style={styles.infoRow}>
            <View>
              <Text style={styles.label}>BLOOD GROUP</Text>
              <Text style={styles.value}>{profile.bloodGroup}</Text>
            </View>

            <View>
              <Text style={styles.label}>AGE</Text>
              <Text style={styles.infoValue}>{profile.age}</Text>
            </View>
          </View>

          <View style={styles.divider} />

          <View style={styles.infoRow}>
            <View>
              <Text style={styles.label}>GENDER</Text>
              <Text style={styles.value}>{profile.gender}</Text>
            </View>

            <View>
              <Text style={styles.label}>LOCATION</Text>
              <Text style={styles.infoValue}>{profile.location}</Text>
            </View>
          </View>

          <View style={styles.divider} />

          <View>
            <Text style={styles.label}>PHONE</Text>
            <Text style={styles.infoValue}>{profile.phone}</Text>
          </View>
        </View>

        <Text style={styles.sectionTitle}>Donor reliability</Text>

        <View style={styles.reliabilityCard}>
          <View>
            <Text style={styles.reliabilityLabel}>RELIABILITY SCORE</Text>
            <Text style={styles.reliabilityNumber}>
              {profile.reliabilityScore}%
            </Text>
          </View>

          <View style={styles.scoreCircle}>
            <Text style={styles.scoreText}>{profile.reliabilityScore}</Text>
          </View>
        </View>

        <Text style={styles.sectionTitle}>Donation readiness</Text>

        <View style={styles.healthCard}>
          <View style={styles.healthRow}>
            <Text style={styles.healthLabel}>Total donations</Text>
            <Text style={styles.healthValue}>
              {profile.totalDonations}
            </Text>
          </View>

          <View style={styles.healthRow}>
            <Text style={styles.healthLabel}>Smoking / tobacco</Text>
            <Text style={styles.healthValue}>No</Text>
          </View>

          <View style={styles.healthRow}>
            <Text style={styles.healthLabel}>Alcohol</Text>
            <Text style={styles.healthValue}>No</Text>
          </View>

          <View style={styles.healthRow}>
            <Text style={styles.healthLabel}>Known illnesses</Text>
            <Text style={styles.healthValue}>None reported</Text>
          </View>
        </View>

        <View style={styles.footerCard}>
          <Text style={styles.footerTitle}>Keep your profile updated.</Text>
          <Text style={styles.footerText}>
            Accurate donor information helps hospitals match you safely and
            quickly during emergencies.
          </Text>
        </View>
      </ScrollView>

      <BottomNav activeTab="profile" />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F8F5F1',
  },

  scrollContent: {
    paddingHorizontal: 22,
    paddingTop: 32,
    paddingBottom: 120,
  },

  eyebrow: {
    fontSize: 9,
    fontWeight: '900',
    letterSpacing: 2,
    color: '#C62630',
  },

  title: {
    marginTop: 8,
    fontSize: 30,
    fontWeight: '900',
    color: '#292625',
  },

  subtitle: {
    marginTop: 6,
    fontSize: 12,
    lineHeight: 18,
    color: '#817A76',
  },

  profileCard: {
    marginTop: 24,
    padding: 18,
    borderRadius: 20,
    backgroundColor: '#FFFDFC',
    borderWidth: 1,
    borderColor: '#E3DCD7',
    flexDirection: 'row',
    alignItems: 'center',
  },

  avatar: {
    width: 58,
    height: 58,
    borderRadius: 29,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#F7E4E5',
  },

  avatarText: {
    fontSize: 18,
    fontWeight: '900',
    color: '#C62630',
  },

  profileInfo: {
    flex: 1,
    marginLeft: 14,
  },

  nameRow: {
    flexDirection: 'row',
    alignItems: 'center',
    flexWrap: 'wrap',
  },

  name: {
    fontSize: 17,
    fontWeight: '900',
    color: '#292625',
  },

  verifiedBadge: {
    marginLeft: 7,
    paddingHorizontal: 7,
    paddingVertical: 4,
    borderRadius: 7,
    backgroundColor: '#F7E4E5',
  },

  verifiedText: {
    fontSize: 6,
    fontWeight: '900',
    letterSpacing: 0.5,
    color: '#C62630',
  },

  profileMeta: {
    marginTop: 5,
    fontSize: 11,
    fontWeight: '700',
    color: '#5F5956',
  },

  profileEmail: {
    marginTop: 3,
    fontSize: 10,
    color: '#817A76',
  },

  editButton: {
    alignSelf: 'flex-start',
    marginTop: 9,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 8,
    backgroundColor: '#F3EEEA',
  },

  editButtonText: {
    fontSize: 7,
    fontWeight: '900',
    letterSpacing: 0.8,
    color: '#C62630',
  },

  readinessCard: {
    marginTop: 14,
    padding: 17,
    borderRadius: 18,
    backgroundColor: '#C62630',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },

  readinessCardOffline: {
    backgroundColor: '#706A67',
  },

  readinessLabel: {
    fontSize: 8,
    fontWeight: '900',
    letterSpacing: 1,
    color: 'rgba(255,255,255,0.72)',
  },

  readinessTitle: {
    marginTop: 4,
    fontSize: 15,
    fontWeight: '900',
    color: '#FFFFFF',
  },

  statusDot: {
    width: 12,
    height: 12,
    borderRadius: 6,
    backgroundColor: '#FFFFFF',
  },

  sectionTitle: {
    marginTop: 26,
    marginBottom: 11,
    fontSize: 16,
    fontWeight: '900',
    color: '#292625',
  },

  infoCard: {
    padding: 18,
    borderRadius: 18,
    backgroundColor: '#FFFDFC',
    borderWidth: 1,
    borderColor: '#E3DCD7',
  },

  infoRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },

  label: {
    fontSize: 7,
    fontWeight: '900',
    letterSpacing: 0.9,
    color: '#9A928D',
  },

  value: {
    marginTop: 5,
    fontSize: 12,
    fontWeight: '800',
    color: '#292625',
  },

  infoValue: {
    marginTop: 5,
    fontSize: 12,
    fontWeight: '800',
    color: '#292625',
    textAlign: 'right',
  },

  divider: {
    height: 1,
    marginVertical: 15,
    backgroundColor: '#E9E3DF',
  },

  reliabilityCard: {
    padding: 18,
    borderRadius: 18,
    backgroundColor: '#FFFDFC',
    borderWidth: 1,
    borderColor: '#E3DCD7',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },

  reliabilityLabel: {
    fontSize: 8,
    fontWeight: '900',
    letterSpacing: 1,
    color: '#9A928D',
  },

  reliabilityNumber: {
    marginTop: 4,
    fontSize: 26,
    fontWeight: '900',
    color: '#C62630',
  },

  scoreCircle: {
    width: 58,
    height: 58,
    borderRadius: 29,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#F7E4E5',
  },

  scoreText: {
    fontSize: 16,
    fontWeight: '900',
    color: '#C62630',
  },

  healthCard: {
    padding: 18,
    borderRadius: 18,
    backgroundColor: '#FFFDFC',
    borderWidth: 1,
    borderColor: '#E3DCD7',
  },

  healthRow: {
    paddingVertical: 7,
    flexDirection: 'row',
    justifyContent: 'space-between',
  },

  healthLabel: {
    fontSize: 10,
    color: '#817A76',
  },

  healthValue: {
    maxWidth: 160,
    fontSize: 10,
    fontWeight: '800',
    color: '#292625',
    textAlign: 'right',
  },

  footerCard: {
    marginTop: 18,
    padding: 18,
    borderRadius: 18,
    backgroundColor: '#F1E8E4',
  },

  footerTitle: {
    fontSize: 14,
    fontWeight: '900',
    color: '#292625',
  },

  footerText: {
    marginTop: 5,
    fontSize: 11,
    lineHeight: 17,
    color: '#817A76',
  },
});