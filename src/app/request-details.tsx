import AsyncStorage from '@react-native-async-storage/async-storage';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useEffect, useState } from 'react';
import {
    ActivityIndicator,
    Alert,
    SafeAreaView,
    ScrollView,
    StyleSheet,
    Text,
    TouchableOpacity,
    View,
} from 'react-native';
import { apiGet, apiPost } from '../services/api';

type Request = {
  id: string;
  hospital_name: string;
  blood_group_needed: string;
  units_needed: number;
  urgency: string;
  status: string;
  latitude: number;
  longitude: number;
  current_radius_km: number;
  eta_window_minutes: number;
  notes?: string | null;
  created_at?: string;
  fulfilled_at?: string | null;
};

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
  cooldown_until?: string | null;
};

type DonorResponse = Donor[] | { value: Donor[] };

export default function RequestDetailsScreen() {
  const router = useRouter();

  const { requestId } = useLocalSearchParams<{
    requestId: string;
  }>();

  const [request, setRequest] = useState<Request | null>(null);
  const [donor, setDonor] = useState<Donor | null>(null);

  const [loading, setLoading] = useState(true);
  const [accepting, setAccepting] = useState(false);
  const [accepted, setAccepted] = useState(false);
  const [declined, setDeclined] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    loadRequest();
  }, [requestId]);

  async function loadRequest() {
    try {
      setLoading(true);
      setError('');

      if (!requestId) {
        setError('Emergency request ID is missing.');
        return;
      }

      const [requestData, savedDonor] = await Promise.all([
        apiGet<Request>(`/requests/${requestId}`),
        AsyncStorage.getItem('redsync_donor'),
      ]);

      setRequest(requestData);

      if (savedDonor) {
        const localDonor = JSON.parse(savedDonor) as Donor;

        try {
          // Always refresh the donor from the backend before accepting.
          const donorResponse = await apiGet<DonorResponse>('/donors/');

          const donors = Array.isArray(donorResponse)
            ? donorResponse
            : donorResponse.value;

          const freshDonor = donors.find(
            (item) =>
              String(item.id) === String(localDonor.id) ||
              item.phone === localDonor.phone,
          );

          if (freshDonor) {
            setDonor(freshDonor);

            await AsyncStorage.setItem(
              'redsync_donor',
              JSON.stringify(freshDonor),
            );
          } else {
            setDonor(localDonor);
          }
        } catch {
          // If donor refresh fails, keep the locally saved donor.
          setDonor(localDonor);
        }
      }
    } catch (err) {
      console.error('Failed to load request:', err);
      setError('Unable to load this emergency request.');
    } finally {
      setLoading(false);
    }
  }

  async function handleAccept() {
    if (!request || !donor) {
      Alert.alert(
        'Donor information unavailable',
        'Please return to Home and try again.',
      );
      return;
    }

    if (donor.is_suspended) {
      Alert.alert(
        'Account unavailable',
        'Your donor account is currently suspended.',
      );
      return;
    }

    if (!donor.is_available) {
      Alert.alert(
        'You are unavailable',
        'Turn on donor availability from the Home screen before accepting an emergency request.',
      );
      return;
    }

    if (donor.cooldown_until) {
      Alert.alert(
        'Donation cooldown',
        'You are currently in a donation cooldown period.',
      );
      return;
    }

    if (request.status !== 'open' && request.status !== 'matching') {
      Alert.alert(
        'Request unavailable',
        'This emergency request is no longer accepting donors.',
      );
      return;
    }

    try {
      setAccepting(true);
      setError('');

      const response = await apiPost(
        `/acceptances/${request.id}/accept/${donor.id}`,
        {},
      );

      console.log('Acceptance response:', response);

      setAccepted(true);

      // Save the refreshed donor locally.
      const updatedDonor = {
        ...donor,
        is_available: false,
      };

      await AsyncStorage.setItem(
        'redsync_donor',
        JSON.stringify(updatedDonor),
      );

      setDonor(updatedDonor);
    } catch (err: any) {
      console.error('Accept request failed:', err);

      const message =
        err?.message || 'Unable to accept this emergency request.';

      setError(message);

      Alert.alert(
        'Could not accept request',
        'The request may have already been accepted or your donor status may have changed. Please refresh and try again.',
      );
    } finally {
      setAccepting(false);
    }
  }

  function handleDecline() {
    setDeclined(true);

    setTimeout(() => {
      router.back();
    }, 500);
  }

  function handleContinue() {
    router.push({
      pathname: '/active-request',
      params: {
        requestId: String(request?.id ?? ''),
      },
    });
  }

  if (loading) {
    return (
      <SafeAreaView style={styles.safeArea}>
        <View style={styles.centerContent}>
          <ActivityIndicator size="large" color="#9F1239" />

          <Text style={styles.loadingTitle}>
            Loading emergency request
          </Text>

          <Text style={styles.loadingText}>
            Connecting to the RedSync response network...
          </Text>
        </View>
      </SafeAreaView>
    );
  }

  if (error && !request) {
    return (
      <SafeAreaView style={styles.safeArea}>
        <View style={styles.centerContent}>
          <View style={styles.errorIcon}>
            <Text style={styles.errorIconText}>!</Text>
          </View>

          <Text style={styles.errorTitle}>
            Something went wrong
          </Text>

          <Text style={styles.errorText}>{error}</Text>

          <TouchableOpacity
            style={styles.primaryButton}
            onPress={loadRequest}
            activeOpacity={0.85}
          >
            <Text style={styles.primaryButtonText}>
              TRY AGAIN
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.secondaryButton}
            onPress={() => router.back()}
            activeOpacity={0.85}
          >
            <Text style={styles.secondaryButtonText}>
              GO BACK
            </Text>
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    );
  }

  if (!request) {
    return (
      <SafeAreaView style={styles.safeArea}>
        <View style={styles.centerContent}>
          <Text style={styles.errorTitle}>
            Request not found
          </Text>

          <TouchableOpacity
            style={styles.primaryButton}
            onPress={() => router.back()}
            activeOpacity={0.85}
          >
            <Text style={styles.primaryButtonText}>
              GO BACK
            </Text>
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    );
  }

  if (declined) {
    return (
      <SafeAreaView style={styles.safeArea}>
        <View style={styles.centerContent}>
          <View style={styles.declinedIcon}>
            <Text style={styles.declinedIconText}>×</Text>
          </View>

          <Text style={styles.successTitle}>
            Request declined
          </Text>

          <Text style={styles.loadingText}>
            Returning to your donor home...
          </Text>
        </View>
      </SafeAreaView>
    );
  }

  if (accepted) {
    return (
      <SafeAreaView style={styles.safeArea}>
        <ScrollView
          contentContainerStyle={styles.successContainer}
          showsVerticalScrollIndicator={false}
        >
          <View style={styles.acceptedIcon}>
            <Text style={styles.acceptedIconText}>✓</Text>
          </View>

          <Text style={styles.successTitle}>
            Request Accepted
          </Text>

          <Text style={styles.successSubtitle}>
            You are now helping respond to an active blood emergency.
          </Text>

          <View style={styles.successCard}>
            <Text style={styles.successCardLabel}>
              HOSPITAL
            </Text>

            <Text style={styles.successCardValue}>
              {request.hospital_name}
            </Text>

            <View style={styles.divider} />

            <View style={styles.successRow}>
              <View>
                <Text style={styles.successSmallLabel}>
                  BLOOD GROUP
                </Text>
                <Text style={styles.successSmallValue}>
                  {request.blood_group_needed}
                </Text>
              </View>

              <View>
                <Text style={styles.successSmallLabel}>
                  UNITS
                </Text>
                <Text style={styles.successSmallValue}>
                  {request.units_needed}
                </Text>
              </View>

              <View>
                <Text style={styles.successSmallLabel}>
                  ETA
                </Text>
                <Text style={styles.successSmallValue}>
                  {request.eta_window_minutes} min
                </Text>
              </View>
            </View>
          </View>

          <View style={styles.nextCard}>
            <Text style={styles.nextTitle}>
              What happens next?
            </Text>

            <Text style={styles.nextText}>
              Continue to the active donation screen to track your response
              journey.
            </Text>
          </View>

          <TouchableOpacity
            style={styles.primaryButton}
            onPress={handleContinue}
            activeOpacity={0.85}
          >
            <Text style={styles.primaryButtonText}>
              CONTINUE
            </Text>
          </TouchableOpacity>
        </ScrollView>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.safeArea}>
      <ScrollView
        contentContainerStyle={styles.container}
        showsVerticalScrollIndicator={false}
      >
        <TouchableOpacity
          style={styles.backButton}
          onPress={() => router.back()}
          activeOpacity={0.7}
        >
          <Text style={styles.backButtonText}>‹</Text>

          <Text style={styles.backLabel}>
            Emergency request
          </Text>
        </TouchableOpacity>

        <View style={styles.header}>
          <View style={styles.urgentBadge}>
            <View style={styles.urgentDot} />

            <Text style={styles.urgentText}>
              {request.urgency?.toUpperCase() || 'URGENT'}
            </Text>
          </View>

          <Text style={styles.title}>
            Blood needed
          </Text>

          <Text style={styles.subtitle}>
            A nearby hospital has requested an urgent donor response.
          </Text>
        </View>

        <View style={styles.bloodCard}>
          <Text style={styles.bloodLabel}>
            REQUIRED BLOOD GROUP
          </Text>

          <Text style={styles.bloodGroup}>
            {request.blood_group_needed}
          </Text>

          <View style={styles.bloodBottomRow}>
            <View>
              <Text style={styles.bloodSmallLabel}>
                UNITS NEEDED
              </Text>

              <Text style={styles.bloodSmallValue}>
                {request.units_needed}
              </Text>
            </View>

            <View style={styles.bloodVerticalDivider} />

            <View>
              <Text style={styles.bloodSmallLabel}>
                RESPONSE WINDOW
              </Text>

              <Text style={styles.bloodSmallValue}>
                {request.eta_window_minutes} min
              </Text>
            </View>
          </View>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>
            Hospital
          </Text>

          <View style={styles.card}>
            <View style={styles.hospitalIcon}>
              <Text style={styles.hospitalIconText}>+</Text>
            </View>

            <View style={styles.hospitalInfo}>
              <Text style={styles.hospitalName}>
                {request.hospital_name}
              </Text>

              <Text style={styles.hospitalLocation}>
                Bengaluru
              </Text>
            </View>
          </View>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>
            Request details
          </Text>

          <View style={styles.card}>
            <View style={styles.detailRow}>
              <Text style={styles.detailLabel}>
                Request status
              </Text>

              <Text style={styles.detailValue}>
                {request.status.toUpperCase()}
              </Text>
            </View>

            <View style={styles.detailDivider} />

            <View style={styles.detailRow}>
              <Text style={styles.detailLabel}>
                Search radius
              </Text>

              <Text style={styles.detailValue}>
                {request.current_radius_km} km
              </Text>
            </View>

            {request.notes ? (
              <>
                <View style={styles.detailDivider} />

                <View>
                  <Text style={styles.detailLabel}>
                    Hospital note
                  </Text>

                  <Text style={styles.notesText}>
                    {request.notes}
                  </Text>
                </View>
              </>
            ) : null}
          </View>
        </View>

        {donor ? (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>
              Your donor profile
            </Text>

            <View style={styles.card}>
              <View style={styles.profileRow}>
                <View style={styles.avatar}>
                  <Text style={styles.avatarText}>
                    {donor.name?.charAt(0)?.toUpperCase() || 'D'}
                  </Text>
                </View>

                <View style={styles.profileInfo}>
                  <Text style={styles.profileName}>
                    {donor.name}
                  </Text>

                  <Text style={styles.profileBlood}>
                    {donor.blood_group} donor
                  </Text>
                </View>

                {donor.is_verified ? (
                  <View style={styles.verifiedBadge}>
                    <Text style={styles.verifiedText}>
                      VERIFIED
                    </Text>
                  </View>
                ) : null}
              </View>

              <View style={styles.statsRow}>
                <View style={styles.stat}>
                  <Text style={styles.statValue}>
                    {donor.reliability_score}
                  </Text>

                  <Text style={styles.statLabel}>
                    Reliability
                  </Text>
                </View>

                <View style={styles.statDivider} />

                <View style={styles.stat}>
                  <Text style={styles.statValue}>
                    {donor.total_donations}
                  </Text>

                  <Text style={styles.statLabel}>
                    Donations
                  </Text>
                </View>
              </View>
            </View>
          </View>
        ) : null}

        {error ? (
          <View style={styles.warningBox}>
            <Text style={styles.warningText}>
              {error}
            </Text>
          </View>
        ) : null}

        <View style={styles.bottomArea}>
          <TouchableOpacity
            style={[
              styles.acceptButton,
              accepting && styles.acceptButtonDisabled,
            ]}
            onPress={handleAccept}
            disabled={accepting}
            activeOpacity={0.85}
          >
            {accepting ? (
              <ActivityIndicator color="#FFFFFF" />
            ) : (
              <Text style={styles.acceptButtonText}>
                ACCEPT REQUEST
              </Text>
            )}
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.declineButton}
            onPress={handleDecline}
            disabled={accepting}
            activeOpacity={0.7}
          >
            <Text style={styles.declineButtonText}>
              DECLINE
            </Text>
          </TouchableOpacity>

          <Text style={styles.footerText}>
            By accepting, you agree to respond within the requested
            emergency window.
          </Text>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: '#FAF8F5',
  },

  container: {
    paddingHorizontal: 20,
    paddingBottom: 36,
  },

  successContainer: {
    flexGrow: 1,
    justifyContent: 'center',
    paddingHorizontal: 24,
    paddingBottom: 40,
  },

  centerContent: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 28,
  },

  loadingTitle: {
    marginTop: 20,
    fontSize: 20,
    fontWeight: '700',
    color: '#241F20',
  },

  loadingText: {
    marginTop: 8,
    textAlign: 'center',
    fontSize: 14,
    lineHeight: 21,
    color: '#777174',
  },

  backButton: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 12,
    marginBottom: 20,
  },

  backButtonText: {
    fontSize: 38,
    lineHeight: 36,
    color: '#8F1239',
    marginRight: 6,
  },

  backLabel: {
    fontSize: 14,
    fontWeight: '600',
    color: '#5D5558',
  },

  header: {
    marginBottom: 22,
  },

  urgentBadge: {
    alignSelf: 'flex-start',
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 11,
    paddingVertical: 7,
    borderRadius: 20,
    backgroundColor: '#FCE7EC',
    marginBottom: 12,
  },

  urgentDot: {
    width: 7,
    height: 7,
    borderRadius: 4,
    backgroundColor: '#B4234D',
    marginRight: 7,
  },

  urgentText: {
    fontSize: 11,
    fontWeight: '800',
    letterSpacing: 0.8,
    color: '#9F1239',
  },

  title: {
    fontSize: 32,
    fontWeight: '800',
    color: '#241F20',
    letterSpacing: -0.7,
  },

  subtitle: {
    marginTop: 7,
    fontSize: 15,
    lineHeight: 22,
    color: '#777174',
  },

  bloodCard: {
    backgroundColor: '#8F1239',
    borderRadius: 24,
    padding: 22,
    marginBottom: 28,
  },

  bloodLabel: {
    fontSize: 11,
    fontWeight: '800',
    letterSpacing: 1,
    color: '#F9DCE5',
  },

  bloodGroup: {
    marginTop: 4,
    fontSize: 52,
    lineHeight: 60,
    fontWeight: '900',
    color: '#FFFFFF',
  },

  bloodBottomRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 18,
  },

  bloodSmallLabel: {
    fontSize: 10,
    fontWeight: '700',
    letterSpacing: 0.6,
    color: '#F4C8D5',
  },

  bloodSmallValue: {
    marginTop: 3,
    fontSize: 16,
    fontWeight: '800',
    color: '#FFFFFF',
  },

  bloodVerticalDivider: {
    width: 1,
    height: 38,
    backgroundColor: '#C66A87',
    marginHorizontal: 24,
  },

  section: {
    marginBottom: 24,
  },

  sectionTitle: {
    fontSize: 17,
    fontWeight: '800',
    color: '#30292C',
    marginBottom: 10,
  },

  card: {
    backgroundColor: '#FFFFFF',
    borderRadius: 18,
    padding: 17,
    borderWidth: 1,
    borderColor: '#EEE7E3',
  },

  hospitalIcon: {
    width: 48,
    height: 48,
    borderRadius: 15,
    backgroundColor: '#FCE7EC',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 13,
  },

  hospitalIconText: {
    fontSize: 27,
    fontWeight: '800',
    color: '#9F1239',
  },

  hospitalInfo: {
    flex: 1,
  },

  hospitalName: {
    fontSize: 16,
    fontWeight: '800',
    color: '#292325',
  },

  hospitalLocation: {
    marginTop: 4,
    fontSize: 13,
    color: '#7B7376',
  },

  detailRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    minHeight: 36,
  },

  detailLabel: {
    fontSize: 13,
    color: '#81797C',
    fontWeight: '600',
  },

  detailValue: {
    fontSize: 14,
    color: '#30292C',
    fontWeight: '800',
  },

  detailDivider: {
    height: 1,
    backgroundColor: '#F0EBE8',
    marginVertical: 12,
  },

  notesText: {
    marginTop: 7,
    fontSize: 14,
    lineHeight: 21,
    color: '#5D5558',
  },

  profileRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },

  avatar: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: '#FCE7EC',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },

  avatarText: {
    fontSize: 20,
    fontWeight: '800',
    color: '#9F1239',
  },

  profileInfo: {
    flex: 1,
  },

  profileName: {
    fontSize: 16,
    fontWeight: '800',
    color: '#30292C',
  },

  profileBlood: {
    marginTop: 3,
    fontSize: 13,
    color: '#7B7376',
  },

  verifiedBadge: {
    paddingHorizontal: 8,
    paddingVertical: 5,
    borderRadius: 8,
    backgroundColor: '#E9F7EF',
  },

  verifiedText: {
    fontSize: 9,
    fontWeight: '900',
    color: '#18794E',
    letterSpacing: 0.5,
  },

  statsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 18,
    paddingTop: 15,
    borderTopWidth: 1,
    borderTopColor: '#F0EBE8',
  },

  stat: {
    flex: 1,
    alignItems: 'center',
  },

  statValue: {
    fontSize: 20,
    fontWeight: '900',
    color: '#8F1239',
  },

  statLabel: {
    marginTop: 3,
    fontSize: 11,
    color: '#81797C',
    fontWeight: '600',
  },

  statDivider: {
    width: 1,
    height: 34,
    backgroundColor: '#EAE3DF',
  },

  warningBox: {
    padding: 13,
    borderRadius: 13,
    backgroundColor: '#FFF4E5',
    borderWidth: 1,
    borderColor: '#F4D5A5',
    marginBottom: 18,
  },

  warningText: {
    fontSize: 12,
    lineHeight: 18,
    color: '#8A5A15',
    textAlign: 'center',
  },

  bottomArea: {
    marginTop: 2,
  },

  acceptButton: {
    height: 56,
    borderRadius: 17,
    backgroundColor: '#8F1239',
    alignItems: 'center',
    justifyContent: 'center',
  },

  acceptButtonDisabled: {
    opacity: 0.75,
  },

  acceptButtonText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '900',
    letterSpacing: 0.8,
  },

  declineButton: {
    height: 50,
    borderRadius: 17,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 9,
    backgroundColor: '#F3EFED',
  },

  declineButtonText: {
    fontSize: 13,
    fontWeight: '800',
    color: '#655D60',
    letterSpacing: 0.5,
  },

  footerText: {
    marginTop: 12,
    textAlign: 'center',
    fontSize: 11,
    lineHeight: 16,
    color: '#9A9295',
    paddingHorizontal: 12,
  },

  errorIcon: {
    width: 62,
    height: 62,
    borderRadius: 31,
    backgroundColor: '#FCE7EC',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 18,
  },

  errorIconText: {
    fontSize: 32,
    fontWeight: '900',
    color: '#9F1239',
  },

  errorTitle: {
    fontSize: 22,
    fontWeight: '800',
    color: '#30292C',
    textAlign: 'center',
  },

  errorText: {
    marginTop: 8,
    marginBottom: 24,
    fontSize: 14,
    lineHeight: 21,
    color: '#777174',
    textAlign: 'center',
  },

  primaryButton: {
    width: '100%',
    height: 54,
    borderRadius: 16,
    backgroundColor: '#8F1239',
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 24,
  },

  primaryButtonText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '900',
    letterSpacing: 0.7,
  },

  secondaryButton: {
    width: '100%',
    height: 50,
    borderRadius: 16,
    backgroundColor: '#F3EFED',
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 10,
  },

  secondaryButtonText: {
    color: '#655D60',
    fontSize: 13,
    fontWeight: '800',
  },

  acceptedIcon: {
    width: 82,
    height: 82,
    borderRadius: 41,
    backgroundColor: '#E9F7EF',
    alignItems: 'center',
    justifyContent: 'center',
    alignSelf: 'center',
    marginBottom: 22,
  },

  acceptedIconText: {
    fontSize: 45,
    fontWeight: '900',
    color: '#18794E',
  },

  declinedIcon: {
    width: 70,
    height: 70,
    borderRadius: 35,
    backgroundColor: '#F3EFED',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 20,
  },

  declinedIconText: {
    fontSize: 40,
    fontWeight: '400',
    color: '#756C70',
  },

  successTitle: {
    fontSize: 29,
    fontWeight: '900',
    color: '#30292C',
    textAlign: 'center',
  },

  successSubtitle: {
    marginTop: 8,
    fontSize: 14,
    lineHeight: 21,
    color: '#777174',
    textAlign: 'center',
  },

  successCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 20,
    padding: 20,
    marginTop: 28,
    borderWidth: 1,
    borderColor: '#EEE7E3',
  },

  successCardLabel: {
    fontSize: 10,
    fontWeight: '800',
    letterSpacing: 1,
    color: '#9A9295',
  },

  successCardValue: {
    marginTop: 5,
    fontSize: 19,
    fontWeight: '800',
    color: '#30292C',
  },

  divider: {
    height: 1,
    backgroundColor: '#EEE7E3',
    marginVertical: 17,
  },

  successRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },

  successSmallLabel: {
    fontSize: 9,
    fontWeight: '800',
    color: '#9A9295',
    letterSpacing: 0.5,
  },

  successSmallValue: {
    marginTop: 4,
    fontSize: 16,
    fontWeight: '900',
    color: '#8F1239',
  },

  nextCard: {
    backgroundColor: '#FCE7EC',
    borderRadius: 18,
    padding: 18,
    marginTop: 14,
  },

  nextTitle: {
    fontSize: 15,
    fontWeight: '800',
    color: '#8F1239',
  },

  nextText: {
    marginTop: 5,
    fontSize: 13,
    lineHeight: 20,
    color: '#6F3949',
  },
});