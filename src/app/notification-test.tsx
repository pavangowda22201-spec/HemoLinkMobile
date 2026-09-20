import { useState } from 'react';
import {
    Alert,
    Pressable,
    StyleSheet,
    Text,
    View,
} from 'react-native';
import {
    sendEmergencyNotification,
    setupNotifications,
} from '../services/notifications';

export default function NotificationTestScreen() {
  const [ready, setReady] = useState(false);

  const enableNotifications = async () => {
    const granted = await setupNotifications();

    setReady(granted);

    Alert.alert(
      granted
        ? 'Notifications enabled'
        : 'Notifications not enabled',
      granted
        ? 'RedSync can now send notifications.'
        : 'Please allow notifications in Android settings.',
    );
  };

  const testNotification = async () => {
    if (!ready) {
      const granted = await setupNotifications();

      if (!granted) {
        Alert.alert(
          'Permission required',
          'Enable notifications first.',
        );
        return;
      }

      setReady(true);
    }

    await sendEmergencyNotification(
      'City Care Hospital',
      'O+',
      'critical',
    );

    Alert.alert(
      'Notification sent',
      'Check the Android notification panel.',
    );
  };

  return (
    <View style={styles.container}>
      <Text style={styles.eyebrow}>REDSYNC</Text>

      <Text style={styles.title}>
        Notification Test
      </Text>

      <Text style={styles.subtitle}>
        This temporary screen verifies Android notification
        delivery before we connect notifications to the real
        emergency-request flow.
      </Text>

      <Pressable
        style={styles.primaryButton}
        onPress={enableNotifications}
      >
        <Text style={styles.primaryText}>
          ENABLE NOTIFICATIONS
        </Text>
      </Pressable>

      <Pressable
        style={styles.secondaryButton}
        onPress={testNotification}
      >
        <Text style={styles.secondaryText}>
          SEND TEST NOTIFICATION
        </Text>
      </Pressable>

      <Text style={styles.status}>
        Status: {ready ? 'READY' : 'NOT ENABLED'}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F7F4F0',
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 28,
  },

  eyebrow: {
    fontSize: 10,
    fontWeight: '900',
    letterSpacing: 3,
    color: '#C62630',
  },

  title: {
    marginTop: 10,
    fontSize: 27,
    fontWeight: '900',
    color: '#211F1E',
    textAlign: 'center',
  },

  subtitle: {
    marginTop: 12,
    fontSize: 12,
    lineHeight: 19,
    color: '#817A75',
    textAlign: 'center',
  },

  primaryButton: {
    width: '100%',
    marginTop: 30,
    paddingVertical: 16,
    borderRadius: 15,
    backgroundColor: '#C62630',
    alignItems: 'center',
  },

  primaryText: {
    fontSize: 11,
    fontWeight: '900',
    letterSpacing: 0.8,
    color: '#FFFFFF',
  },

  secondaryButton: {
    width: '100%',
    marginTop: 12,
    paddingVertical: 16,
    borderRadius: 15,
    backgroundColor: '#FBECEE',
    borderWidth: 1,
    borderColor: '#E8C8CC',
    alignItems: 'center',
  },

  secondaryText: {
    fontSize: 11,
    fontWeight: '900',
    letterSpacing: 0.8,
    color: '#C62630',
  },

  status: {
    marginTop: 20,
    fontSize: 10,
    fontWeight: '800',
    letterSpacing: 1,
    color: '#817A75',
  },
});