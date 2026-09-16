import { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
export default function ActiveRequestScreen() {
      const [currentStep, setCurrentStep] = useState(1);
  return (
    <View style={styles.container}>
      <View style={styles.content}>
        <Text style={styles.eyebrow}>ACTIVE DONATION</Text>

        <Text style={styles.title}>You're helping.</Text>

        <Text style={styles.subtitle}>
          Your response has been accepted by the hospital.
        </Text>

        <View style={styles.statusCard}>
          <View style={styles.statusIcon}>
            <Text style={styles.statusIconText}>✓</Text>
          </View>

          <Text style={styles.statusLabel}>CURRENT STATUS</Text>

          <Text style={styles.statusTitle}>Accepted</Text>

          <Text style={styles.statusText}>
            Your response has been sent to City Care Hospital.
          </Text>
        </View>

        <View style={styles.hospitalCard}>
          <Text style={styles.label}>DESTINATION</Text>

          <Text style={styles.hospitalName}>
            City Care Hospital
          </Text>

          <Text style={styles.location}>Bengaluru • 2.4 km away</Text>
        </View>

        <View style={styles.progressCard}>
          <Text style={styles.progressTitle}>Donation journey</Text>

          <View style={styles.step}>
            <View style={styles.stepCircleActive}>
              <Text style={styles.stepCheck}>✓</Text>
            </View>

            <View>
              <Text style={styles.stepTitleActive}>Accepted</Text>
              <Text style={styles.stepText}>Hospital notified</Text>
            </View>
          </View>

          <View style={styles.line} />

          <View style={styles.step}>
           <View
  style={
    currentStep >= 2
      ? styles.stepCircleActive
      : styles.stepCircle
  }
>
  <Text
    style={
      currentStep >= 2
        ? styles.stepCheck
        : styles.stepNumber
    }
  >
    {currentStep >= 2 ? '✓' : '2'}
  </Text>
</View>

            <View>
              <Text
  style={
    currentStep >= 2
      ? styles.stepTitleActive
      : styles.stepTitle
  }
>
  On the way
</Text>
              <Text style={styles.stepText}>Start your journey</Text>
            </View>
          </View>

          <View style={styles.line} />

         <View style={styles.step}>
  <View
    style={
      currentStep >= 3
        ? styles.stepCircleActive
        : styles.stepCircle
    }
  >
    <Text
      style={
        currentStep >= 3
          ? styles.stepCheck
          : styles.stepNumber
      }
    >
      {currentStep >= 3 ? '✓' : '3'}
    </Text>
  </View>

  <View>
    <Text
      style={
        currentStep >= 3
          ? styles.stepTitleActive
          : styles.stepTitle
      }
    >
      Arrived
    </Text>
    <Text style={styles.stepText}>Reach the hospital</Text>
  </View>
</View>

          <View style={styles.line} />

          <View style={styles.step}>
  <View
    style={
      currentStep >= 4
        ? styles.stepCircleActive
        : styles.stepCircle
    }
  >
    <Text
      style={
        currentStep >= 4
          ? styles.stepCheck
          : styles.stepNumber
      }
    >
      {currentStep >= 4 ? '✓' : '4'}
    </Text>
  </View>

  <View>
    <Text
      style={
        currentStep >= 4
          ? styles.stepTitleActive
          : styles.stepTitle
      }
    >
      Completed
    </Text>
    <Text style={styles.stepText}>Donation confirmed</Text>
  </View>
</View>
          <Pressable
  style={{
    marginTop: 18,
    paddingVertical: 14,
    borderRadius: 14,
    backgroundColor: '#C62630',
    alignItems: 'center',
    flexDirection: 'row',
    justifyContent: 'center',
    gap: 8,
  }}
  onPress={() => {
  if (currentStep < 4) {
    setCurrentStep(currentStep + 1);
  }
}}
>
  <Text
    style={{
      color: '#FFFFFF',
      fontSize: 12,
      fontWeight: '900',
      letterSpacing: 0.5,
    }}
  >
   {currentStep === 1 && 'START JOURNEY'}
{currentStep === 2 && "I'VE ARRIVED"}
{currentStep === 3 && 'CONFIRM DONATION'}
{currentStep >= 4 && 'DONATION COMPLETED'}
  </Text>

  <Text
    style={{
      color: '#FFFFFF',
      fontSize: 18,
      fontWeight: '700',
    }}
  >
    →
  </Text>
</Pressable>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F8F5F1',
  },

  content: {
    flex: 1,
    paddingHorizontal: 24,
    paddingTop: 65,
  },

  eyebrow: {
    fontSize: 9,
    fontWeight: '900',
    letterSpacing: 1.8,
    color: '#C62630',
  },

  title: {
    marginTop: 10,
    fontSize: 32,
    lineHeight: 39,
    fontWeight: '800',
    color: '#211F1E',
  },

  subtitle: {
    marginTop: 9,
    fontSize: 14,
    lineHeight: 21,
    color: '#756F6B',
  },

  statusCard: {
    marginTop: 28,
    padding: 20,
    borderRadius: 21,
    backgroundColor: '#C62630',
  },

  statusIcon: {
    width: 42,
    height: 42,
    borderRadius: 21,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#FFFFFF',
  },

  statusIconText: {
    fontSize: 22,
    fontWeight: '800',
    color: '#C62630',
  },

  statusLabel: {
    marginTop: 17,
    fontSize: 8,
    fontWeight: '900',
    letterSpacing: 1.2,
    color: 'rgba(255,255,255,0.72)',
  },

  statusTitle: {
    marginTop: 4,
    fontSize: 23,
    fontWeight: '800',
    color: '#FFFFFF',
  },

  statusText: {
    marginTop: 5,
    fontSize: 11,
    lineHeight: 17,
    color: 'rgba(255,255,255,0.82)',
  },

  hospitalCard: {
    marginTop: 14,
    padding: 17,
    borderRadius: 18,
    backgroundColor: '#FFFDFC',
    borderWidth: 1,
    borderColor: '#E3DCD7',
  },

  label: {
    fontSize: 8,
    fontWeight: '900',
    letterSpacing: 1.1,
    color: '#9A928D',
  },

  hospitalName: {
    marginTop: 6,
    fontSize: 16,
    fontWeight: '800',
    color: '#292625',
  },

  location: {
    marginTop: 4,
    fontSize: 11,
    color: '#817A76',
  },

  progressCard: {
    marginTop: 14,
    padding: 18,
    borderRadius: 19,
    backgroundColor: '#FFFDFC',
    borderWidth: 1,
    borderColor: '#E3DCD7',
  },

  progressTitle: {
    marginBottom: 16,
    fontSize: 14,
    fontWeight: '800',
    color: '#292625',
  },

  step: {
    flexDirection: 'row',
    alignItems: 'center',
  },

  stepCircleActive: {
    width: 30,
    height: 30,
    borderRadius: 15,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#C62630',
  },

  stepCheck: {
    fontSize: 15,
    fontWeight: '900',
    color: '#FFFFFF',
  },

  stepCircle: {
    width: 30,
    height: 30,
    borderRadius: 15,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#EEE9E5',
    borderWidth: 1,
    borderColor: '#DED7D2',
  },

  stepNumber: {
    fontSize: 10,
    fontWeight: '800',
    color: '#817A76',
  },

  stepTitleActive: {
    marginLeft: 12,
    fontSize: 12,
    fontWeight: '800',
    color: '#C62630',
  },

  stepTitle: {
    marginLeft: 12,
    fontSize: 12,
    fontWeight: '800',
    color: '#393432',
  },

  stepText: {
    marginLeft: 12,
    marginTop: 2,
    fontSize: 10,
    color: '#8A827D',
  },

  line: {
    width: 1,
    height: 17,
    marginLeft: 14,
    backgroundColor: '#DED7D2',
  },
});