import AsyncStorage from '@react-native-async-storage/async-storage';
import { router } from 'expo-router';
import { useEffect, useRef } from 'react';
import {
  Animated,
  Easing,
  StyleSheet,
  Text,
  View,
} from 'react-native';

export default function SplashScreen() {
  const fade = useRef(new Animated.Value(0)).current;
  const scale = useRef(new Animated.Value(0.9)).current;
  const pulse = useRef(new Animated.Value(0)).current;
  const rotate = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.parallel([
      Animated.timing(fade, {
        toValue: 1,
        duration: 700,
        easing: Easing.out(Easing.ease),
        useNativeDriver: true,
      }),
      Animated.spring(scale, {
        toValue: 1,
        friction: 7,
        tension: 55,
        useNativeDriver: true,
      }),
    ]).start();

    const pulseAnimation = Animated.loop(
      Animated.sequence([
        Animated.timing(pulse, {
          toValue: 1,
          duration: 900,
          easing: Easing.inOut(Easing.ease),
          useNativeDriver: true,
        }),
        Animated.timing(pulse, {
          toValue: 0,
          duration: 900,
          easing: Easing.inOut(Easing.ease),
          useNativeDriver: true,
        }),
      ]),
    );

    const rotateAnimation = Animated.loop(
      Animated.timing(rotate, {
        toValue: 1,
        duration: 2400,
        easing: Easing.linear,
        useNativeDriver: true,
      }),
    );

    pulseAnimation.start();
    rotateAnimation.start();

    const checkSession = async () => {
      try {
        const token = await AsyncStorage.getItem('hemolink_access_token');

        if (token) {
          router.replace('/home');
        } else {
          router.replace('/explore');
        }
      } catch {
        router.replace('/explore');
      }
    };

    const timer = setTimeout(() => {
      checkSession();
    }, 3000);

    return () => {
      clearTimeout(timer);
      pulseAnimation.stop();
      rotateAnimation.stop();
    };
  }, [fade, scale, pulse, rotate]);

  const pulseScale = pulse.interpolate({
    inputRange: [0, 1],
    outputRange: [1, 1.08],
  });

  const pulseOpacity = pulse.interpolate({
    inputRange: [0, 1],
    outputRange: [0.45, 0.9],
  });

  const rotation = rotate.interpolate({
    inputRange: [0, 1],
    outputRange: ['0deg', '360deg'],
  });

  return (
    <View style={styles.container}>
      <View style={styles.topAccent} />

      <Animated.View
        style={[
          styles.content,
          {
            opacity: fade,
            transform: [{ scale }],
          },
        ]}
      >
        <View style={styles.logoOuter}>
          <View style={styles.logoInner}>
            <View style={styles.drop} />
          </View>
        </View>

        <Text style={styles.brand}>HEMOLINK</Text>

        <Text style={styles.tagline}>
          Connecting donors to urgent needs.
        </Text>

        <View style={styles.loaderContainer}>
          <Animated.View
            style={[
              styles.loaderPulse,
              {
                opacity: pulseOpacity,
                transform: [{ scale: pulseScale }],
              },
            ]}
          />

          <Animated.View
            style={[
              styles.loaderRing,
              {
                transform: [{ rotate: rotation }],
              },
            ]}
          >
            <View style={styles.loaderDot} />
          </Animated.View>

          <View style={styles.loaderCore} />
        </View>
      </Animated.View>

      <View style={styles.footer}>
        <Text style={styles.footerBrand}>HEMOLINK</Text>
        <Text style={styles.footerText}>
          DONOR RESPONSE NETWORK
        </Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F7F5F2',
    alignItems: 'center',
    justifyContent: 'center',
  },

  topAccent: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    height: 5,
    backgroundColor: '#9B1C2E',
  },

  content: {
    alignItems: 'center',
    width: '100%',
    paddingHorizontal: 32,
  },

  logoOuter: {
    width: 116,
    height: 116,
    borderRadius: 58,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#E8E2DD',
    shadowColor: '#3D2528',
    shadowOpacity: 0.10,
    shadowRadius: 18,
    shadowOffset: { width: 0, height: 8 },
    elevation: 6,
  },

  logoInner: {
    width: 72,
    height: 72,
    borderRadius: 36,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#FBECEF',
  },

  drop: {
    width: 28,
    height: 39,
    borderRadius: 19,
    backgroundColor: '#9B1C2E',
    transform: [{ rotate: '45deg' }],
  },

  brand: {
    marginTop: 26,
    fontSize: 31,
    fontWeight: '800',
    letterSpacing: 4,
    color: '#21191A',
  },

  tagline: {
    marginTop: 10,
    fontSize: 14,
    color: '#756A69',
    textAlign: 'center',
  },

  loaderContainer: {
    width: 46,
    height: 46,
    marginTop: 28,
    alignItems: 'center',
    justifyContent: 'center',
  },

  loaderPulse: {
    position: 'absolute',
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: '#9B1C2E',
  },

  loaderRing: {
    position: 'absolute',
    width: 34,
    height: 34,
    borderRadius: 17,
    borderWidth: 2,
    borderColor: '#9B1C2E',
    borderTopColor: 'transparent',
    borderRightColor: 'transparent',
  },

  loaderDot: {
    position: 'absolute',
    width: 5,
    height: 5,
    borderRadius: 2.5,
    backgroundColor: '#9B1C2E',
    top: -3.5,
    left: 12.5,
  },

  loaderCore: {
    width: 9,
    height: 9,
    borderRadius: 4.5,
    backgroundColor: '#9B1C2E',
  },

  footer: {
    position: 'absolute',
    bottom: 30,
    alignItems: 'center',
  },

  footerBrand: {
    fontSize: 9,
    fontWeight: '800',
    letterSpacing: 2.5,
    color: '#9B1C2E',
  },

  footerText: {
    marginTop: 5,
    fontSize: 7,
    fontWeight: '700',
    letterSpacing: 1.4,
    color: '#9A8E8B',
  },
});