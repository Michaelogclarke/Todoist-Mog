import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider } from 'react-native-safe-area-context';

import { TaskProvider } from '@/context/TaskContext';

export default function RootLayout() {
  return (
    <SafeAreaProvider>
      <TaskProvider>
        <StatusBar style="light" />
        <Stack screenOptions={{ headerShown: false }} />
      </TaskProvider>
    </SafeAreaProvider>
  );
}
