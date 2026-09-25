import { router } from 'expo-router';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import BottomNav from '../components/BottomNav';

export default function RequestsScreen() {
  return (
    <View style={styles.container}>
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.content}
      >
        <Text style={styles.eyebrow}>REDSYNC</Text>

        <Text style={styles.title}>Emergency Requests</Text>

        <Text style={styles.subtitle}>
          Nearby blood requests that may match your donor profile.
        </Text>

        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>Nearby requests</Text>
          <Text style={styles.requestCount}>01 ACTIVE</Text>
        </View>

        <View style={styles.requestCard}>
          <View style={styles.topRow}>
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

          <View style={styles.divider} />

          <View style={styles.statsRow}>
            <View style={styles.stat}>
              <Text style={styles.statLabel}>UNITS</Text>
              <Text style={styles.statValue}>2 units</Text>
            </View>

            <View style={styles.stat}>
              <Text style={styles.statLabel}>ETA</Text>
              <Text style={styles.statValue}>15 min</Text>
            </View>

            <View style={styles.stat}>
              <Text style={styles.statLabel}>MATCH</Text>
              <Text style={styles.statValue}>100%</Text>
            </View>
          </View>

          <Pressable
            style={({ pressed }) => [
              styles.button,
              pressed && styles.buttonPressed,
            ]}
            onPress={() => router.push('/request-details')}
          >
            <Text style={styles.buttonText}>VIEW REQUEST</Text>
            <Text style={styles.buttonArrow}>→</Text>
          </Pressable>
        </View>

        <View style={styles.infoCard}>
          <View style={styles.infoIcon}>
            <Text style={styles.infoIconText}>✓</Text>
          </View>

          <View style={styles.infoContent}>
            <Text style={styles.infoTitle}>Why you're seeing this</Text>

            <Text style={styles.infoText}>
              This request matches your blood group and is within your
              response area.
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
    backgroundColor: '#F8F5F1',
  },

  content: {
    paddingHorizontal: 24,
    paddingTop: 58,
    paddingBottom: 120,
  },

  eyebrow: {
    fontSize: 10,
    fontWeight: '900',
    letterSpacing: 2.2,
    color: '#C62630',
  },

  title: {
    marginTop: 12,
    fontSize: 31,
    lineHeight: 38,
    fontWeight: '800',
    color: '#211F1E',
  },

  subtitle: {
    marginTop: 9,
    fontSize: 14,
    lineHeight: 21,
    color: '#756F6B',
  },

  sectionHeader: {
    marginTop: 30,
    marginBottom: 12,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },

  sectionTitle: {
    fontSize: 16,
    fontWeight: '800',
    color: '#292625',
  },

  requestCount: {
    fontSize: 9,
    fontWeight: '900',
    letterSpacing: 1,
    color: '#C62630',
  },

  requestCard: {
    padding: 16,
    borderRadius: 20,
    backgroundColor: '#FFFDFC',
    borderWidth: 1,
    borderColor: '#E3DCD7',
  },

  topRow: {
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
    backgroundColor: 'rgba(198, 38, 48, 0.08)',
  },

  urgentDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    marginRight: 6,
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
    fontWeight: '600',
    color: '#817A76',
  },

  bloodGroup: {
    marginTop: 20,
    fontSize: 32,
    lineHeight: 36,
    fontWeight: '900',
    color: '#C62630',
  },

  requestTitle: {
    marginTop: 3,
    fontSize: 17,
    fontWeight: '800',
    color: '#292625',
  },

  hospital: {
    marginTop: 7,
    fontSize: 11,
    color: '#7B7470',
  },

  divider: {
    height: 1,
    marginTop: 18,
    marginBottom: 16,
    backgroundColor: '#E9E2DE',
  },

  statsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },

  stat: {
    flex: 1,
  },

  statLabel: {
    fontSize: 8,
    fontWeight: '800',
    letterSpacing: 1,
    color: '#9A928D',
  },

  statValue: {
    marginTop: 5,
    fontSize: 12,
    fontWeight: '800',
    color: '#393432',
  },

  button: {
    height: 52,
    marginTop: 20,
    borderRadius: 15,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#C62630',
  },

  buttonPressed: {
    opacity: 0.82,
  },

  buttonText: {
    fontSize: 10,
    fontWeight: '900',
    letterSpacing: 1.2,
    color: '#FFFFFF',
  },

  buttonArrow: {
    position: 'absolute',
    right: 17,
    fontSize: 20,
    color: '#FFFFFF',
  },

  infoCard: {
    flexDirection: 'row',
    marginTop: 16,
    padding: 16,
    borderRadius: 18,
    backgroundColor: '#F2ECE8',
    borderWidth: 1,
    borderColor: '#E5DDD8',
  },

  infoIcon: {
    width: 30,
    height: 30,
    borderRadius: 15,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#C62630',
  },

  infoIconText: {
    fontSize: 15,
    fontWeight: '900',
    color: '#FFFFFF',
  },

  infoContent: {
    flex: 1,
    marginLeft: 11,
  },

  infoTitle: {
    fontSize: 12,
    fontWeight: '800',
    color: '#393432',
  },

  infoText: {
    marginTop: 4,
    fontSize: 11,
    lineHeight: 17,
    color: '#756F6B',
  },
});