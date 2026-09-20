import * as Notifications from 'expo-notifications';
import { Platform } from 'react-native';

Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowBanner: true,
    shouldShowList: true,
    shouldPlaySound: true,
    shouldSetBadge: true,
  }),
});

export async function setupNotifications() {
  if (Platform.OS === 'android') {
    await Notifications.setNotificationChannelAsync('redsync-emergency', {
      name: 'RedSync Emergency Alerts',
      importance: Notifications.AndroidImportance.MAX,
      vibrationPattern: [0, 250, 150, 250],
      sound: 'default',
      lockscreenVisibility:
        Notifications.AndroidNotificationVisibility.PUBLIC,
    });
  }

  const permissions =
    await Notifications.getPermissionsAsync();

  if (permissions.status !== 'granted') {
    const requested =
      await Notifications.requestPermissionsAsync();

    return requested.status === 'granted';
  }

  return true;
}

export async function sendEmergencyNotification(
  hospitalName: string,
  bloodGroup: string,
  urgency: string,
) {
  await Notifications.scheduleNotificationAsync({
    content: {
      title: '🚨 RedSync Emergency Request',
      body: `${hospitalName} needs ${bloodGroup} blood. ${urgency.toUpperCase()} response requested.`,
      sound: 'default',
      data: {
        type: 'emergency_request',
      },
    },
    trigger: null,
  });
}

export async function sendStatusNotification(
  title: string,
  body: string,
) {
  await Notifications.scheduleNotificationAsync({
    content: {
      title,
      body,
      sound: 'default',
      data: {
        type: 'donation_status',
      },
    },
    trigger: null,
  });
}