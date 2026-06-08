import { Tabs } from 'expo-router';
import { ClipboardList, Gauge, Timer } from 'lucide-react-native';

import { TabBar } from '@/components/UI';

export default function TabsLayout() {
  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarShowLabel: true,
        tabBarStyle: TabBar.tabBar,
        tabBarActiveTintColor: '#7dd3fc',
        tabBarInactiveTintColor: '#64748b',
      }}
    >
      <Tabs.Screen
        name="tasks"
        options={{
          title: 'Tasks',
          tabBarIcon: ({ color, size }) => <ClipboardList color={color} size={size} />,
        }}
      />
      <Tabs.Screen
        name="timer"
        options={{
          title: 'Timer',
          tabBarIcon: ({ color, size }) => <Timer color={color} size={size} />,
        }}
      />
      <Tabs.Screen
        name="dashboard"
        options={{
          title: 'Dashboard',
          tabBarIcon: ({ color, size }) => <Gauge color={color} size={size} />,
        }}
      />
    </Tabs>
  );
}
