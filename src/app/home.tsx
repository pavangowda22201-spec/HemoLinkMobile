import AsyncStorage from '@react-native-async-storage/async-storage';
import { router } from 'expo-router';
import { useEffect, useRef, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  Animated,
  Easing,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import BottomNav from '../components/BottomNav';
import { apiGet, apiPatch } from '../services/api';

type EmergencyRequest = {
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
  latitude?: number;
  longitude?: number;
};

export default function HomeScreen() {
  const [isAvailable, setIsAvailable] = useState(true);
  const [request, setRequest] = useState<EmergencyRequest | null>(null);
  const [donor, setDonor] = useState<Donor | null>(null);

  const [loadingRequest, setLoadingRequest] = useState(true);
  const [requestError, setRequestError] = useState(false);
  const [updatingAvailability, setUpdatingAvailability] =
    useState(false);

  const hemoBotX = useRef(new Animated.Value(0)).current;
  const hemoBotBounce = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    loadHomeData();
  }, []);

  useEffect(() => {
    const walkAnimation = Animated.loop(
      Animated.sequence([
        Animated.timing(hemoBotX, {
          toValue: 1,
          duration: 4500,
          easing: Easing.inOut(Easing.ease),
          useNativeDriver: true,
        }),
        Animated.delay(700),
        Animated.timing(hemoBotX, {
          toValue: 0,
          duration: 4500,
          easing: Easing.inOut(Easing.ease),
          useNativeDriver: true,
        }),
        Animated.delay(700),
      ]),
    );

    const bounceAnimation = Animated.loop(
      Animated.sequence([
        Animated.timing(hemoBotBounce, {
          toValue: 1,
          duration: 500,
          easing: Easing.inOut(Easing.ease),
          useNativeDriver: true,
        }),
        Animated.timing(hemoBotBounce, {
          toValue: 0,
          duration: 500,
          easing: Easing.inOut(Easing.ease),
          useNativeDriver: true,
        }),
      ]),
    );

    walkAnimation.start();
    bounceAnimation.start();

    return () => {
      walkAnimation.stop();
      bounceAnimation.stop();
    };
  }, [hemoBotX, hemoBotBounce]);

  const hemoBotTranslateX = hemoBotX.interpolate({
    inputRange: [0, 1],
    outputRange: [0, 235],
  });

  const hemoBotTranslateY = hemoBotBounce.interpolate({
    inputRange: [0, 1],
    outputRange: [0, -5],
  });

  const loadHomeData = async () => {
    try {
      const savedAvailability =
        await AsyncStorage.getItem('redsync_availability');

      if (savedAvailability !== null) {
        setIsAvailable(savedAvailability === 'true');
      }

      const savedDonor = await AsyncStorage.getItem('redsync_donor');

      if (savedDonor) {
        try {
          const localDonor = JSON.parse(savedDonor) as Donor;

          setDonor(localDonor);
          setIsAvailable(localDonor.is_available);
        } catch {
          console.warn('Failed to parse saved donor');
        }
      }

      /*
       * Refresh the authenticated donor from the backend.
       * This prevents the Home screen from relying only on stale
       * locally cached donor information.
       */
      try {
        const freshDonor = await apiGet<Donor>('/donors/me');

        if (freshDonor) {
          setDonor(freshDonor);
          setIsAvailable(freshDonor.is_available);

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
        console.warn(
          'Unable to refresh authenticated donor:',
          error,
        );
      }

      await loadEmergencyRequest();
    } catch (error) {
      console.warn('Failed to load home data', error);
      setLoadingRequest(false);
    }
  };

  const loadEmergencyRequest = async () => {
    setLoadingRequest(true);
    setRequestError(false);

    try {
     const response = await apiGet<
  EmergencyRequest[] | { value: EmergencyRequest[]; Count: number }
>('/requests/');

const requests = Array.isArray(response)
  ? response
  : Array.isArray(response.value)
    ? response.value
    : [];
      const activeRequest = requests.find(
        (item) =>
          item.status === 'open' ||
          item.status === 'matching',
      );

      setRequest(activeRequest ?? null);
    } catch (error) {
      console.warn(
        'Failed to load emergency requests',
        error,
      );

      setRequestError(true);
      setRequest(null);
    } finally {
      setLoadingRequest(false);
    }
  };

  const toggleAvailability = async () => {
    if (updatingAvailability) {
      return;
    }

    if (!donor) {
      Alert.alert(
        'Donor profile unavailable',
        'Please reload your profile and try again.',
      );
      return;
    }

    const previousValue = isAvailable;
    const nextValue = !previousValue;

    setUpdatingAvailability(true);

    /*
     * Update the UI immediately so the toggle feels instant.
     */
    setIsAvailable(nextValue);

    try {
      /*
       * Verified backend contract:
       *
       * PATCH /donors/me/availability?is_available=true
       * PATCH /donors/me/availability?is_available=false
       *
       * Authentication is handled by apiPatch().
       */
      const updatedDonor = await apiPatch<Donor>(
        `/donors/me/availability?is_available=${nextValue}`,
        {},
      );

      const finalDonor: Donor = {
        ...donor,
        ...updatedDonor,
        is_available: updatedDonor.is_available,
      };

      setDonor(finalDonor);
      setIsAvailable(updatedDonor.is_available);

      await AsyncStorage.setItem(
        'redsync_availability',
        String(updatedDonor.is_available),
      );

      await AsyncStorage.setItem(
        'redsync_donor',
        JSON.stringify(finalDonor),
      );
    } catch (error) {
      console.warn(
        'Failed to update donor availability:',
        error,
      );

      /*
       * Backend update failed.
       * Restore the previous state so the UI does not
       * claim a state different from the server.
       */
      setIsAvailable(previousValue);

      await AsyncStorage.setItem(
        'redsync_availability',
        String(previousValue),
      );

      Alert.alert(
        'Availability not updated',
        'Please check your connection and try again.',
      );
    } finally {
      setUpdatingAvailability(false);
    }
  };

  const openRequest = () => {
    if (!request) {
      return;
    }

    router.push({
      pathname: '/request-details',
      params: {
        requestId: String(request.id),
      },
    });
  };

  const getUrgencyLabel = (urgency?: string) => {
    if (!urgency) {
      return 'REQUEST';
    }

    return urgency.toUpperCase();
  };

  const getUrgencyStyle = (urgency?: string) => {
    if (
      urgency?.toLowerCase() === 'critical' ||
      urgency?.toLowerCase() === 'urgent'
    ) {
      return styles.urgentBadge;
    }

    return styles.standardBadge;
  };

  const getUrgencyTextStyle = (urgency?: string) => {
    if (
      urgency?.toLowerCase() === 'critical' ||
      urgency?.toLowerCase() === 'urgent'
    ) {
      return styles.urgentText;
    }

    return styles.standardText;
  };

  return (
    <View style={styles.container}>
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.header}>
          <View style={styles.headerCopy}>
            <Text style={styles.eyebrow}>HEMOLINK</Text>

            <Text style={styles.greeting}>
              Good morning
            </Text>

            <Text style={styles.headerSubtitle}>
              Your availability can help save a life.
            </Text>
          </View>

          <Pressable
            style={({ pressed }) => [
              styles.profileButton,
              pressed && styles.pressed,
            ]}
            onPress={() => router.push('/profile')}
          >
            <Text style={styles.profileText}>
              {donor?.name?.charAt(0)?.toUpperCase() || 'P'}
            </Text>
          </Pressable>
        </View>

        <Pressable
          style={({ pressed }) => [
            styles.statusCard,
            pressed && styles.pressed,
          ]}
          onPress={toggleAvailability}
          disabled={updatingAvailability}
        >
          <View style={styles.statusLeft}>
            <View style={styles.statusIcon}>
              <View
                style={[
                  styles.statusIconDot,
                  !isAvailable &&
                    styles.statusIconDotOffline,
                ]}
              />
            </View>

            <View style={styles.statusCopy}>
              <Text style={styles.statusLabel}>
                DONOR AVAILABILITY
              </Text>

              <Text style={styles.statusTitle}>
                {isAvailable
                  ? 'You are available'
                  : 'You are unavailable'}
              </Text>

              <Text style={styles.statusSubtitle}>
                {isAvailable
                  ? 'You can receive nearby emergency requests.'
                  : 'Emergency requests are currently paused.'}
              </Text>
            </View>
          </View>

          <View
            style={[
              styles.statusPill,
              !isAvailable &&
                styles.statusPillOffline,
            ]}
          >
            <View
              style={[
                styles.statusDot,
                !isAvailable &&
                  styles.statusDotOffline,
              ]}
            />

            <Text
              style={[
                styles.statusPillText,
                !isAvailable &&
                  styles.statusPillTextOffline,
              ]}
            >
              {isAvailable ? 'ONLINE' : 'OFFLINE'}
            </Text>
          </View>
        </Pressable>

        <View style={styles.sectionHeader}>
          <View>
            <Text style={styles.sectionEyebrow}>
              NEEDS YOUR ATTENTION
            </Text>

            <Text style={styles.sectionTitle}>
              Emergency request
            </Text>
          </View>

          {request && (
            <View style={styles.liveBadge}>
              <View style={styles.liveDot} />

              <Text style={styles.liveText}>
                LIVE
              </Text>
            </View>
          )}
        </View>

        {loadingRequest && (
          <View style={styles.stateCard}>
            <ActivityIndicator
              size="small"
              color="#C62630"
            />

            <Text style={styles.stateTitle}>
              Checking emergency requests
            </Text>

            <Text style={styles.stateSubtitle}>
              Connecting to the HemoLink network...
            </Text>
          </View>
        )}

        {!loadingRequest && requestError && (
          <View style={styles.stateCard}>
            <View style={styles.stateIconError}>
              <Text style={styles.stateIconText}>
                !
              </Text>
            </View>

            <Text style={styles.stateTitle}>
              Couldn't load requests
            </Text>

            <Text style={styles.stateSubtitle}>
              Check your connection and try again.
            </Text>

            <Pressable
              style={({ pressed }) => [
                styles.retryButton,
                pressed && styles.buttonPressed,
              ]}
              onPress={loadEmergencyRequest}
            >
              <Text style={styles.retryText}>
                Try again
              </Text>
            </Pressable>
          </View>
        )}

        {!loadingRequest &&
          !requestError &&
          !request && (
            <View style={styles.stateCard}>
              <View style={styles.stateIconNeutral}>
                <Text style={styles.stateIconText}>
                  ✓
                </Text>
              </View>

              <Text style={styles.stateTitle}>
                No active emergency requests
              </Text>

              <Text style={styles.stateSubtitle}>
                You're all set. We'll show a request here
                when one is available.
              </Text>

              <Pressable
                style={({ pressed }) => [
                  styles.refreshButton,
                  pressed && styles.buttonPressed,
                ]}
                onPress={loadEmergencyRequest}
              >
                <Text style={styles.refreshText}>
                  Refresh
                </Text>
              </Pressable>
            </View>
          )}

        {!loadingRequest &&
          !requestError &&
          request && (
            <View style={styles.requestCard}>
              <View style={styles.requestTop}>
                <View
                  style={getUrgencyStyle(
                    request.urgency,
                  )}
                >
                  <View
                    style={[
                      styles.urgentDot,
                      request.urgency?.toLowerCase() !==
                        'urgent' &&
                        request.urgency?.toLowerCase() !==
                          'critical' &&
                        styles.standardDot,
                    ]}
                  />

                  <Text
                    style={getUrgencyTextStyle(
                      request.urgency,
                    )}
                  >
                    {getUrgencyLabel(
                      request.urgency,
                    )}
                  </Text>
                </View>

                <View style={styles.distanceBadge}>
                  <Text style={styles.distanceText}>
                    {request.current_radius_km} km radius
                  </Text>
                </View>
              </View>

              <View style={styles.bloodRow}>
                <View style={styles.bloodCircle}>
                  <Text style={styles.bloodGroup}>
                    {request.blood_group_needed}
                  </Text>
                </View>

                <View style={styles.bloodCopy}>
                  <Text style={styles.requestTitle}>
                    Blood donation needed
                  </Text>

                  <Text style={styles.hospital}>
                    {request.hospital_name}
                  </Text>

                  <Text style={styles.location}>
                    Bengaluru
                  </Text>
                </View>
              </View>

              <View style={styles.infoGrid}>
                <View style={styles.infoItem}>
                  <Text style={styles.infoLabel}>
                    UNITS
                  </Text>

                  <Text style={styles.infoValue}>
                    {request.units_needed}
                  </Text>

                  <Text style={styles.infoHint}>
                    required
                  </Text>
                </View>

                <View style={styles.infoDivider} />

                <View style={styles.infoItem}>
                  <Text style={styles.infoLabel}>
                    ETA
                  </Text>

                  <Text style={styles.infoValue}>
                    {request.eta_window_minutes} min
                  </Text>

                  <Text style={styles.infoHint}>
                    response
                  </Text>
                </View>

                <View style={styles.infoDivider} />

                <View style={styles.infoItem}>
                  <Text style={styles.infoLabel}>
                    STATUS
                  </Text>

                  <Text
                    style={[
                      styles.infoValue,
                      styles.statusValue,
                    ]}
                  >
                    {request.status.toUpperCase()}
                  </Text>

                  <Text style={styles.infoHint}>
                    live
                  </Text>
                </View>
              </View>

              {request.notes ? (
                <View style={styles.notesBox}>
                  <Text style={styles.notesLabel}>
                    NOTE
                  </Text>

                  <Text style={styles.notesText}>
                    {request.notes}
                  </Text>
                </View>
              ) : null}

              <Pressable
                style={({ pressed }) => [
                  styles.respondButton,
                  pressed && styles.buttonPressed,
                ]}
                onPress={openRequest}
              >
                <View>
                  <Text style={styles.respondEyebrow}>
                    EMERGENCY RESPONSE
                  </Text>

                  <Text style={styles.respondText}>
                    View request
                  </Text>
                </View>

                <View style={styles.arrowCircle}>
                  <Text style={styles.respondArrow}>
                    →
                  </Text>
                </View>
              </Pressable>
            </View>
          )}

        <View style={styles.sectionHeader}>
          <View>
            <Text style={styles.sectionEyebrow}>
              YOUR CONTRIBUTION
            </Text>

            <Text style={styles.sectionTitle}>
              Your impact
            </Text>
          </View>
        </View>

        <View style={styles.statsRow}>
          <View style={styles.statCard}>
            <View style={styles.statTop}>
              <Text style={styles.statNumber}>
                {String(
                  donor?.total_donations ?? 0,
                ).padStart(2, '0')}
              </Text>

              <Text style={styles.statMark}>
                +
              </Text>
            </View>

            <Text style={styles.statLabel}>
              DONATIONS
            </Text>
          </View>

          <View style={styles.statCard}>
            <View style={styles.statTop}>
              <Text style={styles.statNumber}>
                {donor
                  ? Math.max(
                      donor.total_donations * 3,
                      0,
                    )
                  : 0}
              </Text>

              <Text style={styles.statMark}>
                +
              </Text>
            </View>

            <Text style={styles.statLabel}>
              LIVES HELPED*
            </Text>
          </View>

          <View style={styles.statCard}>
            <View style={styles.statTop}>
              <Text style={styles.statNumber}>
                {Math.round(
                  donor?.reliability_score ?? 0,
                )}
              </Text>

              <Text style={styles.statMark}>
                %
              </Text>
            </View>

            <Text style={styles.statLabel}>
              RELIABILITY
            </Text>
          </View>
        </View>

        <Text style={styles.statsDisclaimer}>
          *Estimated impact based on donations; the backend
          currently does not provide a lives-helped count.
        </Text>

        <Pressable
          style={({ pressed }) => [
            styles.verifiedCard,
            pressed && styles.pressed,
          ]}
          onPress={() => router.push('/profile')}
        >
          <View style={styles.verifiedIcon}>
            <Text style={styles.check}>
              {donor?.is_verified ? '✓' : '?'}
            </Text>
          </View>

          <View style={styles.verifiedContent}>
            <View style={styles.verifiedTitleRow}>
              <Text style={styles.verifiedTitle}>
                {donor?.is_verified
                  ? 'Verified donor'
                  : 'Verification pending'}
              </Text>

              <View style={styles.verifiedBadge}>
                <Text
                  style={styles.verifiedBadgeText}
                >
                  {donor?.is_verified
                    ? 'TRUSTED'
                    : 'PENDING'}
                </Text>
              </View>
            </View>

            <Text style={styles.verifiedSubtitle}>
              {donor?.is_verified
                ? 'Your profile is verified and ready to respond.'
                : 'Complete verification to build donor trust.'}
            </Text>
          </View>

          <Text style={styles.verifiedArrow}>
            ›
          </Text>
        </Pressable>
      </ScrollView>

      <BottomNav activeTab="home" />

      <Animated.View
        style={[
          styles.hemoBotContainer,
          {
            transform: [
              {
                translateX: hemoBotTranslateX,
              },
              {
                translateY: hemoBotTranslateY,
              },
            ],
          },
        ]}
      >
        <Pressable
          onPress={() => router.push('/hemobot')}
          style={({ pressed }) => [
            styles.hemoBotButton,
            pressed && styles.hemoBotPressed,
          ]}
        >
          <View style={styles.hemoBotAntenna}>
            <View style={styles.hemoBotAntennaDot} />
          </View>

          <View style={styles.hemoBotHead}>
            <View style={styles.hemoBotFace}>
              <View style={styles.hemoBotEye} />
              <View style={styles.hemoBotEye} />
            </View>
          </View>

          <View style={styles.hemoBotBody}>
            <View style={styles.hemoBotDrop} />
          </View>
        </Pressable>

        <View style={styles.hemoBotBubble}>
          <Text style={styles.hemoBotBubbleText}>
            Need help?
          </Text>
        </View>
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F7F4F0',
  },

  scrollContent: {
    paddingHorizontal: 20,
    paddingTop: 25,
    paddingBottom: 112,
  },

  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },

  headerCopy: {
    flex: 1,
  },

  eyebrow: {
    fontSize: 10,
    fontWeight: '900',
    letterSpacing: 2.8,
    color: '#C62630',
  },

  greeting: {
    marginTop: 7,
    fontSize: 27,
    fontWeight: '900',
    letterSpacing: -0.6,
    color: '#211F1E',
  },

  headerSubtitle: {
    marginTop: 4,
    fontSize: 11,
    color: '#817A75',
  },

  profileButton: {
    width: 48,
    height: 48,
    borderRadius: 24,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#C62630',
    shadowColor: '#C62630',
    shadowOpacity: 0.18,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: 5 },
    elevation: 4,
  },

  profileText: {
    fontSize: 17,
    fontWeight: '900',
    color: '#FFFFFF',
  },

  statusCard: {
    marginTop: 22,
    minHeight: 92,
    padding: 15,
    borderRadius: 20,
    backgroundColor: '#FFFDFC',
    borderWidth: 1,
    borderColor: '#E5DFDA',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },

  statusLeft: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
  },

  statusIcon: {
    width: 42,
    height: 42,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#FBECEE',
  },

  statusIconDot: {
    width: 13,
    height: 13,
    borderRadius: 7,
    backgroundColor: '#C62630',
  },

  statusIconDotOffline: {
    backgroundColor: '#8A827D',
  },

  statusCopy: {
    flex: 1,
    marginLeft: 12,
  },

  statusLabel: {
    fontSize: 8,
    fontWeight: '900',
    letterSpacing: 1.3,
    color: '#968E89',
  },

  statusTitle: {
    marginTop: 4,
    fontSize: 16,
    fontWeight: '900',
    color: '#292625',
  },

  statusSubtitle: {
    marginTop: 3,
    paddingRight: 8,
    fontSize: 10,
    lineHeight: 15,
    color: '#817A75',
  },

  statusPill: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 9,
    paddingVertical: 7,
    borderRadius: 14,
    backgroundColor: '#FBECEE',
  },

  statusPillOffline: {
    backgroundColor: '#EEEAE6',
  },

  statusDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    marginRight: 5,
    backgroundColor: '#C62630',
  },

  statusDotOffline: {
    backgroundColor: '#8A827D',
  },

  statusPillText: {
    fontSize: 8,
    fontWeight: '900',
    letterSpacing: 0.8,
    color: '#C62630',
  },

  statusPillTextOffline: {
    color: '#756F6B',
  },

  sectionHeader: {
    marginTop: 27,
    marginBottom: 12,
    flexDirection: 'row',
    alignItems: 'flex-end',
    justifyContent: 'space-between',
  },

  sectionEyebrow: {
    fontSize: 8,
    fontWeight: '900',
    letterSpacing: 1.4,
    color: '#A09893',
  },

  sectionTitle: {
    marginTop: 3,
    fontSize: 19,
    fontWeight: '900',
    letterSpacing: -0.2,
    color: '#292625',
  },

  liveBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 8,
    paddingVertical: 5,
    borderRadius: 10,
    backgroundColor: '#FBECEE',
  },

  liveDot: {
    width: 5,
    height: 5,
    borderRadius: 3,
    marginRight: 4,
    backgroundColor: '#C62630',
  },

  liveText: {
    fontSize: 7,
    fontWeight: '900',
    letterSpacing: 1,
    color: '#C62630',
  },

  stateCard: {
    padding: 22,
    borderRadius: 23,
    backgroundColor: '#FFFDFC',
    borderWidth: 1,
    borderColor: '#E2DBD6',
    alignItems: 'center',
  },

  stateIconError: {
    width: 44,
    height: 44,
    borderRadius: 22,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#FBECEE',
  },

  stateIconNeutral: {
    width: 44,
    height: 44,
    borderRadius: 22,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#F0ECE8',
  },

  stateIconText: {
    fontSize: 20,
    fontWeight: '900',
    color: '#C62630',
  },

  stateTitle: {
    marginTop: 12,
    fontSize: 15,
    fontWeight: '900',
    color: '#292625',
    textAlign: 'center',
  },

  stateSubtitle: {
    marginTop: 5,
    maxWidth: 280,
    fontSize: 10,
    lineHeight: 16,
    color: '#817A75',
    textAlign: 'center',
  },

  retryButton: {
    marginTop: 15,
    paddingHorizontal: 18,
    paddingVertical: 9,
    borderRadius: 12,
    backgroundColor: '#C62630',
  },

  retryText: {
    fontSize: 10,
    fontWeight: '900',
    color: '#FFFFFF',
  },

  refreshButton: {
    marginTop: 15,
    paddingHorizontal: 18,
    paddingVertical: 9,
    borderRadius: 12,
    backgroundColor: '#FBECEE',
  },

  refreshText: {
    fontSize: 10,
    fontWeight: '900',
    color: '#C62630',
  },

  requestCard: {
    padding: 17,
    borderRadius: 23,
    backgroundColor: '#FFFDFC',
    borderWidth: 1,
    borderColor: '#E2DBD6',
    shadowColor: '#342B28',
    shadowOpacity: 0.06,
    shadowRadius: 15,
    shadowOffset: { width: 0, height: 7 },
    elevation: 2,
  },

  requestTop: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },

  urgentBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 9,
    paddingVertical: 6,
    borderRadius: 10,
    backgroundColor: '#FBECEE',
  },

  standardBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 9,
    paddingVertical: 6,
    borderRadius: 10,
    backgroundColor: '#F0ECE8',
  },

  urgentDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    marginRight: 5,
    backgroundColor: '#C62630',
  },

  standardDot: {
    backgroundColor: '#8A827D',
  },

  urgentText: {
    fontSize: 8,
    fontWeight: '900',
    letterSpacing: 1,
    color: '#C62630',
  },

  standardText: {
    fontSize: 8,
    fontWeight: '900',
    letterSpacing: 1,
    color: '#756F6B',
  },

  distanceBadge: {
    paddingHorizontal: 9,
    paddingVertical: 6,
    borderRadius: 10,
    backgroundColor: '#F4F0EC',
  },

  distanceText: {
    fontSize: 9,
    fontWeight: '800',
    color: '#756F6B',
  },

  bloodRow: {
    marginTop: 18,
    flexDirection: 'row',
    alignItems: 'center',
  },

  bloodCircle: {
    width: 70,
    height: 70,
    borderRadius: 35,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#C62630',
  },

  bloodGroup: {
    fontSize: 24,
    fontWeight: '900',
    color: '#FFFFFF',
  },

  bloodCopy: {
    flex: 1,
    marginLeft: 14,
  },

  requestTitle: {
    fontSize: 18,
    fontWeight: '900',
    letterSpacing: -0.2,
    color: '#292625',
  },

  hospital: {
    marginTop: 5,
    fontSize: 12,
    fontWeight: '700',
    color: '#5F5955',
  },

  location: {
    marginTop: 2,
    fontSize: 10,
    color: '#9A928D',
  },

  infoGrid: {
    marginTop: 19,
    paddingVertical: 14,
    borderTopWidth: 1,
    borderBottomWidth: 1,
    borderColor: '#ECE6E2',
    flexDirection: 'row',
    alignItems: 'center',
  },

  infoItem: {
    flex: 1,
    alignItems: 'center',
  },

  infoDivider: {
    width: 1,
    height: 32,
    backgroundColor: '#E7E0DC',
  },

  infoLabel: {
    fontSize: 7,
    fontWeight: '900',
    letterSpacing: 1,
    color: '#A09893',
  },

  infoValue: {
    marginTop: 4,
    fontSize: 14,
    fontWeight: '900',
    color: '#302C2A',
  },

  statusValue: {
    fontSize: 10,
  },

  infoHint: {
    marginTop: 2,
    fontSize: 8,
    color: '#9A928D',
  },

  notesBox: {
    marginTop: 13,
    padding: 11,
    borderRadius: 12,
    backgroundColor: '#F6F1ED',
  },

  notesLabel: {
    fontSize: 7,
    fontWeight: '900',
    letterSpacing: 1,
    color: '#A09893',
  },

  notesText: {
    marginTop: 4,
    fontSize: 10,
    lineHeight: 15,
    color: '#5F5955',
  },

  respondButton: {
    minHeight: 58,
    marginTop: 15,
    paddingHorizontal: 15,
    borderRadius: 16,
    backgroundColor: '#C62630',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },

  respondEyebrow: {
    fontSize: 7,
    fontWeight: '900',
    letterSpacing: 1.1,
    color: '#F9D9DC',
  },

  respondText: {
    marginTop: 2,
    fontSize: 15,
    fontWeight: '900',
    color: '#FFFFFF',
  },

  arrowCircle: {
    width: 34,
    height: 34,
    borderRadius: 17,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#D94A52',
  },

  respondArrow: {
    fontSize: 20,
    fontWeight: '700',
    color: '#FFFFFF',
    marginTop: -2,
  },

  statsRow: {
    flexDirection: 'row',
    gap: 8,
  },

  statCard: {
    flex: 1,
    minHeight: 91,
    paddingHorizontal: 11,
    paddingVertical: 13,
    borderRadius: 17,
    backgroundColor: '#FFFDFC',
    borderWidth: 1,
    borderColor: '#E5DFDA',
    justifyContent: 'center',
  },

  statTop: {
    flexDirection: 'row',
    alignItems: 'flex-start',
  },

  statNumber: {
    fontSize: 22,
    fontWeight: '900',
    color: '#C62630',
  },

  statMark: {
    marginTop: 2,
    marginLeft: 1,
    fontSize: 13,
    fontWeight: '900',
    color: '#C62630',
  },

  statLabel: {
    marginTop: 5,
    fontSize: 7,
    fontWeight: '900',
    letterSpacing: 0.7,
    color: '#8A827D',
  },

  statsDisclaimer: {
    marginTop: 7,
    fontSize: 7,
    lineHeight: 11,
    color: '#A09893',
  },

  verifiedCard: {
    marginTop: 15,
    minHeight: 68,
    paddingHorizontal: 14,
    paddingVertical: 12,
    borderRadius: 19,
    backgroundColor: '#FBECEE',
    flexDirection: 'row',
    alignItems: 'center',
  },

  verifiedIcon: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#C62630',
  },

  check: {
    fontSize: 18,
    fontWeight: '900',
    color: '#FFFFFF',
  },

  verifiedContent: {
    flex: 1,
    marginLeft: 11,
  },

  verifiedTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },

  verifiedTitle: {
    fontSize: 13,
    fontWeight: '900',
    color: '#292625',
  },

  verifiedBadge: {
    marginLeft: 7,
    paddingHorizontal: 6,
    paddingVertical: 3,
    borderRadius: 6,
    backgroundColor: '#FFFFFF',
  },

  verifiedBadgeText: {
    fontSize: 6,
    fontWeight: '900',
    letterSpacing: 0.8,
    color: '#C62630',
  },

  verifiedSubtitle: {
    marginTop: 3,
    fontSize: 9,
    color: '#817A75',
  },

  verifiedArrow: {
    marginLeft: 7,
    fontSize: 27,
    color: '#C62630',
  },

  pressed: {
    opacity: 0.82,
  },

  buttonPressed: {
    opacity: 0.88,
    transform: [{ scale: 0.99 }],
  },

  hemoBotContainer: {
    position: 'absolute',
    left: 18,
    bottom: 88,
    width: 72,
    height: 88,
    alignItems: 'center',
    zIndex: 20,
  },

  hemoBotButton: {
    width: 52,
    height: 58,
    alignItems: 'center',
    justifyContent: 'flex-end',
  },

  hemoBotPressed: {
    transform: [{ scale: 0.92 }],
  },

  hemoBotAntenna: {
    position: 'absolute',
    top: 0,
    width: 3,
    height: 11,
    backgroundColor: '#9B1C2E',
    alignItems: 'center',
  },

  hemoBotAntennaDot: {
    position: 'absolute',
    top: -4,
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: '#C62630',
  },

  hemoBotHead: {
    width: 42,
    height: 31,
    borderRadius: 13,
    backgroundColor: '#FFFFFF',
    borderWidth: 1.5,
    borderColor: '#DED6D1',
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#342B28',
    shadowOpacity: 0.14,
    shadowRadius: 6,
    shadowOffset: { width: 0, height: 3 },
    elevation: 4,
  },

  hemoBotFace: {
    width: 29,
    height: 15,
    borderRadius: 8,
    backgroundColor: '#21191A',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-evenly',
  },

  hemoBotEye: {
    width: 4,
    height: 4,
    borderRadius: 2,
    backgroundColor: '#FFFFFF',
  },

  hemoBotBody: {
    width: 34,
    height: 25,
    marginTop: 2,
    borderRadius: 9,
    backgroundColor: '#C62630',
    alignItems: 'center',
    justifyContent: 'center',
  },

  hemoBotDrop: {
    width: 10,
    height: 14,
    borderRadius: 7,
    backgroundColor: '#FFFFFF',
    transform: [{ rotate: '45deg' }],
  },

  hemoBotBubble: {
    position: 'absolute',
    top: -2,
    left: 35,
    paddingHorizontal: 8,
    paddingVertical: 5,
    borderRadius: 9,
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#E5DFDA',
    shadowColor: '#342B28',
    shadowOpacity: 0.08,
    shadowRadius: 5,
    shadowOffset: { width: 0, height: 2 },
    elevation: 2,
  },

  hemoBotBubbleText: {
    fontSize: 8,
    fontWeight: '800',
    color: '#9B1C2E',
  },
});