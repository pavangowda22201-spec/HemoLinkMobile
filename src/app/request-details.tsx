import { router } from 'expo-router';
import { useState } from 'react';
import {
    Pressable,
    ScrollView,
    StyleSheet,
    Text,
    View,
} from 'react-native';

export default function RequestDetailsScreen() {
  const [response, setResponse] = useState<'accepted' | 'declined' | null>(
    null
  );

  if (response === 'accepted') {
    return (
      <View style={styles.container}>
        <View style={styles.successContent}>
          <View style={styles.successCircle}>
            <Text style={styles.successIcon}>✓</Text>
          </View>

          <Text style={styles.successEyebrow}>REQUEST ACCEPTED</Text>

          <Text style={styles.successTitle}>
            Thank you for helping.
          </Text>

          <Text style={styles.successText}>
            City Care Hospital has been notified that you are responding
            to this emergency request.
          </Text>

          <View style={styles.nextCard}>
            <Text style={styles.nextLabel}>NEXT STEP</Text>
            <Text style={styles.nextTitle}>Head to the hospital</Text>

            <Text style={styles.nextText}>
              Your status will move to On the way when you begin your
              journey.
            </Text>
          </View>

          <Pressable
            style={styles.primaryButton}
            onPress={() => router.back()}
          >
            <Text style={styles.primaryButtonText}>BACK TO REQUESTS</Text>
            <Text style={styles.primaryArrow}>→</Text>
          </Pressable>
        </View>
      </View>
    );
  }

  if (response === 'declined') {
    return (
      <View style={styles.container}>
        <View style={styles.successContent}>
          <View style={styles.declineCircle}>
            <Text style={styles.declineIcon}>×</Text>
          </View>

          <Text style={styles.successEyebrow}>REQUEST DECLINED</Text>

          <Text style={styles.successTitle}>No problem.</Text>

          <Text style={styles.successText}>
            This request has been removed from your active responses.
            You can continue helping when another request appears.
          </Text>

          <Pressable
            style={styles.primaryButton}
            onPress={() => router.back()}
          >
            <Text style={styles.primaryButtonText}>BACK TO REQUESTS</Text>
            <Text style={styles.primaryArrow}>→</Text>
          </Pressable>
        </View>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.content}
      >
        <Pressable
          onPress={() => router.back()}
          style={styles.backButton}
        >
          <Text style={styles.backArrow}>‹</Text>
        </Pressable>

        <View style={styles.headerRow}>
          <View style={styles.urgentBadge}>
            <View style={styles.urgentDot} />
            <Text style={styles.urgentText}>URGENT REQUEST</Text>
          </View>

          <Text style={styles.distance}>2.4 km away</Text>
        </View>

        <Text style={styles.bloodGroup}>O+</Text>

        <Text style={styles.title}>Blood donation needed</Text>

        <Text style={styles.subtitle}>
          A nearby hospital needs compatible blood donors for an
          emergency patient.
        </Text>

        <View style={styles.hospitalCard}>
          <View style={styles.hospitalIcon}>
            <Text style={styles.hospitalIconText}>+</Text>
          </View>

          <View style={styles.hospitalContent}>
            <Text style={styles.label}>HOSPITAL</Text>

            <Text style={styles.hospitalName}>
              City Care Hospital
            </Text>

            <Text style={styles.hospitalLocation}>Bengaluru</Text>
          </View>
        </View>

        <Text style={styles.sectionTitle}>Request information</Text>

        <View style={styles.infoGrid}>
          <View style={styles.infoBox}>
            <Text style={styles.infoLabel}>UNITS REQUIRED</Text>
            <Text style={styles.infoValue}>2 units</Text>
          </View>

          <View style={styles.infoBox}>
            <Text style={styles.infoLabel}>YOUR MATCH</Text>
            <Text style={styles.infoValue}>100%</Text>
          </View>

          <View style={styles.infoBox}>
            <Text style={styles.infoLabel}>RESPONSE ETA</Text>
            <Text style={styles.infoValue}>15 min</Text>
          </View>

          <View style={styles.infoBox}>
            <Text style={styles.infoLabel}>DISTANCE</Text>
            <Text style={styles.infoValue}>2.4 km</Text>
          </View>
        </View>

        <View style={styles.noticeCard}>
          <View style={styles.noticeIcon}>
            <Text style={styles.noticeIconText}>i</Text>
          </View>

          <View style={styles.noticeContent}>
            <Text style={styles.noticeTitle}>Before you accept</Text>

            <Text style={styles.noticeText}>
              Only accept if you are available and able to reach the
              hospital within the requested response time.
            </Text>
          </View>
        </View>

        <Pressable
          style={({ pressed }) => [
            styles.acceptButton,
            pressed && styles.buttonPressed,
          ]}
                   onPress={() => router.push('/active-request')}
        >
          <Text style={styles.acceptButtonText}>ACCEPT REQUEST</Text>
          <Text style={styles.acceptArrow}>→</Text>
        </Pressable>

        <Pressable
          style={styles.declineButton}
          onPress={() => setResponse('declined')}
        >
          <Text style={styles.declineButtonText}>DECLINE REQUEST</Text>
        </Pressable>
      </ScrollView>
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
    paddingTop: 24,
    paddingBottom: 35,
  },

  backButton: {
    width: 42,
    height: 42,
    borderRadius: 21,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#FFFDFC',
    borderWidth: 1,
    borderColor: '#E5DEDA',
  },

  backArrow: {
    marginTop: -3,
    fontSize: 31,
    fontWeight: '300',
    color: '#292625',
  },

  headerRow: {
    marginTop: 28,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },

  urgentBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 10,
    paddingVertical: 7,
    borderRadius: 13,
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
    fontSize: 11,
    fontWeight: '600',
    color: '#817A76',
  },

  bloodGroup: {
    marginTop: 20,
    fontSize: 48,
    lineHeight: 53,
    fontWeight: '900',
    color: '#C62630',
  },

  title: {
    marginTop: 2,
    fontSize: 25,
    lineHeight: 31,
    fontWeight: '800',
    color: '#211F1E',
  },

  subtitle: {
    marginTop: 10,
    fontSize: 13,
    lineHeight: 20,
    color: '#756F6B',
  },

  hospitalCard: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 24,
    padding: 16,
    borderRadius: 19,
    backgroundColor: '#FFFDFC',
    borderWidth: 1,
    borderColor: '#E3DCD7',
  },

  hospitalIcon: {
    width: 46,
    height: 46,
    borderRadius: 23,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#C62630',
  },

  hospitalIconText: {
    fontSize: 25,
    fontWeight: '500',
    color: '#FFFFFF',
  },

  hospitalContent: {
    marginLeft: 13,
  },

  label: {
    fontSize: 8,
    fontWeight: '900',
    letterSpacing: 1.2,
    color: '#9A928D',
  },

  hospitalName: {
    marginTop: 4,
    fontSize: 15,
    fontWeight: '800',
    color: '#292625',
  },

  hospitalLocation: {
    marginTop: 3,
    fontSize: 11,
    color: '#817A76',
  },

  sectionTitle: {
    marginTop: 28,
    marginBottom: 12,
    fontSize: 16,
    fontWeight: '800',
    color: '#292625',
  },

  infoGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
  },

  infoBox: {
    width: '48%',
    minHeight: 76,
    padding: 13,
    borderRadius: 16,
    backgroundColor: '#FFFDFC',
    borderWidth: 1,
    borderColor: '#E3DCD7',
  },

  infoLabel: {
    fontSize: 8,
    fontWeight: '800',
    letterSpacing: 0.9,
    color: '#9A928D',
  },

  infoValue: {
    marginTop: 8,
    fontSize: 15,
    fontWeight: '800',
    color: '#393432',
  },

  noticeCard: {
    flexDirection: 'row',
    marginTop: 16,
    padding: 15,
    borderRadius: 17,
    backgroundColor: '#F2ECE8',
    borderWidth: 1,
    borderColor: '#E5DDD8',
  },

  noticeIcon: {
    width: 28,
    height: 28,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#D9D0CA',
  },

  noticeIconText: {
    fontSize: 15,
    fontWeight: '900',
    color: '#625C58',
  },

  noticeContent: {
    flex: 1,
    marginLeft: 10,
  },

  noticeTitle: {
    fontSize: 11,
    fontWeight: '800',
    color: '#393432',
  },

  noticeText: {
    marginTop: 4,
    fontSize: 10,
    lineHeight: 16,
    color: '#756F6B',
  },

  acceptButton: {
    height: 55,
    marginTop: 22,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#C62630',
  },

  buttonPressed: {
    opacity: 0.82,
  },

  acceptButtonText: {
    fontSize: 11,
    fontWeight: '900',
    letterSpacing: 1.2,
    color: '#FFFFFF',
  },

  acceptArrow: {
    position: 'absolute',
    right: 18,
    fontSize: 21,
    color: '#FFFFFF',
  },

  declineButton: {
    height: 50,
    marginTop: 10,
    borderRadius: 15,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#EEE9E5',
    borderWidth: 1,
    borderColor: '#DED7D2',
  },

  declineButtonText: {
    fontSize: 10,
    fontWeight: '900',
    letterSpacing: 1.1,
    color: '#756F6B',
  },

  successContent: {
    flex: 1,
    paddingHorizontal: 24,
    paddingTop: 110,
    alignItems: 'center',
  },

  successCircle: {
    width: 78,
    height: 78,
    borderRadius: 39,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#C62630',
  },

  successIcon: {
    fontSize: 38,
    fontWeight: '500',
    color: '#FFFFFF',
  },

  declineCircle: {
    width: 78,
    height: 78,
    borderRadius: 39,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#EEE9E5',
    borderWidth: 1,
    borderColor: '#DED7D2',
  },

  declineIcon: {
    fontSize: 38,
    fontWeight: '300',
    color: '#756F6B',
  },

  successEyebrow: {
    marginTop: 25,
    fontSize: 9,
    fontWeight: '900',
    letterSpacing: 1.8,
    color: '#C62630',
  },

  successTitle: {
    marginTop: 10,
    textAlign: 'center',
    fontSize: 29,
    lineHeight: 35,
    fontWeight: '800',
    color: '#211F1E',
  },

  successText: {
    marginTop: 12,
    maxWidth: 330,
    textAlign: 'center',
    fontSize: 14,
    lineHeight: 21,
    color: '#756F6B',
  },

  nextCard: {
    width: '100%',
    marginTop: 28,
    padding: 19,
    borderRadius: 18,
    backgroundColor: '#FFFDFC',
    borderWidth: 1,
    borderColor: '#E3DCD7',
  },

  nextLabel: {
    fontSize: 8,
    fontWeight: '900',
    letterSpacing: 1.2,
    color: '#9A928D',
  },

  nextTitle: {
    marginTop: 7,
    fontSize: 17,
    fontWeight: '800',
    color: '#292625',
  },

  nextText: {
    marginTop: 5,
    fontSize: 11,
    lineHeight: 17,
    color: '#756F6B',
  },

  primaryButton: {
    width: '100%',
    height: 55,
    marginTop: 22,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#C62630',
  },

  primaryButtonText: {
    fontSize: 10,
    fontWeight: '900',
    letterSpacing: 1.2,
    color: '#FFFFFF',
  },

  primaryArrow: {
    position: 'absolute',
    right: 18,
    fontSize: 21,
    color: '#FFFFFF',
  },
});