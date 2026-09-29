import { router } from 'expo-router';
import { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';

import BottomNav from '../components/BottomNav';
import { apiGet } from '../services/api';

type RequestData = {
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

type ActiveResponse = {
  request: RequestData;
  acceptance: Acceptance;
};

export default function RequestsScreen() {
  const [activeResponse, setActiveResponse] =
    useState<ActiveResponse | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadActiveRequest();
  }, []);

  async function loadActiveRequest() {
    try {
      setLoading(true);

      const response = await apiGet<ActiveResponse>(
        '/requests/donor/active',
      );

      setActiveResponse(response);
    } catch (error) {
      console.error('Failed to load active request:', error);
      setActiveResponse(null);
    } finally {
      setLoading(false);
    }
  }

  function openRequest() {
    if (!activeResponse?.request?.id) {
      return;
    }

    router.push({
      pathname: '/request-details',
      params: {
        requestId: activeResponse.request.id,
      },
    });
  }

  const request = activeResponse?.request;

  return (
    <View style={styles.container}>
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.content}
      >
        <Text style={styles.eyebrow}>HEMOLINK</Text>

        <Text style={styles.title}>Emergency Requests</Text>

        <Text style={styles.subtitle}>
          Nearby blood requests that may match your donor profile.
        </Text>

        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>Nearby requests</Text>

          <Text style={styles.requestCount}>
            {request ? '01 ACTIVE' : '00 ACTIVE'}
          </Text>
        </View>

        {loading ? (
          <View style={styles.loadingCard}>
            <ActivityIndicator size="small" />

            <Text style={styles.loadingText}>
              Loading emergency requests...
            </Text>
          </View>
        ) : request ? (
          <View style={styles.requestCard}>
            <View style={styles.topRow}>
              <View style={styles.urgentBadge}>
                <View style={styles.urgentDot} />

                <Text style={styles.urgentText}>
                  {request.urgency?.toUpperCase() || 'URGENT'}
                </Text>
              </View>

              <Text style={styles.distance}>
                {request.current_radius_km ?? 0} km radius
              </Text>
            </View>

            <Text style={styles.bloodGroup}>
              {request.blood_group_needed}
            </Text>

            <Text style={styles.requestTitle}>
              Blood donation needed
            </Text>

            <Text style={styles.hospital}>
              {request.hospital_name}
            </Text>

            <View style={styles.divider} />

            <View style={styles.statsRow}>
              <View style={styles.stat}>
                <Text style={styles.statLabel}>UNITS</Text>

                <Text style={styles.statValue}>
                  {request.units_needed} unit
                  {request.units_needed === 1 ? '' : 's'}
                </Text>
              </View>

              <View style={styles.stat}>
                <Text style={styles.statLabel}>ETA</Text>

                <Text style={styles.statValue}>
                  {request.eta_window_minutes} min
                </Text>
              </View>

              <View style={styles.stat}>
                <Text style={styles.statLabel}>STATUS</Text>

                <Text style={styles.statValue}>
                  {request.status}
                </Text>
              </View>
            </View>

            <Pressable
              style={({ pressed }) => [
                styles.button,
                pressed && styles.buttonPressed,
              ]}
              onPress={openRequest}
            >
              <Text style={styles.buttonText}>
                VIEW REQUEST
              </Text>

              <Text style={styles.buttonArrow}>→</Text>
            </Pressable>
          </View>
        ) : (
          <View style={styles.emptyCard}>
            <Text style={styles.emptyIcon}>✓</Text>

            <Text style={styles.emptyTitle}>
              No active request
            </Text>

            <Text style={styles.emptyText}>
              There are no active donation requests linked to your
              donor account right now.
            </Text>
          </View>
        )}

        <View style={styles.infoCard}>
          <View style={styles.infoIcon}>
            <Text style={styles.infoIconText}>✓</Text>
          </View>

          <View style={styles.infoContent}>
            <Text style={styles.infoTitle}>
              Why you're seeing this
            </Text>

            <Text style={styles.infoText}>
              HemoLink only shows requests that are relevant to your
              donor profile and response area.
            </Text>
          </View>
        </View>
      </ScrollView>

     <BottomNav activeTab="requests" />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F8F7F4',
  },

  content: {
    paddingHorizontal: 20,
    paddingTop: 64,
    paddingBottom: 120,
  },

  eyebrow: {
    fontSize: 12,
    fontWeight: '800',
    letterSpacing: 2,
    color: '#B42318',
    marginBottom: 8,
  },

  title: {
    fontSize: 32,
    fontWeight: '800',
    color: '#171717',
    letterSpacing: -0.8,
  },

  subtitle: {
    marginTop: 8,
    fontSize: 15,
    lineHeight: 22,
    color: '#737373',
  },

  sectionHeader: {
    marginTop: 28,
    marginBottom: 12,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },

  sectionTitle: {
    fontSize: 17,
    fontWeight: '800',
    color: '#171717',
  },

  requestCount: {
    fontSize: 11,
    fontWeight: '800',
    letterSpacing: 1,
    color: '#B42318',
  },

  requestCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 24,
    padding: 20,
    borderWidth: 1,
    borderColor: '#ECEAE5',
  },

  topRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },

  urgentBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 999,
    backgroundColor: '#FEF2F2',
  },

  urgentDot: {
    width: 7,
    height: 7,
    borderRadius: 4,
    backgroundColor: '#B42318',
    marginRight: 6,
  },

  urgentText: {
    fontSize: 10,
    fontWeight: '800',
    letterSpacing: 1,
    color: '#B42318',
  },

  distance: {
    fontSize: 12,
    fontWeight: '700',
    color: '#737373',
  },

  bloodGroup: {
    marginTop: 22,
    fontSize: 44,
    lineHeight: 48,
    fontWeight: '900',
    color: '#B42318',
    letterSpacing: -1,
  },

  requestTitle: {
    marginTop: 8,
    fontSize: 19,
    fontWeight: '800',
    color: '#171717',
  },

  hospital: {
    marginTop: 5,
    fontSize: 14,
    color: '#737373',
  },

  divider: {
    height: 1,
    backgroundColor: '#ECEAE5',
    marginVertical: 18,
  },

  statsRow: {
    flexDirection: 'row',
    gap: 16,
  },

  stat: {
    flex: 1,
  },

  statLabel: {
    fontSize: 9,
    fontWeight: '800',
    letterSpacing: 1,
    color: '#A3A3A3',
  },

  statValue: {
    marginTop: 5,
    fontSize: 14,
    fontWeight: '800',
    color: '#262626',
  },

  button: {
    marginTop: 20,
    height: 52,
    borderRadius: 16,
    backgroundColor: '#171717',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },

  buttonPressed: {
    opacity: 0.8,
  },

  buttonText: {
    fontSize: 12,
    fontWeight: '800',
    letterSpacing: 1,
    color: '#FFFFFF',
  },

  buttonArrow: {
    marginLeft: 10,
    fontSize: 18,
    color: '#FFFFFF',
  },

  loadingCard: {
    minHeight: 150,
    borderRadius: 24,
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#ECEAE5',
    alignItems: 'center',
    justifyContent: 'center',
  },

  loadingText: {
    marginTop: 12,
    fontSize: 14,
    color: '#737373',
  },

  emptyCard: {
    borderRadius: 24,
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#ECEAE5',
    padding: 24,
    alignItems: 'center',
  },

  emptyIcon: {
    width: 48,
    height: 48,
    borderRadius: 24,
    textAlign: 'center',
    textAlignVertical: 'center',
    backgroundColor: '#F0FDF4',
    color: '#15803D',
    fontSize: 24,
    fontWeight: '800',
    overflow: 'hidden',
  },

  emptyTitle: {
    marginTop: 14,
    fontSize: 18,
    fontWeight: '800',
    color: '#171717',
  },

  emptyText: {
    marginTop: 7,
    fontSize: 14,
    lineHeight: 21,
    textAlign: 'center',
    color: '#737373',
  },

  infoCard: {
    marginTop: 16,
    padding: 18,
    borderRadius: 20,
    backgroundColor: '#FFF7F5',
    flexDirection: 'row',
    borderWidth: 1,
    borderColor: '#F5DDD8',
  },

  infoIcon: {
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: '#FFFFFF',
    alignItems: 'center',
    justifyContent: 'center',
  },

  infoIconText: {
    color: '#B42318',
    fontSize: 17,
    fontWeight: '900',
  },

  infoContent: {
    flex: 1,
    marginLeft: 12,
  },

  infoTitle: {
    fontSize: 14,
    fontWeight: '800',
    color: '#262626',
  },

  infoText: {
    marginTop: 5,
    fontSize: 13,
    lineHeight: 19,
    color: '#737373',
  },
});