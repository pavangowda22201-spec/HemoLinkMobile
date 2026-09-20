import AsyncStorage from '@react-native-async-storage/async-storage';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useEffect, useState } from 'react';
import {
    ActivityIndicator,
    Alert,
    SafeAreaView,
    ScrollView,
    StatusBar,
    StyleSheet,
    Text,
    TouchableOpacity,
    View,
} from 'react-native';
import { apiGet, apiPost } from '../services/api';

type RequestData = {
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
  cooldown_until: string | null;
};

type Acceptance = {
  id: string;
  request_id?: string;
  donor_id?: string;
  status: string;
};

const STEPS = ['Accepted', 'On the way', 'Arrived', 'Completed'];

export default function ActiveRequestScreen() {
  const router = useRouter();
  const params = useLocalSearchParams<{ requestId?: string }>();

  const [request, setRequest] = useState<RequestData | null>(null);
  const [donor, setDonor] = useState<Donor | null>(null);
  const [acceptance, setAcceptance] = useState<Acceptance | null>(null);

  const [currentStep, setCurrentStep] = useState(0);
  const [loading, setLoading] = useState(true);
  const [processing, setProcessing] = useState(false);
  const [completed, setCompleted] = useState(false);

  useEffect(() => {
    loadActiveRequest();
  }, []);

  async function loadActiveRequest() {
    try {
      setLoading(true);

      const savedDonor = await AsyncStorage.getItem('redsync_donor');

      if (!savedDonor) {
        Alert.alert('Session expired', 'Please log in again.');
        router.replace('/login');
        return;
      }

      const donorData: Donor = JSON.parse(savedDonor);
      setDonor(donorData);

      if (!params.requestId) {
        Alert.alert('Request unavailable', 'No emergency request was supplied.');
        router.replace('/home');
        return;
      }

      const requestData = await apiGet<RequestData>(
        `/requests/${params.requestId}`,
      );

      setRequest(requestData);

      /*
       * Find this donor's acceptance for the request.
       * The backend returns the acceptance records for this request.
       */
      const acceptanceResponse = await apiGet<Acceptance[]>(
        `/requests/${params.requestId}/acceptances`,
      );

      const acceptanceList = Array.isArray(acceptanceResponse)
        ? acceptanceResponse
        : [];

      const myAcceptance = acceptanceList.find(
        (item) =>
          item.donor_id === donorData.id ||
          item.status === 'pending' ||
          item.status === 'fulfilled',
      );

      if (myAcceptance) {
        setAcceptance(myAcceptance);

        if (myAcceptance.status === 'fulfilled') {
          setCompleted(true);
          setCurrentStep(3);
        }
      }
    } catch (error) {
      console.error('Active request load error:', error);

      Alert.alert(
        'Connection problem',
        'Could not load the active donation from the backend.',
      );
    } finally {
      setLoading(false);
    }
  }

  async function completeDonation() {
    if (!acceptance?.id) {
      Alert.alert(
        'Acceptance not found',
        'The active donation could not be linked to the backend acceptance.',
      );
      return;
    }

    try {
      setProcessing(true);

      await apiPost(`/acceptances/${acceptance.id}/fulfill`, {});

      setCompleted(true);
      setCurrentStep(3);

      // Keep the local donor state synchronized with the backend result.
      if (donor) {
        const updatedDonor = {
          ...donor,
          is_available: true,
          total_donations: donor.total_donations + 1,
        };

        await AsyncStorage.setItem(
          'redsync_donor',
          JSON.stringify(updatedDonor),
        );

        setDonor(updatedDonor);
      }

      Alert.alert(
        'Donation completed ❤️',
        'The donation has been successfully recorded.',
        [
          {
            text: 'View History',
            onPress: () => router.replace('/history'),
          },
        ],
      );
    } catch (error) {
      console.error('Fulfillment error:', error);

      Alert.alert(
        'Could not complete donation',
        'The backend did not confirm the donation. Please try again.',
      );
    } finally {
      setProcessing(false);
    }
  }

  function advanceStep() {
    if (currentStep < 2) {
      setCurrentStep((previous) => previous + 1);
    } else if (currentStep === 2) {
      completeDonation();
    }
  }

  if (loading) {
    return (
      <SafeAreaView style={styles.loadingContainer}>
        <StatusBar barStyle="dark-content" backgroundColor="#F8F5F0" />

        <View style={styles.loaderCircle}>
          <ActivityIndicator size="large" color="#9B1C31" />
        </View>

        <Text style={styles.loadingTitle}>Loading donation</Text>
        <Text style={styles.loadingText}>
          Connecting to the RedSync response network...
        </Text>
      </SafeAreaView>
    );
  }

  if (!request) {
    return (
      <SafeAreaView style={styles.loadingContainer}>
        <StatusBar barStyle="dark-content" backgroundColor="#F8F5F0" />

        <Text style={styles.loadingTitle}>No active request</Text>

        <TouchableOpacity
          style={styles.primaryButton}
          onPress={() => router.replace('/home')}
        >
          <Text style={styles.primaryButtonText}>BACK TO HOME</Text>
        </TouchableOpacity>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="dark-content" backgroundColor="#F8F5F0" />

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.content}
      >
        {/* Header */}
        <View style={styles.header}>
          <View>
            <Text style={styles.eyebrow}>ACTIVE DONATION</Text>
            <Text style={styles.title}>You're making a difference.</Text>
          </View>

          <View style={styles.liveBadge}>
            <View style={styles.liveDot} />
            <Text style={styles.liveText}>LIVE</Text>
          </View>
        </View>

        {/* Hospital Card */}
        <View style={styles.hospitalCard}>
          <View style={styles.hospitalIcon}>
            <Text style={styles.hospitalIconText}>+</Text>
          </View>

          <View style={styles.hospitalInfo}>
            <Text style={styles.hospitalLabel}>DONATION DESTINATION</Text>
            <Text style={styles.hospitalName}>
              {request.hospital_name}
            </Text>

            <Text style={styles.locationText}>
              Bengaluru • {request.current_radius_km} km response radius
            </Text>
          </View>
        </View>

        {/* Blood request */}
        <View style={styles.requestCard}>
          <View>
            <Text style={styles.cardLabel}>BLOOD REQUIRED</Text>
            <Text style={styles.bloodGroup}>
              {request.blood_group_needed}
            </Text>
          </View>

          <View style={styles.unitsBox}>
            <Text style={styles.unitsNumber}>{request.units_needed}</Text>
            <Text style={styles.unitsLabel}>UNITS</Text>
          </View>
        </View>

        {/* Status */}
        <View style={styles.statusSection}>
          <Text style={styles.sectionTitle}>Donation status</Text>

          <View style={styles.stepper}>
            {STEPS.map((step, index) => {
              const isDone = index < currentStep;
              const isCurrent = index === currentStep;

              return (
                <View key={step} style={styles.stepRow}>
                  <View
                    style={[
                      styles.stepCircle,
                      (isDone || isCurrent) && styles.stepCircleActive,
                    ]}
                  >
                    <Text
                      style={[
                        styles.stepNumber,
                        (isDone || isCurrent) && styles.stepNumberActive,
                      ]}
                    >
                      {isDone ? '✓' : index + 1}
                    </Text>
                  </View>

                  <View style={styles.stepTextContainer}>
                    <Text
                      style={[
                        styles.stepTitle,
                        isCurrent && styles.stepTitleCurrent,
                      ]}
                    >
                      {step}
                    </Text>

                    {isCurrent && !completed && (
                      <Text style={styles.stepDescription}>
                        {index === 0 &&
                          'Your acceptance has been recorded.'}
                        {index === 1 &&
                          'You are on your way to the hospital.'}
                        {index === 2 &&
                          'Confirm when the donation is completed.'}
                      </Text>
                    )}

                    {index < STEPS.length - 1 && (
                      <View
                        style={[
                          styles.connector,
                          isDone && styles.connectorActive,
                        ]}
                      />
                    )}
                  </View>
                </View>
              );
            })}
          </View>
        </View>

        {/* Backend status */}
        <View style={styles.backendCard}>
          <View style={styles.backendHeader}>
            <View style={styles.backendIndicator} />
            <Text style={styles.backendTitle}>REDsync NETWORK</Text>
          </View>

          <Text style={styles.backendText}>
            Your emergency response is synchronized with the hospital
            request system.
          </Text>

          <View style={styles.backendRow}>
            <Text style={styles.backendLabel}>REQUEST</Text>
            <Text style={styles.backendValue}>
              {request.status.toUpperCase()}
            </Text>
          </View>

          <View style={styles.backendRow}>
            <Text style={styles.backendLabel}>DONOR</Text>
            <Text style={styles.backendValue}>
              {donor?.is_verified ? 'VERIFIED' : 'REGISTERED'}
            </Text>
          </View>
        </View>

        {/* Main action */}
        {!completed ? (
          <TouchableOpacity
            style={[
              styles.primaryButton,
              processing && styles.buttonDisabled,
            ]}
            activeOpacity={0.85}
            disabled={processing}
            onPress={advanceStep}
          >
            {processing ? (
              <ActivityIndicator color="#FFFFFF" />
            ) : (
              <Text style={styles.primaryButtonText}>
                {currentStep === 0 && 'START JOURNEY'}
                {currentStep === 1 && 'MARK ARRIVED'}
                {currentStep === 2 && 'CONFIRM DONATION'}
              </Text>
            )}
          </TouchableOpacity>
        ) : (
          <TouchableOpacity
            style={styles.completedButton}
            activeOpacity={0.85}
            onPress={() => router.replace('/history')}
          >
            <Text style={styles.completedButtonText}>
              ✓ DONATION COMPLETED — VIEW HISTORY
            </Text>
          </TouchableOpacity>
        )}

        <Text style={styles.footerText}>
          Thank you for responding when someone needed you.
        </Text>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F8F5F0',
  },

  loadingContainer: {
    flex: 1,
    backgroundColor: '#F8F5F0',
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 32,
  },

  loaderCircle: {
    width: 72,
    height: 72,
    borderRadius: 36,
    backgroundColor: '#FFFFFF',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 20,
    elevation: 4,
  },

  loadingTitle: {
    fontSize: 22,
    fontWeight: '800',
    color: '#241F20',
    marginBottom: 8,
  },

  loadingText: {
    fontSize: 14,
    color: '#777071',
    textAlign: 'center',
    lineHeight: 21,
  },

  content: {
    paddingHorizontal: 20,
    paddingTop: 18,
    paddingBottom: 36,
  },

  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 24,
  },

  eyebrow: {
    fontSize: 11,
    fontWeight: '800',
    letterSpacing: 1.8,
    color: '#9B1C31',
    marginBottom: 7,
  },

  title: {
    maxWidth: 250,
    fontSize: 25,
    lineHeight: 31,
    fontWeight: '800',
    color: '#241F20',
  },

  liveBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FBE9EC',
    borderRadius: 20,
    paddingHorizontal: 11,
    paddingVertical: 8,
  },

  liveDot: {
    width: 7,
    height: 7,
    borderRadius: 4,
    backgroundColor: '#9B1C31',
    marginRight: 6,
  },

  liveText: {
    fontSize: 10,
    fontWeight: '900',
    color: '#9B1C31',
    letterSpacing: 1,
  },

  hospitalCard: {
    flexDirection: 'row',
    backgroundColor: '#FFFFFF',
    borderRadius: 22,
    padding: 18,
    marginBottom: 14,
    elevation: 2,
  },

  hospitalIcon: {
    width: 48,
    height: 48,
    borderRadius: 16,
    backgroundColor: '#9B1C31',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 14,
  },

  hospitalIconText: {
    color: '#FFFFFF',
    fontSize: 27,
    fontWeight: '300',
  },

  hospitalInfo: {
    flex: 1,
  },

  hospitalLabel: {
    fontSize: 9,
    fontWeight: '800',
    letterSpacing: 1.3,
    color: '#8A8081',
    marginBottom: 5,
  },

  hospitalName: {
    fontSize: 18,
    fontWeight: '800',
    color: '#241F20',
    marginBottom: 5,
  },

  locationText: {
    fontSize: 12,
    color: '#777071',
  },

  requestCard: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: '#9B1C31',
    borderRadius: 22,
    padding: 20,
    marginBottom: 25,
  },

  cardLabel: {
    fontSize: 9,
    fontWeight: '800',
    letterSpacing: 1.4,
    color: '#F4CDD3',
    marginBottom: 5,
  },

  bloodGroup: {
    fontSize: 38,
    fontWeight: '900',
    color: '#FFFFFF',
  },

  unitsBox: {
    alignItems: 'center',
    minWidth: 65,
  },

  unitsNumber: {
    fontSize: 30,
    fontWeight: '900',
    color: '#FFFFFF',
  },

  unitsLabel: {
    fontSize: 9,
    fontWeight: '800',
    letterSpacing: 1,
    color: '#F4CDD3',
  },

  statusSection: {
    marginBottom: 22,
  },

  sectionTitle: {
    fontSize: 18,
    fontWeight: '800',
    color: '#241F20',
    marginBottom: 15,
  },

  stepper: {
    backgroundColor: '#FFFFFF',
    borderRadius: 22,
    padding: 18,
    elevation: 1,
  },

  stepRow: {
    flexDirection: 'row',
    minHeight: 66,
  },

  stepCircle: {
    width: 34,
    height: 34,
    borderRadius: 17,
    borderWidth: 1.5,
    borderColor: '#D8D1D0',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#FFFFFF',
  },

  stepCircleActive: {
    backgroundColor: '#9B1C31',
    borderColor: '#9B1C31',
  },

  stepNumber: {
    fontSize: 12,
    fontWeight: '800',
    color: '#938A8B',
  },

  stepNumberActive: {
    color: '#FFFFFF',
  },

  stepTextContainer: {
    flex: 1,
    marginLeft: 13,
    position: 'relative',
    paddingBottom: 12,
  },

  stepTitle: {
    fontSize: 14,
    fontWeight: '700',
    color: '#777071',
    paddingTop: 7,
  },

  stepTitleCurrent: {
    color: '#241F20',
    fontWeight: '900',
  },

  stepDescription: {
    fontSize: 12,
    color: '#8A8081',
    marginTop: 4,
    lineHeight: 17,
    paddingRight: 5,
  },

  connector: {
    position: 'absolute',
    left: -30,
    top: 34,
    width: 1.5,
    height: 32,
    backgroundColor: '#E0D9D8',
  },

  connectorActive: {
    backgroundColor: '#9B1C31',
  },

  backendCard: {
    backgroundColor: '#F1EDE8',
    borderRadius: 20,
    padding: 17,
    marginBottom: 20,
  },

  backendHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },

  backendIndicator: {
    width: 7,
    height: 7,
    borderRadius: 4,
    backgroundColor: '#4E8A58',
    marginRight: 7,
  },

  backendTitle: {
    fontSize: 10,
    fontWeight: '900',
    letterSpacing: 1.2,
    color: '#4E8A58',
  },

  backendText: {
    fontSize: 12,
    lineHeight: 18,
    color: '#706868',
    marginBottom: 12,
  },

  backendRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingTop: 9,
    marginTop: 9,
    borderTopWidth: 1,
    borderTopColor: '#DDD6D1',
  },

  backendLabel: {
    fontSize: 9,
    fontWeight: '800',
    letterSpacing: 1,
    color: '#8A8081',
  },

  backendValue: {
    fontSize: 10,
    fontWeight: '900',
    color: '#3E3939',
  },

  primaryButton: {
    height: 56,
    borderRadius: 18,
    backgroundColor: '#9B1C31',
    alignItems: 'center',
    justifyContent: 'center',
    elevation: 3,
  },

  buttonDisabled: {
    opacity: 0.7,
  },

  primaryButtonText: {
    fontSize: 12,
    fontWeight: '900',
    letterSpacing: 1.1,
    color: '#FFFFFF',
  },

  completedButton: {
    minHeight: 56,
    borderRadius: 18,
    backgroundColor: '#4E8A58',
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 15,
  },

  completedButtonText: {
    fontSize: 11,
    fontWeight: '900',
    letterSpacing: 0.7,
    color: '#FFFFFF',
    textAlign: 'center',
  },

  footerText: {
    fontSize: 11,
    color: '#938A8B',
    textAlign: 'center',
    marginTop: 16,
    lineHeight: 17,
  },
});