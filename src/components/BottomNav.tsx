import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { Pressable, StyleSheet, Text, View } from 'react-native';

type Tab = 'home' | 'requests' | 'history' | 'profile';

type BottomNavProps = {
  activeTab: Tab;
};

const tabs: {
  key: Tab;
  label: string;
  icon: keyof typeof Ionicons.glyphMap;
  activeIcon: keyof typeof Ionicons.glyphMap;
  route: '/home' | '/requests' | '/history' | '/profile';
}[] = [
  {
    key: 'home',
    label: 'Home',
    icon: 'home-outline',
    activeIcon: 'home',
    route: '/home',
  },
  {
    key: 'requests',
    label: 'Requests',
    icon: 'pulse-outline',
    activeIcon: 'pulse',
    route: '/requests',
  },
  {
    key: 'history',
    label: 'History',
    icon: 'time-outline',
    activeIcon: 'time',
    route: '/history',
  },
  {
    key: 'profile',
    label: 'Profile',
    icon: 'person-outline',
    activeIcon: 'person',
    route: '/profile',
  },
];

export default function BottomNav({ activeTab }: BottomNavProps) {
  return (
    <View style={styles.wrapper}>
      <View style={styles.nav}>
        {tabs.map((tab) => {
          const active = tab.key === activeTab;

          return (
            <Pressable
              key={tab.key}
              accessibilityRole="button"
              accessibilityLabel={tab.label}
              onPress={() => {
                if (!active) {
                  router.replace(tab.route);
                }
              }}
              style={({ pressed }) => [
                styles.tab,
                pressed && styles.tabPressed,
              ]}
            >
              <View style={[styles.iconWrap, active && styles.iconWrapActive]}>
                <Ionicons
                  name={active ? tab.activeIcon : tab.icon}
                  size={20}
                  color={active ? '#C62630' : '#817A76'}
                />
              </View>

              <Text style={[styles.label, active && styles.labelActive]}>
                {tab.label}
              </Text>

              {active && <View style={styles.activeDot} />}
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    paddingHorizontal: 16,
    paddingBottom: 12,
  },

  nav: {
    height: 68,
    borderRadius: 24,
    paddingHorizontal: 8,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-around',
    backgroundColor: '#FFFDFC',
    borderWidth: 1,
    borderColor: '#E7E0DB',
    shadowColor: '#211F1E',
    shadowOffset: {
      width: 0,
      height: 8,
    },
    shadowOpacity: 0.08,
    shadowRadius: 18,
    elevation: 8,
  },

  tab: {
    minWidth: 68,
    height: 58,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 18,
  },

  tabPressed: {
    opacity: 0.65,
    transform: [{ scale: 0.96 }],
  },

  iconWrap: {
    width: 32,
    height: 28,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 12,
  },

  iconWrapActive: {
    backgroundColor: '#F9E8E9',
  },

  label: {
    marginTop: 2,
    fontSize: 9,
    fontWeight: '700',
    color: '#817A76',
  },

  labelActive: {
    color: '#C62630',
    fontWeight: '900',
  },

  activeDot: {
    width: 4,
    height: 4,
    marginTop: 3,
    borderRadius: 2,
    backgroundColor: '#C62630',
  },
});