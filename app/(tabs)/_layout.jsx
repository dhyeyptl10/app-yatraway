import { Tabs } from 'expo-router';
import { Platform, View, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import { COLORS, SHADOW } from '../../constants/theme';

function TabIcon({ name, focused, color, isSOS }) {
  if (isSOS) {
    return (
      <View style={[styles.sosTabBtn, focused && styles.sosTabBtnActive]}>
        <Ionicons name={focused ? 'shield' : 'shield-outline'} size={22} color="#FFFFFF" />
      </View>
    );
  }
  return <Ionicons name={name} size={22} color={color} />;
}

export default function TabsLayout() {
  const triggerHaptic = () => {
    if (Platform.OS !== 'web') {
      Haptics.selectionAsync().catch(() => {});
    }
  };

  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: COLORS.primary,
        tabBarInactiveTintColor: COLORS.text3,
        tabBarShowLabel: true,
        tabBarLabelStyle: {
          fontSize: 11,
          fontWeight: '600',
          marginBottom: Platform.OS === 'ios' ? 0 : 4,
        },
        tabBarStyle: {
          backgroundColor: COLORS.bgCard,
          borderTopColor: COLORS.border,
          borderTopWidth: 1,
          height: Platform.OS === 'ios' ? 86 : 66,
          paddingTop: 6,
          ...SHADOW.md,
        },
      }}
    >
      <Tabs.Screen
        name="index"
        listeners={{ tabPress: triggerHaptic }}
        options={{
          title: 'Home',
          tabBarIcon: ({ focused, color }) => (
            <TabIcon name={focused ? 'home' : 'home-outline'} focused={focused} color={color} />
          ),
        }}
      />
      <Tabs.Screen
        name="explore"
        listeners={{ tabPress: triggerHaptic }}
        options={{
          title: 'Explore',
          tabBarIcon: ({ focused, color }) => (
            <TabIcon name={focused ? 'compass' : 'compass-outline'} focused={focused} color={color} />
          ),
        }}
      />
      <Tabs.Screen
        name="trips"
        listeners={{ tabPress: triggerHaptic }}
        options={{
          title: 'Trips',
          tabBarIcon: ({ focused, color }) => (
            <TabIcon name={focused ? 'airplane' : 'airplane-outline'} focused={focused} color={color} />
          ),
        }}
      />
      <Tabs.Screen
        name="emergency"
        listeners={{
          tabPress: () => {
            if (Platform.OS !== 'web') {
              Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium).catch(() => {});
            }
          },
        }}
        options={{
          title: 'SOS',
          tabBarActiveTintColor: COLORS.red,
          tabBarIcon: ({ focused, color }) => (
            <TabIcon focused={focused} color={color} isSOS />
          ),
        }}
      />
      <Tabs.Screen
        name="profile"
        listeners={{ tabPress: triggerHaptic }}
        options={{
          title: 'Profile',
          tabBarIcon: ({ focused, color }) => (
            <TabIcon name={focused ? 'person' : 'person-outline'} focused={focused} color={color} />
          ),
        }}
      />
    </Tabs>
  );
}

const styles = StyleSheet.create({
  sosTabBtn: {
    width: 42,
    height: 42,
    borderRadius: 21,
    backgroundColor: COLORS.red,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 10,
    ...SHADOW.md,
  },
  sosTabBtnActive: {
    backgroundColor: '#DC2626',
    transform: [{ scale: 1.08 }],
  },
});
