import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { Clock3, DollarSign, History, TimerReset } from 'lucide-react-native';
import { Stack } from 'expo-router';

import { Card, Chip, Screen, SectionTitle, StatCard } from '@/components/UI';
import { useTaskStore } from '@/context/TaskContext';
import { formatCurrency, formatDateTimeShort, formatDurationHours, startOfLocalWeek, isSameLocalDay } from '@/lib/format';

export default function DashboardScreen() {
  const { sessions, hydrated } = useTaskStore();
  const now = new Date();
  const todaySessions = sessions.filter((session) => isSameLocalDay(new Date(session.endedAt), now));
  const weekStart = startOfLocalWeek(now);
  const weekSessions = sessions.filter((session) => session.endedAt >= weekStart.getTime());

  const totalTodayMinutes = todaySessions.reduce((sum, session) => sum + session.durationMinutes, 0);
  const totalWeekMinutes = weekSessions.reduce((sum, session) => sum + session.durationMinutes, 0);
  const totalEarnings = sessions.reduce((sum, session) => sum + session.earnings, 0);

  const sortedSessions = [...sessions].sort((a, b) => b.endedAt - a.endedAt);

  return (
    <>
      <Stack.Screen options={{ title: 'Dashboard' }} />
      <Screen>
        <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
          <View style={styles.hero}>
            <Text style={styles.kicker}>Analytics</Text>
            <Text style={styles.title}>Billable summary</Text>
            <Text style={styles.subtitle}>Track hours worked and money earned from completed or stopped work sessions.</Text>
          </View>

          <View style={styles.statsGrid}>
            <StatCard icon={<Clock3 size={18} color="#7dd3fc" />} label="Today" value={formatDurationHours(totalTodayMinutes)} />
            <StatCard icon={<TimerReset size={18} color="#86efac" />} label="This week" value={formatDurationHours(totalWeekMinutes)} />
            <StatCard icon={<DollarSign size={18} color="#facc15" />} label="Earnings" value={formatCurrency(totalEarnings)} />
          </View>

          {!hydrated ? (
            <Card>
              <Text style={styles.emptyText}>Restoring session history...</Text>
            </Card>
          ) : null}

          <Card>
            <View style={styles.summaryHeader}>
              <Text style={styles.summaryTitle}>Performance</Text>
              <Chip label={`${sessions.length} sessions`} tone="accent" />
            </View>
            <Text style={styles.summaryCopy}>
              {formatDurationHours(totalWeekMinutes)} logged this week with {formatCurrency(totalEarnings)} accumulated across all sessions.
            </Text>
          </Card>

          <SectionTitle title="Session history" subtitle="Completed work sessions in reverse chronological order" />
          {sortedSessions.length === 0 ? (
            <Card>
              <Text style={styles.emptyText}>No sessions have been logged yet. Start a task to build history.</Text>
            </Card>
          ) : (
            sortedSessions.map((session) => (
              <Card key={session.id}>
                <View style={styles.sessionRow}>
                  <View style={styles.sessionHeading}>
                    <Text style={styles.sessionTitle}>{session.taskTitle}</Text>
                    <Text style={styles.sessionMeta}>
                      {session.project} · {formatDateTimeShort(session.endedAt)}
                    </Text>
                  </View>
                  <Chip label={session.source === 'auto' ? 'Auto' : 'Manual'} tone={session.source === 'auto' ? 'success' : 'accent'} />
                </View>
                <View style={styles.sessionStats}>
                  <Text style={styles.sessionStat}>{session.durationMinutes.toFixed(1)} min</Text>
                  <Text style={styles.sessionStat}>{formatCurrency(session.earnings)}</Text>
                  <Text style={styles.sessionStat}>{formatCurrency(session.hourlyRate)}/hr</Text>
                </View>
              </Card>
            ))
          )}
        </ScrollView>
      </Screen>
    </>
  );
}

const styles = StyleSheet.create({
  scrollContent: { paddingBottom: 28, gap: 14 },
  hero: { gap: 8 },
  kicker: { color: '#7dd3fc', textTransform: 'uppercase', letterSpacing: 1.2, fontSize: 12, fontWeight: '700' },
  title: { color: '#f8fafc', fontSize: 32, fontWeight: '800' },
  subtitle: { color: '#94a3b8', lineHeight: 20 },
  statsGrid: { gap: 12 },
  summaryHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  summaryTitle: { color: '#f8fafc', fontSize: 18, fontWeight: '700' },
  summaryCopy: { color: '#94a3b8', marginTop: 10, lineHeight: 20 },
  emptyText: { color: '#94a3b8' },
  sessionRow: { flexDirection: 'row', justifyContent: 'space-between', gap: 12, alignItems: 'flex-start' },
  sessionHeading: { flex: 1, gap: 4 },
  sessionTitle: { color: '#f8fafc', fontSize: 16, fontWeight: '700' },
  sessionMeta: { color: '#94a3b8', fontSize: 12 },
  sessionStats: { flexDirection: 'row', justifyContent: 'space-between', marginTop: 12, gap: 12 },
  sessionStat: { color: '#cbd5e1', fontWeight: '600' },
});
