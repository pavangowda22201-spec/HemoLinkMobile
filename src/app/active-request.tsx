import AsyncStorage from '@react-native-async-storage/async-storage';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useEffect, useState } from 'react';
import * as Location from 'expo-location';
import {
  ActivityIndicator,
  Alert,
 Linking,
  SafeAreaView,
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import MapView, { Marker, PROVIDER_GOOGLE } from 'react-native-maps';
import { apiGet, apiPatch, apiPost } from '../services/api';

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
  units_fulfilled?: number;
  status: string;
  accepted_at?: string;
  arrived_at?: string | null;
  eta_deadline?: string;
  resolved_at?: string | null;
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
  const [completed, setCompleted] = useState(false);

  useEffect(() => {
    loadActiveRequest();
  }, []);

  useEffect(() => {
    if (!acceptance?.id || completed || currentStep < 2) {
      return;
    }

    const interval = setInterval(() => {
      checkHospitalConfirmation();
    }, 5000);

    return () => {
      clearInterval(interval);
    };
  }, [acceptance?.id, completed, currentStep]);

  // Share foreground GPS while the donor is on the way.
  useEffect(() => {
    if (!acceptance?.id || completed || currentStep !== 1) {
      return;
    }

    let cancelled = false;
    let locationSubscription: Location.LocationSubscription | undefined;

    async function sendLocation() {
      try {
        const position = await Location.getCurrentPositionAsync({
          accuracy: Location.Accuracy.Balanced,
        });

        if (cancelled) return;

        await apiPatch('/donors/me/location', {
          latitude: position.coords.latitude,
          longitude: position.coords.longitude,
        });
      } catch (error) {
        console.warn('Could not update donor location:', error);
      }
    }

    async function startLocationSharing() {
      // Permission is requested by startJourney while HemoLink is visible.
      // Never launch Android's permission dialog from the Maps/background transition.
      const permission = await Location.getForegroundPermissionsAsync();

      if (cancelled) return;

      if (permission.status !== 'granted') {
        console.warn(
          'Live donor tracking skipped because foreground location permission is not granted.',
        );
        return;
      }

      await sendLocation();

      if (!cancelled) {
        locationSubscription = await Location.watchPositionAsync({
          accuracy: Location.Accuracy.High,
          timeInterval: 3000,
          distanceInterval: 5,
        }, async (position) => {
          if (cancelled) return;
          await apiPatch('/donors/me/location', {
            latitude: position.coords.latitude,
            longitude: position.coords.longitude,
          });
        });
      }
    }

    void startLocationSharing();

    return () => {
      cancelled = true;
      locationSubscription?.remove();
    };
  }, [acceptance?.id, completed, currentStep]);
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

      try {
        const freshDonor = await apiGet<Donor>('/donors/me');
        if (freshDonor) {
          setDonor(freshDonor);
          await AsyncStorage.setItem(
            'redsync_donor',
            JSON.stringify(freshDonor),
          );
          await AsyncStorage.setItem(
            'redsync_availability',
            String(freshDonor.is_available),
          );
        }
      } catch (error) {
        console.warn('Unable to refresh donor profile on screen load:', error);
      }

      const activeResponse = await apiGet<{
        request: RequestData;
        acceptance: Acceptance;
      }>('/requests/donor/active');

      setRequest(activeResponse.request);
      console.log('ACTIVE ACCEPTANCE:', activeResponse.acceptance.id, 'REQUEST:', activeResponse.request.id);
      setAcceptance(activeResponse.acceptance);

      if (activeResponse.acceptance.status === 'fulfilled') {
        setCompleted(true);
        setCurrentStep(3);
      } else if (activeResponse.acceptance.arrived_at) {
        setCurrentStep(2);
      } else {
        setCurrentStep(0);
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

  async function checkHospitalConfirmation() {
    if (!acceptance?.id || completed) {
      return;
    }

    try {
      const activeResponse = await apiGet<{
        request: RequestData;
        acceptance: Acceptance;
      }>('/requests/donor/active');

      const updatedAcceptance = activeResponse.acceptance;

      if (!updatedAcceptance) {
        return;
      }

      setAcceptance(updatedAcceptance);
      setRequest(activeResponse.request);

      if (
        updatedAcceptance.status === 'fulfilled' &&
        !completed
      ) {
        setCompleted(true);
        setCurrentStep(3);

        try {
          const freshDonor = await apiGet<Donor>('/donors/me');
          if (freshDonor) {
            setDonor(freshDonor);
            await AsyncStorage.setItem(
              'redsync_donor',
              JSON.stringify(freshDonor),
            );
            await AsyncStorage.setItem(
              'redsync_availability',
              String(freshDonor.is_available),
            );
          }
        } catch (error) {
          console.warn('Unable to refresh donor after confirmation:', error);
        }

        Alert.alert(
          'Donation completed',
          'The hospital has confirmed your donation.',
          [
            {
              text: 'View History',
              onPress: () => router.replace('/history'),
            },
          ],
        );
      }
    } catch (error) {
      console.error(
        'Hospital confirmation check failed:',
        error,
      );
    }
  }
async function startJourney() {
  if (!request) {
    Alert.alert('Request unavailable', 'Hospital request details are not available.');
    return;
  }

  const rawLatitude: unknown = request.latitude;
  const rawLongitude: unknown = request.longitude;
  const latitude = Number(rawLatitude);
  const longitude = Number(rawLongitude);

  const hasCoordinates =
    rawLatitude !== null &&
    rawLatitude !== undefined &&
    rawLatitude !== '' &&
    rawLongitude !== null &&
    rawLongitude !== undefined &&
    rawLongitude !== '' &&
    Number.isFinite(latitude) &&
    Number.isFinite(longitude) &&
    latitude >= -90 &&
    latitude <= 90 &&
    longitude >= -180 &&
    longitude <= 180;

  const hospitalName = request.hospital_name?.trim();
  if (!hasCoordinates && !hospitalName) {
    Alert.alert('Location unavailable', 'The hospital location is missing. Please contact the hospital.');
    return;
  }

  const destination = hasCoordinates
    ? `${latitude},${longitude}`
    : hospitalName!;

  const webUrl =
    'https://www.google.com/maps/dir/?api=1&destination=' +
    encodeURIComponent(destination) +
    '&travelmode=driving&dir_action=navigate';

  const openDirections = async () => {
    try {
      await Linking.openURL(webUrl);
      setCurrentStep(1);
    } catch (error) {
      Alert.alert(
        'Navigation unavailable',
        error instanceof Error
          ? error.message
          : 'Could not open Google Maps or browser directions. Please try again.',
      );
    }
  };

  try {
    let permission = await Location.getForegroundPermissionsAsync();

    if (permission.status !== 'granted' && permission.canAskAgain) {
      // Request while HemoLink is visible, before opening Google Maps.
      permission = await Location.requestForegroundPermissionsAsync();
    }

    if (permission.status === 'granted') {
      await openDirections();
      return;
    }

    Alert.alert(
      'Live tracking unavailable',
      'Location permission is not enabled. You can still open navigation, but the hospital will not receive your live location.',
      [
        { text: 'Cancel', style: 'cancel' },
        { text: 'Continue to Maps', onPress: () => { void openDirections(); } },
      ],
    );
  } catch (permissionError) {
    console.warn(
      'Could not check foreground location permission before navigation:',
      permissionError,
    );

    Alert.alert(
      'Location permission unavailable',
      'HemoLink could not check location permission. You can still open navigation, but live location sharing may not work.',
      [
        { text: 'Cancel', style: 'cancel' },
        { text: 'Continue to Maps', onPress: () => { void openDirections(); } },
      ],
    );
  }
}

async function advanceStep() {
  if (currentStep !== 1 || !acceptance?.id) {
    return;
  }

  try {
    await apiPost<Acceptance>(
      `/acceptances/${acceptance.id}/arrive`,
      {},
    );
    setCurrentStep(2);
  } catch (error) {
    Alert.alert(
      'Could not mark arrival',
      error instanceof Error
        ? error.message
        : 'Please try again when you reach the hospital.',
    );
  }
}

  if (loading) {
    return (
      <SafeAreaView style={styles.loadingContainer}>
        <StatusBar
          barStyle="dark-content"
          backgroundColor="#F8F5F0"
        />

        <View style={styles.loaderCircle}>
          <ActivityIndicator
            size="large"
            color="#9B1C31"
          />
        </View>

        <Text style={styles.loadingTitle}>
          Loading donation
        </Text>

        <Text style={styles.loadingText}>
          Connecting to the HemoLink response network...
        </Text>
      </SafeAreaView>
    );
  }

  if (!request) {
    return (
      <SafeAreaView style={styles.loadingContainer}>
        <StatusBar
          barStyle="dark-content"
          backgroundColor="#F8F5F0"
        />

        <Text style={styles.loadingTitle}>
          No active request
        </Text>

        <TouchableOpacity
          style={styles.primaryButton}
          onPress={() => router.replace('/home')}
        >
          <Text style={styles.primaryButtonText}>
            BACK TO HOME
          </Text>
        </TouchableOpacity>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar
        barStyle="dark-content"
        backgroundColor="#F8F5F0"
      />

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.content}
      >
        {/* Header */}
        <View style={styles.header}>
          <View>
            <Text style={styles.eyebrow}>
              ACTIVE DONATION
            </Text>

            <Text style={styles.title}>
              You're making a difference.
            </Text>
          </View>

          <View style={styles.liveBadge}>
            <View style={styles.liveDot} />

            <Text style={styles.liveText}>
              LIVE
            </Text>
          </View>
        </View>

        {/* Hospital Card */}
        <View style={styles.hospitalCard}>
          <View style={styles.hospitalIcon}>
            <Text style={styles.hospitalIconText}>
              +
            </Text>
          </View>

          <View style={styles.hospitalInfo}>
            <Text style={styles.hospitalLabel}>
              DONATION DESTINATION
            </Text>

            <Text style={styles.hospitalName}>
              {request.hospital_name}
            </Text>

            <Text style={styles.locationText}>
              Bengaluru - {request.current_radius_km} km response radius
            </Text>
          </View>
        </View>

        {/* Live Hospital Map */}
        <View style={styles.mapCard}>
          <View style={styles.mapHeader}>
            <View>
              <Text style={styles.mapEyebrow}>
                LIVE LOCATION
              </Text>

              <Text style={styles.mapTitle}>
                Hospital destination
              </Text>
            </View>

            <View style={styles.mapStatus}>
              <View style={styles.mapStatusDot} />

              <Text style={styles.mapStatusText}>
                ACTIVE
              </Text>
            </View>
          </View>

          <MapView
            provider={PROVIDER_GOOGLE}
            style={styles.map}
            initialRegion={{
              latitude: request.latitude,
              longitude: request.longitude,
              latitudeDelta: 0.025,
              longitudeDelta: 0.025,
            }}
            showsUserLocation={false}
            showsMyLocationButton={false}
            toolbarEnabled={false}
          >
            <Marker coordinate={{ latitude: request.latitude, longitude: request.longitude }} title={request.hospital_name} description="Emergency blood donation destination"><View style={styles.hospitalMapMarker}><View style={styles.hospitalMapMarkerInner}><Text style={styles.hospitalMapMarkerText}>+</Text></View></View></Marker>
          </MapView>

          <View style={styles.mapFooter}>
            <View style={styles.mapFooterIcon}>
              <Text style={styles.mapFooterIconText}>
                +
              </Text>
            </View>

            <View style={styles.mapFooterInfo}>
              <Text style={styles.mapFooterHospital}>
                {request.hospital_name}
              </Text>

              <Text style={styles.mapFooterDistance}>
                {request.current_radius_km} km response radius
              </Text>
            </View>
          </View>
        </View>

        {/* Blood Request */}
        <View style={styles.requestCard}>
          <View>
            <Text style={styles.cardLabel}>
              BLOOD REQUIRED
            </Text>

            <Text style={styles.bloodGroup}>
              {request.blood_group_needed}
            </Text>
          </View>

          <View style={styles.unitsBox}>
            <Text style={styles.unitsNumber}>
              {request.units_needed}
            </Text>

            <Text style={styles.unitsLabel}>
              UNITS
            </Text>
          </View>
        </View>

        {/* Status */}
        <View style={styles.statusSection}>
          <Text style={styles.sectionTitle}>
            Donation status
          </Text>

          <View style={styles.stepper}>
            {STEPS.map((step, index) => {
              const isDone = index < currentStep;
              const isCurrent = index === currentStep;

              return (
                <View
                  key={step}
                  style={styles.stepRow}
                >
                  <View
                    style={[
                      styles.stepCircle,
                      (isDone || isCurrent) &&
                        styles.stepCircleActive,
                    ]}
                  >
                    <Text
                      style={[
                        styles.stepNumber,
                        (isDone || isCurrent) &&
                          styles.stepNumberActive,
                      ]}
                    >
                      {isDone ? 'OK' : index + 1}
                    </Text>
                  </View>

                  <View style={styles.stepTextContainer}>
                    <Text
                      style={[
                        styles.stepTitle,
                        isCurrent &&
                          styles.stepTitleCurrent,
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
                          'You have arrived. Waiting for the hospital to confirm the donation.'}
                      </Text>
                    )}

                    {index < STEPS.length - 1 && (
                      <View
                        style={[
                          styles.connector,
                          isDone &&
                            styles.connectorActive,
                        ]}
                      />
                    )}
                  </View>
                </View>
              );
            })}
          </View>
        </View>

        {/* Backend Status */}
        <View style={styles.backendCard}>
          <View style={styles.backendHeader}>
            <View style={styles.backendIndicator} />

            <Text style={styles.backendTitle}>
              HEMOLINK NETWORK
            </Text>
          </View>

          <Text style={styles.backendText}>
            Your emergency response is synchronized with
            the hospital request system.
          </Text>

          <View style={styles.backendRow}>
            <Text style={styles.backendLabel}>
              REQUEST
            </Text>

            <Text style={styles.backendValue}>
              {request.status.toUpperCase()}
            </Text>
          </View>

          <View style={styles.backendRow}>
            <Text style={styles.backendLabel}>
              DONOR
            </Text>

            <Text style={styles.backendValue}>
              {donor?.is_verified
                ? 'VERIFIED'
                : 'REGISTERED'}
            </Text>
          </View>

          {acceptance && (
            <View style={styles.backendRow}>
              <Text style={styles.backendLabel}>
                ACCEPTANCE
              </Text>

              <Text style={styles.backendValue}>
                {acceptance.status.toUpperCase()}
              </Text>
            </View>
          )}
        </View>

        {/* Main Action */}
        {!completed ? (
          <TouchableOpacity
            style={[
              styles.primaryButton,
              currentStep === 2 &&
                styles.waitingButton,
            ]}
            activeOpacity={
              currentStep === 2 ? 1 : 0.85
            }
            disabled={currentStep === 2}
           onPress={currentStep === 0 ? startJourney : advanceStep}
          >
            <Text style={styles.primaryButtonText}>
              {currentStep === 0 &&
                'START JOURNEY'}

              {currentStep === 1 &&
                'MARK ARRIVED'}

              {currentStep === 2 &&
                'WAITING FOR HOSPITAL'}
            </Text>
          </TouchableOpacity>
        ) : (
          <TouchableOpacity
            style={styles.completedButton}
            activeOpacity={0.85}
            onPress={() =>
              router.replace('/history')
            }
          >
            <Text style={styles.completedButtonText}>
              DONATION COMPLETED - VIEW HISTORY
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

  mapCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 22,
    marginBottom: 25,
    overflow: 'hidden',
    elevation: 2,
  },

  mapHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 17,
    paddingTop: 17,
    paddingBottom: 14,
  },

  mapEyebrow: {
    fontSize: 9,
    fontWeight: '800',
    letterSpacing: 1.3,
    color: '#9B1C31',
    marginBottom: 4,
  },

  mapTitle: {
    fontSize: 17,
    fontWeight: '800',
    color: '#241F20',
  },

  mapStatus: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#EEF6F0',
    borderRadius: 14,
    paddingHorizontal: 9,
    paddingVertical: 6,
  },

  mapStatusDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: '#4E8A58',
    marginRight: 5,
  },

  mapStatusText: {
    fontSize: 8,
    fontWeight: '900',
    letterSpacing: 0.8,
    color: '#4E8A58',
  },

  map: {
    width: '100%',
    height: 210,
  },

  mapFooter: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 15,
    paddingVertical: 13,
  },

  mapFooterIcon: {
    width: 34,
    height: 34,
    borderRadius: 11,
    backgroundColor: '#9B1C31',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 10,
  },

  mapFooterIconText: {
    color: '#FFFFFF',
    fontSize: 19,
    fontWeight: '400',
  },

  mapFooterInfo: {
    flex: 1,
  },

  mapFooterHospital: {
    fontSize: 13,
    fontWeight: '800',
    color: '#241F20',
    marginBottom: 2,
  },

  mapFooterDistance: {
    fontSize: 11,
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

  waitingButton: {
    backgroundColor: '#777071',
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
  hospitalMapMarker: {
    alignItems: 'center',
    justifyContent: 'center',
    width: 52,
    height: 52,
  },

  hospitalMapMarkerInner: {
    width: 42,
    height: 42,
    borderRadius: 21,
    backgroundColor: '#9B1C31',
    borderWidth: 3,
    borderColor: '#FFFFFF',
    alignItems: 'center',
    justifyContent: 'center',
    elevation: 7,
    shadowColor: '#000000',
    shadowOpacity: 0.25,
    shadowRadius: 6,
    shadowOffset: { width: 0, height: 3 },
  },

  hospitalMapMarkerText: {
    color: '#FFFFFF',
    fontSize: 25,
    fontWeight: '300',
  },
});




