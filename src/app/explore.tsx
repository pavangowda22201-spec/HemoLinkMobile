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
            <Text style={styles.featureText}>Find nearby{'\n'}requests</Text>
          </View>

          <View style={styles.divider} />

          <View style={styles.feature}>
            <Text style={styles.featureNumber}>02</Text>
            <Text style={styles.featureText}>Respond when{'\n'}you can help</Text>
          </View>

          <View style={styles.divider} />

          <View style={styles.feature}>
            <Text style={styles.featureNumber}>03</Text>
            <Text style={styles.featureText}>Help save{'\n'}a life</Text>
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
          HEMOLINK • DONOR MOBILE
        </Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#071114',
    paddingHorizontal: 24,
  },

  topGlow: {
    position: 'absolute',
    width: 260,
    height: 260,
    borderRadius: 130,
    backgroundColor: 'rgba(40, 214, 188, 0.07)',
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
    backgroundColor: '#0C1C20',
    borderWidth: 1,
    borderColor: '#173438',
  },

  badgeDot: {
    width: 7,
    height: 7,
    borderRadius: 4,
    backgroundColor: '#28D6BC',
    marginRight: 8,
  },

  badgeText: {
    fontSize: 9,
    fontWeight: '800',
    letterSpacing: 1.2,
    color: '#A8C4C0',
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
    backgroundColor: '#0C1C20',
    borderWidth: 1,
    borderColor: '#1B3A3D',
  },

  drop: {
    width: 28,
    height: 37,
    borderRadius: 20,
    backgroundColor: '#28D6BC',
    transform: [{ rotate: '45deg' }],
  },

  title: {
    fontSize: 39,
    lineHeight: 45,
    fontWeight: '800',
    color: '#F3FAF8',
    letterSpacing: -1,
  },

  titleAccent: {
    color: '#28D6BC',
  },

  description: {
    marginTop: 18,
    fontSize: 15,
    lineHeight: 23,
    color: '#92AAA7',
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
    color: '#28D6BC',
    marginBottom: 7,
  },

  featureText: {
    fontSize: 11,
    lineHeight: 16,
    fontWeight: '600',
    color: '#AFC1BE',
  },

  divider: {
    width: 1,
    height: 34,
    backgroundColor: '#1A3033',
    marginHorizontal: 10,
  },

  bottomSection: {
    paddingBottom: 28,
  },

  button: {
    height: 58,
    borderRadius: 18,
    backgroundColor: '#28D6BC',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 20,
  },

  buttonPressed: {
    opacity: 0.8,
  },

  buttonText: {
    fontSize: 13,
    fontWeight: '900',
    letterSpacing: 1.5,
    color: '#061012',
  },

  arrow: {
    position: 'absolute',
    right: 20,
    fontSize: 25,
    fontWeight: '500',
    color: '#061012',
  },

  footer: {
    marginTop: 14,
    textAlign: 'center',
    fontSize: 8,
    fontWeight: '700',
    letterSpacing: 2,
    color: '#4E6865',
  },
});