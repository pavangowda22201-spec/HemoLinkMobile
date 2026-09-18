import AsyncStorage from '@react-native-async-storage/async-storage';
import { router } from 'expo-router';
import { useEffect, useState } from 'react';
import {
    Pressable,
    ScrollView,
    StyleSheet,
    Text,
    View,
} from 'react-native';

export default function HomeScreen() {
 const [isAvailable, setIsAvailable] = useState(true);

useEffect(() => {
  const loadAvailability = async () => {
    try {
      const saved = await AsyncStorage.getItem('redsync_availability');

      if (saved !== null) {
        setIsAvailable(saved === 'true');
      }
    } catch (error) {
      console.warn('Failed to load donor availability', error);
    }
  };

  loadAvailability();
}, []);

const toggleAvailability = async () => {
  const nextValue = !isAvailable;
  setIsAvailable(nextValue);

  try {
    await AsyncStorage.setItem(
      'redsync_availability',
      String(nextValue),
    );
  } catch (error) {
    console.warn('Failed to save donor availability', error);
  }
};
  return (
    <View style={styles.container}>
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* Header */}
        <View style={styles.header}>
          <View style={styles.headerCopy}>
            <Text style={styles.eyebrow}>REDSYNC</Text>
            <Text style={styles.greeting}>Good morning</Text>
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
            <Text style={styles.profileText}>P</Text>
          </Pressable>
        </View>

        {/* Availability */}
        <Pressable
          style={({ pressed }) => [
            styles.statusCard,
            pressed && styles.pressed,
          ]}
          onPress={toggleAvailability}
        >
          <View style={styles.statusLeft}>
            <View style={styles.statusIcon}>
              <View
                style={[
                  styles.statusIconDot,
                  !isAvailable && styles.statusIconDotOffline,
                ]}
              />
            </View>

            <View style={styles.statusCopy}>
              <Text style={styles.statusLabel}>DONOR AVAILABILITY</Text>

              <Text style={styles.statusTitle}>
                {isAvailable ? 'You are available' : 'You are unavailable'}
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
              !isAvailable && styles.statusPillOffline,
            ]}
          >
            <View
              style={[
                styles.statusDot,
                !isAvailable && styles.statusDotOffline,
              ]}
            />
            <Text
              style={[
                styles.statusPillText,
                !isAvailable && styles.statusPillTextOffline,
              ]}
            >
              {isAvailable ? 'ONLINE' : 'OFFLINE'}
            </Text>
          </View>
        </Pressable>

        {/* Emergency section */}
        <View style={styles.sectionHeader}>
          <View>
            <Text style={styles.sectionEyebrow}>NEEDS YOUR ATTENTION</Text>
            <Text style={styles.sectionTitle}>Emergency request</Text>
          </View>

          <View style={styles.liveBadge}>
            <View style={styles.liveDot} />
            <Text style={styles.liveText}>LIVE</Text>
          </View>
        </View>

        {/* Emergency request card */}
        <View style={styles.requestCard}>
          <View style={styles.requestTop}>
            <View style={styles.urgentBadge}>
              <View style={styles.urgentDot} />
              <Text style={styles.urgentText}>URGENT</Text>
            </View>

            <View style={styles.distanceBadge}>
              <Text style={styles.distanceText}>2.4 km away</Text>
            </View>
          </View>

          <View style={styles.bloodRow}>
            <View style={styles.bloodCircle}>
              <Text style={styles.bloodGroup}>O+</Text>
            </View>

            <View style={styles.bloodCopy}>
              <Text style={styles.requestTitle}>Blood donation needed</Text>
              <Text style={styles.hospital}>City Care Hospital</Text>
              <Text style={styles.location}>Bengaluru</Text>
            </View>
          </View>

          <View style={styles.infoGrid}>
            <View style={styles.infoItem}>
              <Text style={styles.infoLabel}>UNITS</Text>
              <Text style={styles.infoValue}>2</Text>
              <Text style={styles.infoHint}>required</Text>
            </View>

            <View style={styles.infoDivider} />

            <View style={styles.infoItem}>
              <Text style={styles.infoLabel}>ETA</Text>
              <Text style={styles.infoValue}>15 min</Text>
              <Text style={styles.infoHint}>response</Text>
            </View>

            <View style={styles.infoDivider} />

            <View style={styles.infoItem}>
              <Text style={styles.infoLabel}>MATCH</Text>
              <Text style={styles.infoValue}>100%</Text>
              <Text style={styles.infoHint}>compatible</Text>
            </View>
          </View>

          <Pressable
            style={({ pressed }) => [
              styles.respondButton,
              pressed && styles.buttonPressed,
            ]}
            onPress={() => router.push('/request-details')}
          >
            <View>
              <Text style={styles.respondEyebrow}>EMERGENCY RESPONSE</Text>
              <Text style={styles.respondText}>View request</Text>
            </View>

            <View style={styles.arrowCircle}>
              <Text style={styles.respondArrow}>→</Text>
            </View>
          </Pressable>
        </View>

        {/* Impact */}
        <View style={styles.sectionHeader}>
          <View>
            <Text style={styles.sectionEyebrow}>YOUR CONTRIBUTION</Text>
            <Text style={styles.sectionTitle}>Your impact</Text>
          </View>
        </View>

        <View style={styles.statsRow}>
          <View style={styles.statCard}>
            <View style={styles.statTop}>
              <Text style={styles.statNumber}>04</Text>
              <Text style={styles.statMark}>+</Text>
            </View>
            <Text style={styles.statLabel}>DONATIONS</Text>
          </View>

          <View style={styles.statCard}>
            <View style={styles.statTop}>
              <Text style={styles.statNumber}>12</Text>
              <Text style={styles.statMark}>+</Text>
            </View>
            <Text style={styles.statLabel}>LIVES HELPED</Text>
          </View>

          <View style={styles.statCard}>
            <View style={styles.statTop}>
              <Text style={styles.statNumber}>98</Text>
              <Text style={styles.statMark}>%</Text>
            </View>
            <Text style={styles.statLabel}>RELIABILITY</Text>
          </View>
        </View>

        {/* Verified donor */}
        <Pressable
          style={({ pressed }) => [
            styles.verifiedCard,
            pressed && styles.pressed,
          ]}
          onPress={() => router.push('/profile')}
        >
          <View style={styles.verifiedIcon}>
            <Text style={styles.check}>✓</Text>
          </View>

          <View style={styles.verifiedContent}>
            <View style={styles.verifiedTitleRow}>
              <Text style={styles.verifiedTitle}>Verified donor</Text>
              <View style={styles.verifiedBadge}>
                <Text style={styles.verifiedBadgeText}>TRUSTED</Text>
              </View>
            </View>

            <Text style={styles.verifiedSubtitle}>
              Your profile is verified and ready to respond.
            </Text>
          </View>

          <Text style={styles.verifiedArrow}>›</Text>
        </Pressable>
      </ScrollView>

      {/* Bottom navigation */}
      <View style={styles.bottomNav}>
        <View style={styles.navItem}>
          <View style={styles.navIconActive}>
            <View style={styles.homeIcon} />
          </View>
          <Text style={styles.navTextActive}>HOME</Text>
        </View>

        <Pressable
          style={styles.navItem}
          onPress={() => router.push('/requests')}
        >
          <View style={styles.navIcon}>
            <View style={styles.listIcon}>
              <View style={styles.listLine} />
              <View style={styles.listLine} />
              <View style={styles.listLine} />
            </View>
          </View>
          <Text style={styles.navText}>REQUESTS</Text>
        </Pressable>

        <Pressable
          style={styles.navItem}
          onPress={() => router.push('/history')}
        >
          <View style={styles.navIcon}>
            <View style={styles.historyIcon}>
              <View style={styles.historyHand} />
            </View>
          </View>
          <Text style={styles.navText}>HISTORY</Text>
        </Pressable>

        <Pressable
          style={styles.navItem}
          onPress={() => router.push('/profile')}
        >
          <View style={styles.navIcon}>
            <View style={styles.profileIcon}>
              <View style={styles.profileHead} />
              <View style={styles.profileBody} />
            </View>
          </View>
          <Text style={styles.navText}>PROFILE</Text>
        </Pressable>
      </View>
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

  urgentDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    marginRight: 5,
    backgroundColor: '#C62630',
  },

  urgentText: {
    fontSize: 8,
    fontWeight: '900',
    letterSpacing: 1,
    color: '#C62630',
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

  infoHint: {
    marginTop: 2,
    fontSize: 8,
    color: '#9A928D',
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

  bottomNav: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    height: 78,
    paddingHorizontal: 9,
    paddingBottom: 7,
    backgroundColor: '#FFFDFC',
    borderTopWidth: 1,
    borderTopColor: '#E5DFDA',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-around',
  },

  navItem: {
    width: 72,
    alignItems: 'center',
    justifyContent: 'center',
  },

  navIconActive: {
    width: 25,
    height: 25,
    borderRadius: 9,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#FBECEE',
  },

  navIcon: {
    width: 25,
    height: 25,
    alignItems: 'center',
    justifyContent: 'center',
  },

  homeIcon: {
    width: 11,
    height: 11,
    borderRadius: 3,
    backgroundColor: '#C62630',
  },

  listIcon: {
    width: 15,
    gap: 3,
  },

  listLine: {
    height: 2,
    borderRadius: 1,
    backgroundColor: '#968E89',
  },

  historyIcon: {
    width: 15,
    height: 15,
    borderWidth: 2,
    borderRadius: 8,
    borderColor: '#968E89',
    alignItems: 'center',
    justifyContent: 'center',
  },

  historyHand: {
    width: 5,
    height: 2,
    borderRadius: 1,
    backgroundColor: '#968E89',
  },

  profileIcon: {
    width: 16,
    height: 16,
    alignItems: 'center',
  },

  profileHead: {
    width: 7,
    height: 7,
    borderRadius: 4,
    backgroundColor: '#968E89',
  },

  profileBody: {
    width: 13,
    height: 7,
    marginTop: 2,
    borderTopLeftRadius: 7,
    borderTopRightRadius: 7,
    backgroundColor: '#968E89',
  },

  navTextActive: {
    marginTop: 4,
    fontSize: 7,
    fontWeight: '900',
    letterSpacing: 0.8,
    color: '#C62630',
  },

  navText: {
    marginTop: 4,
    fontSize: 7,
    fontWeight: '800',
    letterSpacing: 0.8,
    color: '#968E89',
  },

  pressed: {
    opacity: 0.82,
  },

  buttonPressed: {
    opacity: 0.88,
    transform: [{ scale: 0.99 }],
  },
});