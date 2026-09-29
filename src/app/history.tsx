import AsyncStorage from '@react-native-async-storage/async-storage';
import { useCallback, useEffect, useState } from 'react';
import {
  ActivityIndicator,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';

import BottomNav from '../components/BottomNav';
import { apiGet } from '../services/api';

const getErrorMessage = (error: unknown) => {
  if (error instanceof Error) {
    return error.message;
  }

  return 'Something went wrong while loading your donation history.';
};

type Donor = {
  id: string;
  blood_group: string;
};

type Acceptance = {
  id: string;
  request_id: string;
  donor_id: string;
  units_fulfilled: number;
  status: string;
  accepted_at: string;
  eta_deadline?: string | null;
  resolved_at?: string | null;
};

type EmergencyRequest = {
  id: string;
  hospital_name: string;
  blood_group_needed: string;
  units_needed: number;
  fulfilled_units: number;
  urgency: string;
  status: string;
  latitude?: number | null;
  longitude?: number | null;
  created_at?: string | null;
};

type Donation = {
  id: string;
  hospitalName: string;
  bloodGroup: string;
  units: number;
  date: string;
  sortDate: string;
  location: string;
};

const formatDate = (value: string) => {
  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return 'Date unavailable';
  }

  return date.toLocaleDateString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });
};

const formatLocation = (
  latitude?: number | null,
  longitude?: number | null,
) => {
  if (
    typeof latitude !== 'number' ||
    typeof longitude !== 'number'
  ) {
    return 'Location unavailable';
  }

  return `${latitude.toFixed(4)}, ${longitude.toFixed(4)}`;
};

