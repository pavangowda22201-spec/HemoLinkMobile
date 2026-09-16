import { router } from 'expo-router';
import { useState } from 'react';
import {
    Pressable,
    ScrollView,
    StyleSheet,
    Text,
    View,
} from 'react-native';

export default function HomeScreen() {
      const [isAvailable, setIsAvailable] = useState(true);
  return (
    <View style={styles.container}>
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.header}>
          <View>
            <Text style={styles.eyebrow}>REDSYNC</Text>
            <Text style={styles.greeting}>Good morning 👋</Text>
          </View>

          <Pressable style={styles.profileButton}>
            <Text style={styles.profileText}>P</Text>
          </Pressable>
        </View>

               <Pressable
          style={styles.statusCard}
          onPress={() => setIsAvailable((current) => !current)}
        >
          <View>
            <Text style={styles.statusLabel}>DONOR STATUS</Text>

            <Text style={styles.statusTitle}>
              {isAvailable ? 'You are available' : 'You are unavailable'}
            </Text>

            <Text style={styles.statusSubtitle}>
              {isAvailable
                ? 'Nearby emergency requests can reach you.'
                : 'You will not receive new emergency requests.'}
            </Text>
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

        <Text style={styles.sectionTitle}>Emergency requests</Text>

        <View style={styles.requestCard}>
          <View style={styles.urgentRow}>
            <View style={styles.urgentBadge}>
              <View style={styles.urgentDot} />
              <Text style={styles.urgentText}>URGENT</Text>
            </View>

            <Text style={styles.distance}>2.4 km away</Text>
          </View>

          <Text style={styles.bloodGroup}>O+</Text>
          <Text style={styles.requestTitle}>Blood donation needed</Text>
          <Text style={styles.hospital}>
            City Care Hospital • Bengaluru
          </Text>

          <View style={styles.requestInfo}>
            <View>
              <Text style={styles.infoLabel}>UNITS</Text>
              <Text style={styles.infoValue}>2 units</Text>
            </View>

            <View>
              <Text style={styles.infoLabel}>ETA</Text>
              <Text style={styles.infoValue}>15 min</Text>
            </View>

            <View>
              <Text style={styles.infoLabel}>MATCH</Text>
              <Text style={styles.infoValue}>100%</Text>
            </View>
          </View>

          <Pressable
            style={({ pressed }) => [
              styles.respondButton,
              pressed && styles.buttonPressed,
            ]}
          >
            <Text style={styles.respondText}>VIEW REQUEST</Text>
            <Text style={styles.respondArrow}>→</Text>
          </Pressable>
        </View>

        <Text style={styles.sectionTitle}>Your impact</Text>

        <View style={styles.statsRow}>
          <View style={styles.statCard}>
            <Text style={styles.statNumber}>04</Text>
            <Text style={styles.statLabel}>DONATIONS</Text>
          </View>

          <View style={styles.statCard}>
            <Text style={styles.statNumber}>12</Text>
            <Text style={styles.statLabel}>LIVES HELPED</Text>
          </View>

          <View style={styles.statCard}>
            <Text style={styles.statNumber}>98%</Text>
            <Text style={styles.statLabel}>RELIABILITY</Text>
          </View>
        </View>

        <View style={styles.verifiedCard}>
          <View style={styles.verifiedIcon}>
            <Text style={styles.check}>✓</Text>
          </View>

          <View style={styles.verifiedContent}>
            <Text style={styles.verifiedTitle}>Verified donor</Text>
            <Text style={styles.verifiedSubtitle}>
              Your donor profile is verified and ready.
            </Text>
          </View>

          <Text style={styles.verifiedArrow}>›</Text>
        </View>
      </ScrollView>

      <View style={styles.bottomNav}>
        <View style={styles.navItem}>
          <Text style={styles.navIconActive}>⌂</Text>
          <Text style={styles.navTextActive}>HOME</Text>
        </View>

        <Pressable
          style={styles.navItem}
onPress={() => router.push('/requests')}
        >
          <Text style={styles.navIcon}>◉</Text>
          <Text style={styles.navText}>REQUESTS</Text>
        </Pressable>

       <Pressable
  style={styles.navItem}
  onPress={() => router.push('/history')}
>
  <Text style={styles.navIcon}>♡</Text>
  <Text style={styles.navText}>HISTORY</Text>
</Pressable>

       <Pressable
  style={styles.navItem}
  onPress={() => router.push('/profile')}
>
  <Text style={styles.navIcon}>○</Text>
  <Text style={styles.navText}>PROFILE</Text>
</Pressable>
      </View>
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
    paddingTop: 28,
    paddingBottom: 105,
  },

  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },

  eyebrow: {
    fontSize: 10,
    fontWeight: '900',
    letterSpacing: 2.5,
    color: '#C62630',
  },

  greeting: {
    marginTop: 6,
    fontSize: 25,
    fontWeight: '800',
    color: '#211F1E',
  },

  profileButton: {
    width: 46,
    height: 46,
    borderRadius: 23,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#C62630',
  },

  profileText: {
    fontSize: 17,
    fontWeight: '800',
    color: '#FFFFFF',
  },

  statusCard: {
    marginTop: 25,
    padding: 18,
    borderRadius: 19,
    backgroundColor: '#FFFDFC',
    borderWidth: 1,
    borderColor: '#E4DDD8',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },

  statusLabel: {
    fontSize: 9,
    fontWeight: '900',
    letterSpacing: 1.4,
    color: '#8A827D',
  },

  statusTitle: {
    marginTop: 5,
    fontSize: 17,
    fontWeight: '800',
    color: '#292625',
  },

  statusSubtitle: {
    marginTop: 4,
    maxWidth: 205,
    fontSize: 11,
    lineHeight: 16,
    color: '#817A75',
  },

  statusPill: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 10,
    paddingVertical: 7,
    borderRadius: 15,
    backgroundColor: '#FBECEE',
  },

  statusDot: {
    width: 7,
    height: 7,
    borderRadius: 4,
    marginRight: 5,
    backgroundColor: '#C62630',
  },

  statusPillText: {
    fontSize: 8,
    fontWeight: '900',
    letterSpacing: 1,
    color: '#C62630',
  },
    statusPillOffline: {
    backgroundColor: '#EEE9E5',
  },

  statusDotOffline: {
    backgroundColor: '#8A827D',
  },

  statusPillTextOffline: {
    color: '#756F6B',
  },

  sectionTitle: {
    marginTop: 27,
    marginBottom: 12,
    fontSize: 17,
    fontWeight: '800',
    color: '#292625',
  },

  requestCard: {
    padding: 18,
    borderRadius: 20,
    backgroundColor: '#FFFDFC',
    borderWidth: 1,
    borderColor: '#E4DDD8',
  },

  urgentRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },

  urgentBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 9,
    paddingVertical: 6,
    borderRadius: 12,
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

  distance: {
    fontSize: 10,
    fontWeight: '700',
    color: '#8A827D',
  },

  bloodGroup: {
    marginTop: 16,
    fontSize: 35,
    fontWeight: '900',
    color: '#C62630',
  },

  requestTitle: {
    marginTop: 1,
    fontSize: 18,
    fontWeight: '800',
    color: '#292625',
  },

  hospital: {
    marginTop: 5,
    fontSize: 12,
    color: '#817A75',
  },

  requestInfo: {
    marginTop: 19,
    paddingTop: 15,
    borderTopWidth: 1,
    borderTopColor: '#ECE6E2',
    flexDirection: 'row',
    justifyContent: 'space-between',
  },

  infoLabel: {
    fontSize: 8,
    fontWeight: '900',
    letterSpacing: 1,
    color: '#9A928D',
  },

  infoValue: {
    marginTop: 4,
    fontSize: 13,
    fontWeight: '800',
    color: '#383331',
  },

  respondButton: {
    height: 48,
    marginTop: 17,
    borderRadius: 14,
    backgroundColor: '#C62630',
    alignItems: 'center',
    justifyContent: 'center',
    flexDirection: 'row',
  },

  respondText: {
    fontSize: 10,
    fontWeight: '900',
    letterSpacing: 1.2,
    color: '#FFFFFF',
  },

  respondArrow: {
    position: 'absolute',
    right: 16,
    fontSize: 21,
    color: '#FFFFFF',
  },

  buttonPressed: {
    opacity: 0.82,
  },

  statsRow: {
    flexDirection: 'row',
    gap: 9,
  },

  statCard: {
    flex: 1,
    minHeight: 91,
    padding: 13,
    borderRadius: 17,
    backgroundColor: '#FFFDFC',
    borderWidth: 1,
    borderColor: '#E4DDD8',
    justifyContent: 'center',
  },

  statNumber: {
    fontSize: 22,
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
    padding: 15,
    borderRadius: 18,
    backgroundColor: '#FBECEE',
    flexDirection: 'row',
    alignItems: 'center',
  },

  verifiedIcon: {
    width: 39,
    height: 39,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#C62630',
  },

  check: {
    fontSize: 19,
    fontWeight: '900',
    color: '#FFFFFF',
  },

  verifiedContent: {
    flex: 1,
    marginLeft: 12,
  },

  verifiedTitle: {
    fontSize: 13,
    fontWeight: '800',
    color: '#292625',
  },

  verifiedSubtitle: {
    marginTop: 3,
    fontSize: 10,
    color: '#817A75',
  },

  verifiedArrow: {
    fontSize: 25,
    color: '#C62630',
  },

  bottomNav: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    height: 76,
    paddingHorizontal: 12,
    paddingBottom: 8,
    backgroundColor: '#FFFDFC',
    borderTopWidth: 1,
    borderTopColor: '#E4DDD8',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-around',
  },

  navItem: {
    alignItems: 'center',
    justifyContent: 'center',
    minWidth: 65,
  },

  navIconActive: {
    fontSize: 21,
    color: '#C62630',
  },

  navIcon: {
    fontSize: 21,
    color: '#968E89',
  },

  navTextActive: {
    marginTop: 3,
    fontSize: 7,
    fontWeight: '900',
    letterSpacing: 0.8,
    color: '#C62630',
  },

  navText: {
    marginTop: 3,
    fontSize: 7,
    fontWeight: '800',
    letterSpacing: 0.8,
    color: '#968E89',
  },
});