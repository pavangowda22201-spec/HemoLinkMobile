import { ScrollView, StyleSheet, Text, View } from 'react-native';
import BottomNav from '../components/BottomNav';

export default function HistoryScreen() {
  return (
    <View style={styles.container}>
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        <Text style={styles.eyebrow}>REDSYNC</Text>
        <Text style={styles.title}>Donation History</Text>
        <Text style={styles.subtitle}>
          A record of the lives you've helped.
        </Text>

        <View style={styles.summaryCard}>
          <View>
            <Text style={styles.summaryLabel}>TOTAL DONATIONS</Text>
            <Text style={styles.summaryNumber}>4</Text>
          </View>

          <View style={styles.summaryIcon}>
            <Text style={styles.summaryIconText}>♡</Text>
          </View>
        </View>

        <Text style={styles.sectionTitle}>Recent donations</Text>

        <View style={styles.donationCard}>
          <View style={styles.cardTop}>
            <View>
              <Text style={styles.hospitalName}>City Care Hospital</Text>
              <Text style={styles.date}>16 September 2026</Text>
            </View>

            <View style={styles.completedBadge}>
              <Text style={styles.completedText}>COMPLETED</Text>
            </View>
          </View>

          <View style={styles.divider} />

          <View style={styles.detailsRow}>
            <View>
              <Text style={styles.detailLabel}>BLOOD GROUP</Text>
              <Text style={styles.detailValue}>O+</Text>
            </View>

            <View>
              <Text style={styles.detailLabel}>UNITS</Text>
              <Text style={styles.detailValue}>2 units</Text>
            </View>

            <View>
              <Text style={styles.detailLabel}>LOCATION</Text>
              <Text style={styles.detailValue}>Bengaluru</Text>
            </View>
          </View>
        </View>

        <View style={styles.donationCard}>
          <View style={styles.cardTop}>
            <View>
              <Text style={styles.hospitalName}>St. Mary's Medical Center</Text>
              <Text style={styles.date}>22 July 2026</Text>
            </View>

            <View style={styles.completedBadge}>
              <Text style={styles.completedText}>COMPLETED</Text>
            </View>
          </View>

          <View style={styles.divider} />

          <View style={styles.detailsRow}>
            <View>
              <Text style={styles.detailLabel}>BLOOD GROUP</Text>
              <Text style={styles.detailValue}>O+</Text>
            </View>

            <View>
              <Text style={styles.detailLabel}>UNITS</Text>
              <Text style={styles.detailValue}>1 unit</Text>
            </View>

            <View>
              <Text style={styles.detailLabel}>LOCATION</Text>
              <Text style={styles.detailValue}>Bengaluru</Text>
            </View>
          </View>
        </View>

        <View style={styles.donationCard}>
          <View style={styles.cardTop}>
            <View>
              <Text style={styles.hospitalName}>Bangalore Medical Institute</Text>
              <Text style={styles.date}>11 May 2026</Text>
            </View>

            <View style={styles.completedBadge}>
              <Text style={styles.completedText}>COMPLETED</Text>
            </View>
          </View>

          <View style={styles.divider} />

          <View style={styles.detailsRow}>
            <View>
              <Text style={styles.detailLabel}>BLOOD GROUP</Text>
              <Text style={styles.detailValue}>O+</Text>
            </View>

            <View>
              <Text style={styles.detailLabel}>UNITS</Text>
              <Text style={styles.detailValue}>1 unit</Text>
            </View>

            <View>
              <Text style={styles.detailLabel}>LOCATION</Text>
              <Text style={styles.detailValue}>Bengaluru</Text>
            </View>
          </View>
        </View>

        <View style={styles.footerCard}>
          <Text style={styles.footerTitle}>Every donation matters.</Text>
          <Text style={styles.footerText}>
            Your contribution can help someone when they need it most.
          </Text>
        </View>
      </ScrollView>

      <BottomNav activeTab="history" />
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
    paddingTop: 32,
    paddingBottom: 120,
  },

  eyebrow: {
    fontSize: 9,
    fontWeight: '900',
    letterSpacing: 2,
    color: '#C62630',
  },

  title: {
    marginTop: 8,
    fontSize: 30,
    fontWeight: '900',
    color: '#292625',
  },

  subtitle: {
    marginTop: 6,
    fontSize: 12,
    lineHeight: 18,
    color: '#817A76',
  },

  summaryCard: {
    marginTop: 24,
    padding: 20,
    borderRadius: 20,
    backgroundColor: '#C62630',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },

  summaryLabel: {
    fontSize: 9,
    fontWeight: '900',
    letterSpacing: 1.2,
    color: 'rgba(255,255,255,0.75)',
  },

  summaryNumber: {
    marginTop: 3,
    fontSize: 38,
    fontWeight: '900',
    color: '#FFFFFF',
  },

  summaryIcon: {
    width: 52,
    height: 52,
    borderRadius: 26,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(255,255,255,0.16)',
  },

  summaryIconText: {
    fontSize: 27,
    color: '#FFFFFF',
  },

  sectionTitle: {
    marginTop: 28,
    marginBottom: 12,
    fontSize: 16,
    fontWeight: '900',
    color: '#292625',
  },

  donationCard: {
    marginBottom: 12,
    padding: 17,
    borderRadius: 18,
    backgroundColor: '#FFFDFC',
    borderWidth: 1,
    borderColor: '#E3DCD7',
  },

  cardTop: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
  },

  hospitalName: {
    maxWidth: 205,
    fontSize: 15,
    fontWeight: '800',
    color: '#292625',
  },

  date: {
    marginTop: 4,
    fontSize: 10,
    color: '#817A76',
  },

  completedBadge: {
    paddingHorizontal: 8,
    paddingVertical: 5,
    borderRadius: 8,
    backgroundColor: '#F7E4E5',
  },

  completedText: {
    fontSize: 7,
    fontWeight: '900',
    letterSpacing: 0.8,
    color: '#C62630',
  },

  divider: {
    height: 1,
    marginVertical: 15,
    backgroundColor: '#E9E3DF',
  },

  detailsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },

  detailLabel: {
    fontSize: 7,
    fontWeight: '900',
    letterSpacing: 0.8,
    color: '#9A928D',
  },

  detailValue: {
    marginTop: 4,
    fontSize: 12,
    fontWeight: '800',
    color: '#292625',
  },

  footerCard: {
    marginTop: 8,
    padding: 18,
    borderRadius: 18,
    backgroundColor: '#F1E8E4',
  },

  footerTitle: {
    fontSize: 14,
    fontWeight: '900',
    color: '#292625',
  },

  footerText: {
    marginTop: 5,
    fontSize: 11,
    lineHeight: 17,
    color: '#817A76',
  },
});