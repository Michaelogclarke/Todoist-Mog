import { Link, Stack } from 'expo-router';
import { StyleSheet, Text, View } from 'react-native';

export default function NotFound() {
  return (
    <>
      <Stack.Screen options={{ title: 'Not found' }} />
      <View style={styles.container}>
        <Text style={styles.title}>Page not found</Text>
        <Text style={styles.body}>The requested route does not exist.</Text>
        <Link href="/tasks" style={styles.link}>
          Go to tasks
        </Link>
      </View>
    </>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#08101b',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 24,
  },
  title: { color: '#f8fafc', fontSize: 28, fontWeight: '800' },
  body: { color: '#94a3b8', marginTop: 8, marginBottom: 20, textAlign: 'center' },
  link: { color: '#7dd3fc', fontSize: 16, fontWeight: '700' },
});
