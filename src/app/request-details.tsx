import AsyncStorage from '@react-native-async-storage/async-storage';
import { router, useLocalSearchParams } from 'expo-router';
import { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  RefreshControl,
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';

import { apiGet, apiPost } from '../services/api';

type EmergencyRequest = {
  id: string;
  hospital_name: string;
  blood_group_needed: string;
  units_needed: number;
  fulfilled_units?: number;
  urgency: string;
  status: string;
  latitude: number;
  longitude: number;
  current_radius_km: number;
  eta_window_minutes: number;
  notes?: string;
  created_at: string;
  fulfilled_at?: string | null;
};

type Donor = {
  id: string;
  name?: string;
  blood_group?: string;
  phone?: string;
  email?: string;
};

type Acceptance = {
  id: string;
  request_id?: string;
  donor_id?: string;
  units_fulfilled?: number;
  status: string;
  accepted_at?: string;
  eta_deadline?: string;
  resolved_at?: string | null;
};

export default function RequestDetailsScreen() {
  const params = useLocalSearchParams<{ requestId?: string }>();

  const requestId = Array.isArray(params.requestId)
    ? params.requestId[0]
    : params.requestId;

  const [request, setRequest] = useState<EmergencyRequest | null>(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [accepting, setAccepting] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    loadRequest();
  }, [requestId]);

  async function loadRequest() {
    if (!requestId) {
      setError('Request unavailable.');
      setLoading(false);
      return;
    }

    try {
      setError('');

      const data = await apiGet<EmergencyRequest>(
        `/requests/${requestId}`,
      );

      setRequest(data);
    } catch (err) {
      console.error('Failed to load emergency request:', err);
      setError('Unable to load this emergency request.');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }

  async function handleRefresh() {
    setRefreshing(true);
    await loadRequest();
  }

  async function handleAcceptRequest() {
    if (!request?.id || accepting) {
      return;
    }

    try {
      setAccepting(true);

      const donorJson = await AsyncStorage.getItem('redsync_donor');

      if (!donorJson) {
        Alert.alert(
          'Session expired',
          'Please log in again before accepting an emergency request.',
          [
            {
              text: 'OK',
              onPress: () => router.replace('/login'),
            },
          ],
        );
        return;
      }

      const donor: Donor = JSON.parse(donorJson);

      if (!donor?.id) {
        Alert.alert(
          'Profile unavailable',
          'Your donor profile could not be found. Please log in again.',
          [
            {
              text: 'OK',
              onPress: () => router.replace('/login'),
            },
          ],
        );
        return;
      }

      const acceptance = await apiPost<Acceptance>(
        `/acceptances/${request.id}/accept/${donor.id}`,
        {},
      );

      if (!acceptance?.id) {
        throw new Error('Acceptance was not created.');
      }

      Alert.alert(
        'Request accepted',
        'Your acceptance has been recorded. You can now continue to the live donation status.',
        [
          {
            text: 'CONTINUE',
            onPress: () =>
              router.replace({
                pathname: '/active-request',
                params: {
                  requestId: String(request.id),
                },
              }),
          },
        ],
      );
    } catch (err: any) {
      console.error('Accept request failed:', err);

      const message =
        err?.message ||
        'Unable to accept this emergency request. Please try again.';

      Alert.alert('Request not accepted', message);
    } finally {
      setAccepting(false);
    }
  }

  function formatUrgency(value: string) {
    if (!value) {
      return 'URGENT';
    }

    return value.toUpperCase();
  }

  function formatDistance(value: number) {
    if (!Number.isFinite(Number(value))) {
      return 'Nearby';
    }

    return `${Number(value).toFixed(1)} km radius`;
  }

  if (loading) {
    return (
      <SafeAreaView style={styles.safeArea}>
        <View style={styles.loadingContainer}>
          <View style={styles.loadingCircle}>
            <ActivityIndicator size="small" />
          </View>

          <Text style={styles.loadingTitle}>
            Loading emergency request
          </Text>

          <Text style={styles.loadingText}>
            Checking the HemoLink response network...
          </Text>
        </View>
      </SafeAreaView>
    );
  }

  if (error || !request) {
    return (
      <SafeAreaView style={styles.safeArea}>
        <View style={styles.errorContainer}>
          <View style={styles.errorIcon}>
            <Text style={styles.errorIconText}>!</Text>
          </View>

          <Text style={styles.errorTitle}>
            Emergency request unavailable
          </Text>

          <Text style={styles.errorText}>
            {error || 'This request could not be loaded.'}
          </Text>

          <TouchableOpacity
            style={styles.retryButton}
            onPress={loadRequest}
            activeOpacity={0.85}
          >
            <Text style={styles.retryButtonText}>TRY AGAIN</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.backButton}
            onPress={() => router.back()}
            activeOpacity={0.85}
          >
            <Text style={styles.backButtonText}>GO BACK</Text>
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    );
  }

  const remainingUnits = Math.max(
    Number(request.units_needed || 0) -
      Number(request.fulfilled_units || 0),
    0,
  );

  const isActive =
    request.status === 'open' ||
    request.status === 'matching';

  return (
    <SafeAreaView style={styles.safeArea}>
      <ScrollView
        style={styles.scroll}
        contentContainerStyle={styles.content}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={handleRefresh}
          />
        }
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.header}>
          <TouchableOpacity
            style={styles.backCircle}
            onPress={() => router.back()}
            activeOpacity={0.8}
          >
            <Text style={styles.backArrow}>‹</Text>
          </TouchableOpacity>

          <View style={styles.headerText}>
            <View style={styles.eyebrowRow}>
              <View style={styles.liveDot} />

              <Text style={styles.eyebrow}>
                HEMOLINK RESPONSE NETWORK
              </Text>
            </View>

            <Text style={styles.title}>
              Emergency Request
            </Text>
          </View>
        </View>

        <View style={styles.statusBanner}>
          <View style={styles.statusDot} />

          <View style={styles.statusCopy}>
            <Text style={styles.statusTitle}>
              {isActive ? 'ACTIVE BLOOD REQUEST' : 'REQUEST CLOSED'}
            </Text>

            <Text style={styles.statusSubtitle}>
              {isActive
                ? 'A hospital currently needs donor support.'
                : 'This emergency request is no longer accepting donors.'}
            </Text>
          </View>
        </View>

        <View style={styles.heroCard}>
          <Text style={styles.heroEyebrow}>
            BLOOD REQUIRED
          </Text>

          <Text style={styles.bloodGroup}>
            {request.blood_group_needed}
          </Text>

          <View style={styles.heroDivider} />

          <View style={styles.heroStats}>
            <View style={styles.heroStat}>
              <Text style={styles.heroStatValue}>
                {remainingUnits}
              </Text>

              <Text style={styles.heroStatLabel}>
                UNITS NEEDED
              </Text>
            </View>

            <View style={styles.heroStatDivider} />

            <View style={styles.heroStat}>
              <Text style={styles.heroStatValue}>
                {request.eta_window_minutes}
              </Text>

              <Text style={styles.heroStatLabel}>
                MIN ETA
              </Text>
            </View>
          </View>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionLabel}>
            HOSPITAL
          </Text>

          <View style={styles.hospitalCard}>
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

              <Text style={styles.radiusText}>
                Response radius: {formatDistance(request.current_radius_km)}
              </Text>
            </View>
          </View>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionLabel}>
            REQUEST DETAILS
          </Text>

          <View style={styles.detailsCard}>
            <View style={styles.detailRow}>
              <View>
                <Text style={styles.detailLabel}>
                  URGENCY
                </Text>

                <Text style={styles.detailValue}>
                  {formatUrgency(request.urgency)}
                </Text>
              </View>

              <View style={styles.urgencyBadge}>
                <View style={styles.urgencyDot} />

                <Text style={styles.urgencyText}>
                  {formatUrgency(request.urgency)}
                </Text>
              </View>
            </View>

            <View style={styles.detailDivider} />

            <View style={styles.detailRow}>
              <View>
                <Text style={styles.detailLabel}>
                  RESPONSE WINDOW
                </Text>

                <Text style={styles.detailValue}>
                  {request.eta_window_minutes} minutes
                </Text>
              </View>
            </View>

            {request.notes ? (
              <>
                <View style={styles.detailDivider} />

                <View>
                  <Text style={styles.detailLabel}>
                    HOSPITAL NOTE
                  </Text>

                  <Text style={styles.notes}>
                    {request.notes}
                  </Text>
                </View>
              </>
            ) : null}
          </View>
        </View>

        <View style={styles.locationCard}>
          <View style={styles.locationIcon}>
            <Text style={styles.locationIconText}>⌖</Text>
          </View>

          <View style={styles.locationInfo}>
            <Text style={styles.locationTitle}>
              LIVE LOCATION AVAILABLE
            </Text>

            <Text style={styles.locationText}>
              Hospital coordinates are available for the live response map after acceptance.
            </Text>
          </View>
        </View>

        {isActive ? (
          <TouchableOpacity
            style={[
              styles.acceptButton,
              accepting && styles.acceptButtonDisabled,
            ]}
            onPress={handleAcceptRequest}
            disabled={accepting}
            activeOpacity={0.85}
          >
            {accepting ? (
              <>
                <ActivityIndicator
                  size="small"
                  color="#FFFFFF"
                />

                <Text style={styles.acceptButtonText}>
                  ACCEPTING...
                </Text>
              </>
            ) : (
              <>
                <Text style={styles.acceptButtonText}>
                  ACCEPT REQUEST
                </Text>

                <Text style={styles.acceptArrow}>
                  →
                </Text>
              </>
            )}
          </TouchableOpacity>
        ) : (
          <View style={styles.closedButton}>
            <Text style={styles.closedButtonText}>
              REQUEST NO LONGER AVAILABLE
            </Text>
          </View>
        )}

        <Text style={styles.footerText}>
          By accepting, you confirm that you are available to respond to this emergency request.
        </Text>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: '#F7F5F0',
  },

  scroll: {
    flex: 1,
  },

  content: {
    paddingHorizontal: 20,
    paddingTop: 18,
    paddingBottom: 36,
  },

  header: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 22,
  },

  backCircle: {
    width: 42,
    height: 42,
    borderRadius: 21,
    backgroundColor: '#FFFFFF',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 13,
    borderWidth: 1,
    borderColor: '#ECE9E2',
  },

  backArrow: {
    fontSize: 31,
    lineHeight: 34,
    color: '#171717',
    marginTop: -2,
  },

  headerText: {
    flex: 1,
  },

  eyebrowRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 5,
  },

  liveDot: {
    width: 7,
    height: 7,
    borderRadius: 4,
    backgroundColor: '#C9282D',
    marginRight: 7,
  },

  eyebrow: {
    fontSize: 10,
    fontWeight: '800',
    letterSpacing: 1.4,
    color: '#C9282D',
  },

  title: {
    fontSize: 27,
    lineHeight: 32,
    fontWeight: '800',
    color: '#171717',
  },

  statusBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFF1F1',
    borderWidth: 1,
    borderColor: '#F6D4D4',
    borderRadius: 18,
    padding: 15,
    marginBottom: 16,
  },

  statusDot: {
    width: 11,
    height: 11,
    borderRadius: 6,
    backgroundColor: '#C9282D',
    marginRight: 12,
  },

  statusCopy: {
    flex: 1,
  },

  statusTitle: {
    fontSize: 11,
    fontWeight: '900',
    letterSpacing: 0.8,
    color: '#A61F24',
  },

  statusSubtitle: {
    fontSize: 12,
    lineHeight: 17,
    color: '#6F5A5A',
    marginTop: 3,
  },

  heroCard: {
    backgroundColor: '#C9282D',
    borderRadius: 25,
    padding: 24,
    marginBottom: 24,
    shadowOpacity: 0.12,
    shadowRadius: 14,
    shadowOffset: {
      width: 0,
      height: 7,
    },
    elevation: 5,
  },

  heroEyebrow: {
    color: '#FFE8E8',
    fontSize: 10,
    fontWeight: '900',
    letterSpacing: 1.5,
  },

  bloodGroup: {
    color: '#FFFFFF',
    fontSize: 52,
    lineHeight: 58,
    fontWeight: '900',
    marginTop: 4,
  },

  heroDivider: {
    height: 1,
    backgroundColor: '#E36B6F',
    marginVertical: 18,
  },

  heroStats: {
    flexDirection: 'row',
    alignItems: 'center',
  },

  heroStat: {
    flex: 1,
  },

  heroStatValue: {
    color: '#FFFFFF',
    fontSize: 25,
    fontWeight: '800',
  },

  heroStatLabel: {
    color: '#FFE8E8',
    fontSize: 9,
    fontWeight: '800',
    letterSpacing: 1,
    marginTop: 3,
  },

  heroStatDivider: {
    width: 1,
    height: 34,
    backgroundColor: '#E36B6F',
    marginHorizontal: 20,
  },

  section: {
    marginBottom: 20,
  },

  sectionLabel: {
    fontSize: 10,
    fontWeight: '900',
    letterSpacing: 1.5,
    color: '#8B8882',
    marginBottom: 9,
    marginLeft: 3,
  },

  hospitalCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 19,
    padding: 17,
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#ECE9E2',
  },

  hospitalIcon: {
    width: 48,
    height: 48,
    borderRadius: 15,
    backgroundColor: '#FFF0F0',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 14,
  },

  hospitalIconText: {
    color: '#C9282D',
    fontSize: 28,
    fontWeight: '700',
  },

  hospitalInfo: {
    flex: 1,
  },

  hospitalName: {
    fontSize: 17,
    fontWeight: '800',
    color: '#171717',
  },

  hospitalLocation: {
    fontSize: 13,
    color: '#6E6B66',
    marginTop: 2,
  },

  radiusText: {
    fontSize: 11,
    color: '#9A9690',
    marginTop: 6,
  },

  detailsCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 19,
    padding: 18,
    borderWidth: 1,
    borderColor: '#ECE9E2',
  },

  detailRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },

  detailLabel: {
    fontSize: 9,
    fontWeight: '900',
    letterSpacing: 1.1,
    color: '#96918A',
  },

  detailValue: {
    fontSize: 15,
    fontWeight: '700',
    color: '#242321',
    marginTop: 4,
  },

  detailDivider: {
    height: 1,
    backgroundColor: '#EFEBE4',
    marginVertical: 16,
  },

  urgencyBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFF1F1',
    borderRadius: 20,
    paddingHorizontal: 10,
    paddingVertical: 7,
  },

  urgencyDot: {
    width: 7,
    height: 7,
    borderRadius: 4,
    backgroundColor: '#C9282D',
    marginRight: 6,
  },

  urgencyText: {
    color: '#A61F24',
    fontSize: 9,
    fontWeight: '900',
    letterSpacing: 0.7,
  },

  notes: {
    fontSize: 14,
    lineHeight: 20,
    color: '#4F4C47',
    marginTop: 7,
  },

  locationCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    borderRadius: 18,
    padding: 16,
    borderWidth: 1,
    borderColor: '#ECE9E2',
    marginBottom: 18,
  },

  locationIcon: {
    width: 42,
    height: 42,
    borderRadius: 14,
    backgroundColor: '#F2F0EB',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },

  locationIconText: {
    fontSize: 24,
    color: '#33312E',
  },

  locationInfo: {
    flex: 1,
  },

  locationTitle: {
    fontSize: 10,
    fontWeight: '900',
    letterSpacing: 0.8,
    color: '#36332F',
  },

  locationText: {
    fontSize: 11,
    lineHeight: 16,
    color: '#817D76',
    marginTop: 3,
  },

  acceptButton: {
    height: 58,
    borderRadius: 18,
    backgroundColor: '#C9282D',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    shadowOpacity: 0.16,
    shadowRadius: 10,
    shadowOffset: {
      width: 0,
      height: 5,
    },
    elevation: 4,
  },

  acceptButtonDisabled: {
    opacity: 0.75,
  },

  acceptButtonText: {
    color: '#FFFFFF',
    fontSize: 13,
    fontWeight: '900',
    letterSpacing: 1,
  },

  acceptArrow: {
    color: '#FFFFFF',
    fontSize: 22,
    fontWeight: '700',
    marginLeft: 12,
    marginTop: -2,
  },

  closedButton: {
    height: 58,
    borderRadius: 18,
    backgroundColor: '#DDD9D2',
    alignItems: 'center',
    justifyContent: 'center',
  },

  closedButtonText: {
    color: '#77736D',
    fontSize: 11,
    fontWeight: '900',
    letterSpacing: 0.8,
  },

  footerText: {
    textAlign: 'center',
    fontSize: 10,
    lineHeight: 15,
    color: '#99948C',
    marginTop: 12,
    paddingHorizontal: 15,
  },

  loadingContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 35,
  },

  loadingCircle: {
    width: 50,
    height: 50,
    borderRadius: 25,
    backgroundColor: '#FFF0F0',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 18,
  },

  loadingTitle: {
    fontSize: 19,
    fontWeight: '800',
    color: '#171717',
  },

  loadingText: {
    fontSize: 12,
    color: '#85817A',
    marginTop: 7,
    textAlign: 'center',
  },

  errorContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 30,
  },

  errorIcon: {
    width: 54,
    height: 54,
    borderRadius: 27,
    backgroundColor: '#FFF0F0',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 18,
  },

  errorIconText: {
    fontSize: 27,
    fontWeight: '900',
    color: '#C9282D',
  },

  errorTitle: {
    fontSize: 20,
    fontWeight: '800',
    color: '#171717',
    textAlign: 'center',
  },

  errorText: {
    fontSize: 13,
    lineHeight: 19,
    color: '#77736D',
    textAlign: 'center',
    marginTop: 8,
  },

  retryButton: {
    marginTop: 22,
    height: 50,
    paddingHorizontal: 26,
    borderRadius: 16,
    backgroundColor: '#C9282D',
    alignItems: 'center',
    justifyContent: 'center',
  },

  retryButtonText: {
    color: '#FFFFFF',
    fontSize: 11,
    fontWeight: '900',
    letterSpacing: 1,
  },

  backButton: {
    marginTop: 10,
    height: 46,
    paddingHorizontal: 24,
    borderRadius: 15,
    backgroundColor: '#EDEAE4',
    alignItems: 'center',
    justifyContent: 'center',
  },

  backButtonText: {
    color: '#45413B',
    fontSize: 11,
    fontWeight: '800',
    letterSpacing: 0.8,
  },
});