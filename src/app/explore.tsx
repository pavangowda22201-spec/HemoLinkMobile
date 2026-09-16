import { router } from 'expo-router';
import { Pressable, StyleSheet, Text, View } from 'react-native';

export default function WelcomeScreen() {
  return (
    <View style={styles.container}>
      <View style={styles.topGlow} />

      <View style={styles.content}>
        <View style={styles.badge}>
          <View style={styles.badgeDot} />
          <Text style={styles.badgeText}>BLOOD RESPONSE NETWORK</Text>
        </View>

        <View style={styles.iconContainer}>
          <View style={styles.iconCircle}>
            <View style={styles.drop} />
          </View>
        </View>

        <Text style={styles.title}>
          Every donor
          {'\n'}
          can make a
          <Text style={styles.titleAccent}> difference.</Text>
        </Text>

        <Text style={styles.description}>
          RedSync connects blood donors with people who need help,
          making urgent blood matching faster and simpler.
        </Text>

        <View style={styles.featureRow}>
          <View style={styles.feature}>
            <Text style={styles.featureNumber}>01</Text>
            <Text style={styles.featureText}>
              Find nearby{'\n'}requests
            </Text>
          </View>

          <View style={styles.divider} />

          <View style={styles.feature}>
            <Text style={styles.featureNumber}>02</Text>
            <Text style={styles.featureText}>
              Respond when{'\n'}you can help
            </Text>
          </View>

          <View style={styles.divider} />

          <View style={styles.feature}>
            <Text style={styles.featureNumber}>03</Text>
            <Text style={styles.featureText}>
              Help save{'\n'}a life
            </Text>
          </View>
        </View>
      </View>

      <View style={styles.bottomSection}>
        <Pressable
          style={({ pressed }) => [
            styles.button,
            pressed && styles.buttonPressed,
          ]}
          onPress={() => router.push('/login')}
        >
          <Text style={styles.buttonText}>GET STARTED</Text>
          <Text style={styles.arrow}>→</Text>
        </Pressable>

        <Text style={styles.footer}>
          REDSYNC • DONOR MOBILE
        </Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F8F5F1',
    paddingHorizontal: 24,
  },

  topGlow: {
    position: 'absolute',
    width: 260,
    height: 260,
    borderRadius: 130,
    backgroundColor: 'rgba(198, 38, 48, 0.055)',
    top: -120,
    right: -80,
  },

  content: {
    flex: 1,
    justifyContent: 'center',
  },

  badge: {
    alignSelf: 'flex-start',
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 20,
    backgroundColor: '#FFFDFC',
    borderWidth: 1,
    borderColor: '#E5DEDA',
  },

  badgeDot: {
    width: 7,
    height: 7,
    borderRadius: 4,
    backgroundColor: '#C62630',
    marginRight: 8,
  },

  badgeText: {
    fontSize: 9,
    fontWeight: '800',
    letterSpacing: 1.2,
    color: '#77706C',
  },

  iconContainer: {
    marginTop: 34,
    marginBottom: 28,
  },

  iconCircle: {
    width: 82,
    height: 82,
    borderRadius: 41,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#FFFDFC',
    borderWidth: 1,
    borderColor: '#E5DEDA',
  },

  drop: {
    width: 28,
    height: 37,
    borderRadius: 20,
    backgroundColor: '#C62630',
    transform: [{ rotate: '45deg' }],
  },

  title: {
    fontSize: 39,
    lineHeight: 45,
    fontWeight: '800',
    color: '#211F1E',
    letterSpacing: -1,
  },

  titleAccent: {
    color: '#C62630',
  },

  description: {
    marginTop: 18,
    fontSize: 15,
    lineHeight: 23,
    color: '#756F6B',
    maxWidth: 340,
  },

  featureRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 34,
  },

  feature: {
    flex: 1,
  },

  featureNumber: {
    fontSize: 11,
    fontWeight: '800',
    letterSpacing: 1,
    color: '#C62630',
    marginBottom: 7,
  },

  featureText: {
    fontSize: 11,
    lineHeight: 16,
    fontWeight: '600',
    color: '#625C58',
  },

  divider: {
    width: 1,
    height: 34,
    backgroundColor: '#DED7D2',
    marginHorizontal: 10,
  },

  bottomSection: {
    paddingBottom: 28,
  },

  button: {
    height: 58,
    borderRadius: 18,
    backgroundColor: '#C62630',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 20,
  },

  buttonPressed: {
    opacity: 0.82,
  },

  buttonText: {
    fontSize: 13,
    fontWeight: '900',
    letterSpacing: 1.5,
    color: '#FFFFFF',
  },

  arrow: {
    position: 'absolute',
    right: 20,
    fontSize: 25,
    fontWeight: '500',
    color: '#FFFFFF',
  },

  footer: {
    marginTop: 14,
    textAlign: 'center',
    fontSize: 8,
    fontWeight: '700',
    letterSpacing: 2,
    color: '#A39B96',
  },
});