export default function HistoryScreen() {
  const [donations, setDonations] = useState<Donation[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState('');

  const loadHistory = useCallback(async () => {
    try {
      setError('');

      let donor: Donor | null = null;

      try {
        donor = await apiGet<Donor>('/donors/me');
      } catch {
        const storedDonor = await AsyncStorage.getItem('redsync_donor');

        if (storedDonor) {
          donor = JSON.parse(storedDonor);
        }
      }

      if (!donor?.id) {
        setDonations([]);
        return;
      }

      const acceptances = await apiGet<Acceptance[]>(
        `/acceptances/donor/${donor.id}`,
      );

      const fulfilledAcceptances = acceptances.filter(
        (acceptance) =>
          acceptance.status.toLowerCase() === 'fulfilled',
      );

      const historyResults = await Promise.all(
        fulfilledAcceptances.map(async (acceptance) => {
          try {
            const request = await apiGet<EmergencyRequest>(
              `/requests/${acceptance.request_id}`,
            );

            const sortDate =
              acceptance.resolved_at ||
              acceptance.accepted_at;

            return {
              id: acceptance.id,
              hospitalName: request.hospital_name,

              // IMPORTANT:
              // This is the donor's blood group.
              // Do not use request.blood_group_needed here.
              bloodGroup: donor.blood_group,

              units: acceptance.units_fulfilled,
              date: formatDate(sortDate),
              sortDate,
              location: formatLocation(
                request.latitude,
                request.longitude,
              ),
            };
          } catch {
            return null;
          }
        }),
      );

      const validDonations = historyResults.filter(
        (donation): donation is Donation => donation !== null,
      );

      validDonations.sort(
        (a, b) =>
          new Date(b.sortDate).getTime() -
          new Date(a.sortDate).getTime(),
      );

      setDonations(validDonations);
    } catch (err) {
      setError(getErrorMessage(err));
      setDonations([]);
    }
  }, []);

  useEffect(() => {
    const initialize = async () => {
      setLoading(true);
      await loadHistory();
      setLoading(false);
    };

    initialize();
  }, [loadHistory]);

  const handleRefresh = async () => {
    setRefreshing(true);
    await loadHistory();
    setRefreshing(false);
  };

  const totalUnits = donations.reduce(
    (total, donation) => total + donation.units,
    0,
  );

  if (loading) {
    return (
      <View style={styles.screen}>
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" />
          <Text style={styles.loadingText}>
            Loading donation history...
          </Text>
        </View>

        <BottomNav activeTab="history" />
      </View>
    );
  }

  return (
    <View style={styles.screen}>
      <ScrollView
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
          <Text style={styles.title}>Donation History</Text>
          <Text style={styles.subtitle}>
            Your completed blood donations
          </Text>
        </View>

        <View style={styles.summaryCard}>
          <View style={styles.summaryItem}>
            <Text style={styles.summaryNumber}>
              {donations.length}
            </Text>

            <Text style={styles.summaryLabel}>
              Donations
            </Text>
          </View>

          <View style={styles.divider} />

          <View style={styles.summaryItem}>
            <Text style={styles.summaryNumber}>
              {totalUnits}
            </Text>

            <Text style={styles.summaryLabel}>
              Units
            </Text>
          </View>
        </View>

        {error ? (
          <View style={styles.errorCard}>
            <Text style={styles.errorTitle}>
              Unable to load history
            </Text>

            <Text style={styles.errorText}>
              {error}
            </Text>

            <Text
              style={styles.retryText}
              onPress={loadHistory}
            >
              Try again
            </Text>
          </View>
        ) : donations.length === 0 ? (
          <View style={styles.emptyCard}>
            <View style={styles.emptyIcon}>
              <Text style={styles.emptyIconText}>+</Text>
            </View>

            <Text style={styles.emptyTitle}>
              No donations yet
            </Text>

            <Text style={styles.emptyText}>
              Your completed blood donations will appear here.
            </Text>
          </View>
        ) : (
          <View style={styles.historyList}>
            {donations.map((donation) => (
              <View
                key={donation.id}
                style={styles.donationCard}
              >
                <View style={styles.cardTop}>
                  <View style={styles.bloodBadge}>
                    <Text style={styles.bloodBadgeText}>
                      {donation.bloodGroup}
                    </Text>
                  </View>

                  <View style={styles.dateContainer}>
                    <Text style={styles.dateLabel}>
                      Donated
                    </Text>

                    <Text style={styles.date}>
                      {donation.date}
                    </Text>
                  </View>
                </View>

                <View style={styles.cardDivider} />

                <View style={styles.infoRow}>
                  <Text style={styles.infoLabel}>
                    Hospital
                  </Text>

                  <Text
                    style={styles.infoValue}
                    numberOfLines={2}
                  >
                    {donation.hospitalName}
                  </Text>
                </View>

                <View style={styles.infoRow}>
                  <Text style={styles.infoLabel}>
                    Blood group
                  </Text>

                  <Text style={styles.infoValue}>
                    {donation.bloodGroup}
                  </Text>
                </View>

                <View style={styles.infoRow}>
                  <Text style={styles.infoLabel}>
                    Units
                  </Text>

                  <Text style={styles.infoValue}>
                    {donation.units}
                  </Text>
                </View>

                <View style={styles.infoRow}>
                  <Text style={styles.infoLabel}>
                    Location
                  </Text>

                  <Text
                    style={styles.infoValue}
                    numberOfLines={1}
                  >
                    {donation.location}
                  </Text>
                </View>

                <View style={styles.completedBadge}>
                  <Text style={styles.completedText}>
                    ✓ Completed
                  </Text>
                </View>
              </View>
            ))}
          </View>
        )}
      </ScrollView>

      <BottomNav activeTab="history" />
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: '#F8F6F2',
  },

  content: {
    paddingHorizontal: 20,
    paddingTop: 24,
    paddingBottom: 110,
  },

  header: {
    marginBottom: 20,
  },

  title: {
    fontSize: 28,
    fontWeight: '800',
    color: '#171717',
    letterSpacing: -0.5,
  },

  subtitle: {
    marginTop: 5,
    fontSize: 14,
    color: '#777777',
  },

  summaryCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    borderRadius: 20,
    paddingVertical: 20,
    marginBottom: 20,
    borderWidth: 1,
    borderColor: '#ECEAE6',
  },

  summaryItem: {
    flex: 1,
    alignItems: 'center',
  },

  summaryNumber: {
    fontSize: 25,
    fontWeight: '800',
    color: '#B91C1C',
  },

  summaryLabel: {
    marginTop: 4,
    fontSize: 13,
    color: '#777777',
    fontWeight: '600',
  },

  divider: {
    width: 1,
    height: 38,
    backgroundColor: '#E5E2DE',
  },

  historyList: {
    gap: 14,
  },

  donationCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 20,
    padding: 18,
    borderWidth: 1,
    borderColor: '#ECEAE6',
  },

  cardTop: {
    flexDirection: 'row',
    alignItems: 'center',
  },

  bloodBadge: {
    width: 58,
    height: 58,
    borderRadius: 29,
    backgroundColor: '#FDECEC',
    alignItems: 'center',
    justifyContent: 'center',
  },

  bloodBadgeText: {
    fontSize: 16,
    fontWeight: '800',
    color: '#B91C1C',
  },

  dateContainer: {
    flex: 1,
    marginLeft: 14,
  },

  dateLabel: {
    fontSize: 12,
    color: '#8A8A8A',
    fontWeight: '600',
  },

  date: {
    marginTop: 3,
    fontSize: 16,
    color: '#202020',
    fontWeight: '700',
  },

  cardDivider: {
    height: 1,
    backgroundColor: '#EEECE8',
    marginVertical: 16,
  },

  infoRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginBottom: 10,
  },

  infoLabel: {
    width: 90,
    fontSize: 13,
    color: '#888888',
    fontWeight: '600',
  },

  infoValue: {
    flex: 1,
    fontSize: 14,
    color: '#202020',
    fontWeight: '600',
  },

  completedBadge: {
    alignSelf: 'flex-start',
    marginTop: 4,
    paddingHorizontal: 11,
    paddingVertical: 6,
    borderRadius: 20,
    backgroundColor: '#EAF7EE',
  },

  completedText: {
    fontSize: 12,
    fontWeight: '700',
    color: '#257A3E',
  },

  emptyCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 20,
    paddingHorizontal: 24,
    paddingVertical: 42,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#ECEAE6',
  },

  emptyIcon: {
    width: 58,
    height: 58,
    borderRadius: 29,
    backgroundColor: '#FDECEC',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 16,
  },

  emptyIconText: {
    fontSize: 30,
    fontWeight: '300',
    color: '#B91C1C',
  },

  emptyTitle: {
    fontSize: 19,
    fontWeight: '800',
    color: '#202020',
  },

  emptyText: {
    marginTop: 8,
    fontSize: 14,
    lineHeight: 21,
    textAlign: 'center',
    color: '#777777',
  },

  errorCard: {
    backgroundColor: '#FFF4F4',
    borderRadius: 20,
    padding: 20,
    borderWidth: 1,
    borderColor: '#F2CACA',
  },

  errorTitle: {
    fontSize: 17,
    fontWeight: '800',
    color: '#A61B1B',
  },

  errorText: {
    marginTop: 8,
    fontSize: 14,
    lineHeight: 20,
    color: '#6F3030',
  },

  retryText: {
    marginTop: 14,
    fontSize: 14,
    fontWeight: '800',
    color: '#B91C1C',
  },

  loadingContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingBottom: 80,
  },

  loadingText: {
    marginTop: 12,
    fontSize: 14,
    color: '#777777',
  },
});