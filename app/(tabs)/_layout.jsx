import { Tabs } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { C } from '../../src/theme';
import { useT } from '../../src/i18n';

const icon = (name) => ({ color, size }) => <Ionicons name={name} size={size} color={color} />;

export default function TabsLayout() {
  const t = useT();
  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: C.green,
        tabBarInactiveTintColor: '#5F6F66',
        tabBarStyle: { height: 64, paddingBottom: 8, paddingTop: 6, borderTopColor: C.line },
        tabBarLabelStyle: { fontSize: 11, fontWeight: '600' },
      }}
    >
      <Tabs.Screen name="home" options={{ title: t('tab_home'), tabBarIcon: icon('home-outline') }} />
      <Tabs.Screen name="recipes" options={{ title: t('tab_recipes'), tabBarIcon: icon('restaurant-outline') }} />
      <Tabs.Screen name="ai" options={{ title: t('tab_ai'), tabBarIcon: icon('sparkles') }} />
      <Tabs.Screen name="trainer" options={{ title: t('tab_trainer'), tabBarIcon: icon('barbell-outline') }} />
    </Tabs>
  );
}
