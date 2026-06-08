import { useEffect, useState } from 'react';
import { AppState, AppStateStatus, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { Play, SkipForward, Square } from 'lucide-react-native';
import { Stack, useRouter } from 'expo-router';

import { Button, Card, Chip, Screen, SectionTitle } from '@/components/UI';
import { useTaskStore } from '@/context/TaskContext';
import { formatCurrency, formatDurationClock } from '@/lib/format';

export default function TimerScreen() {
  const router = useRouter();
  const { tasks, timer, startWork, stopSession, skipBreak, syncTimer, hydrated } = useTaskStore();
  const [now, setNow] = useState(Date.now());

  useEffect(() => {
    const id = setInterval(() => {
      const current = Date.now();
      setNow(current);
      syncTimer(current);
    }, 1000);
    return () => clearInterval(id);
  }, [syncTimer]);

  useEffect(() => {
    const onAppStateChange = (state: AppStateStatus) => {
      if (state === 'active') {
        const current = Date.now();
        setNow(current);
        syncTimer(current);
      }
    };

    const subscription = AppState.addEventListener('change', onAppStateChange);
    return () => subscription.remove();
  }, [syncTimer]);

  const activeTaskId = timer.task?.taskId ?? null;
  const selectedTask = activeTaskId ? tasks.find((task) => task.id === activeTaskId) ?? null : null;
  const displayTask = selectedTask ?? (timer.phase !== 'idle' ? timer.task : null);
  const phaseLabel = timer.phase === 'work' ? 'Work session' : timer.phase === 'break' ? 'Break' : 'Idle';
  const endAt = timer.endsAt ?? now;
  const remainingSeconds = Math.max(0, Math.floor((endAt - now) / 1000));
  const remainingLabel = formatDurationClock(remainingSeconds);
  const progress = timer.startedAt && timer.endsAt ? Math.min(1, Math.max(0, (now - timer.startedAt) / (timer.endsAt - timer.startedAt))) : 0;

  return (
    <>
      <Stack.Screen options={{ title: 'Timer' }} />
      <Screen>
        <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
          <View style={styles.hero}>
            <Text style={styles.kicker}>Pomodoro tracker</Text>
            <Text style={styles.title}>{phaseLabel}</Text>
            <Text style={styles.subtitle}>
              Track foreground or background time against the currently selected task, then log billable hours automatically.
            </Text>
          </View>

          <Card style={styles.timerCard}>
            <View style={styles.timerHeader}>
              <Chip label={phaseLabel} tone={timer.phase === 'work' ? 'accent' : 'success'} />
              {displayTask ? <Chip label={displayTask.project} /> : <Chip label="No task selected" />}
            </View>
            <Text style={styles.timerValue}>{remainingLabel}</Text>
            <Text style={styles.timerHint}>
              {timer.phase === 'work'
                ? 'Focus until the session ends or stop early to log a partial billable session.'
                : timer.phase === 'break'
                  ? 'Break time is running. Skip it to return to idle.'
                  : 'Pick a task from the Tasks tab to begin a 25-minute work block.'}
            </Text>
            <View style={styles.progressTrack}>
              <View style={[styles.progressFill, { width: `${progress * 100}%` }]} />
            </View>
            <View style={styles.actionRow}>
              {timer.phase === 'idle' ? (
                <Button
                  label={selectedTask ? 'Start 25 min' : 'Choose a task'}
                  icon={<Play size={16} color="#03111d" />}
                  onPress={() => router.push('/tasks')}
                />
              ) : timer.phase === 'work' ? (
                <>
                  <Button label="Stop session" tone="secondary" icon={<Square size={16} color="#e2e8f0" />} onPress={stopSession} />
                  <Button label="Tasks" onPress={() => router.push('/tasks')} />
                </>
              ) : (
                <>
                  <Button label="Skip break" icon={<SkipForward size={16} color="#03111d" />} onPress={skipBreak} />
                  <Button label="Tasks" tone="secondary" onPress={() => router.push('/tasks')} />
                </>
              )}
            </View>
          </Card>

          {!hydrated ? (
            <Card>
              <Text style={styles.emptyText}>Restoring timer state...</Text>
            </Card>
          ) : null}

          <SectionTitle title="Selected task" subtitle="The timer is linked to the active task snapshot" />
          {displayTask ? (
            <Card>
              <Text style={styles.taskTitle}>{displayTask.title}</Text>
              <View style={styles.taskMetaRow}>
                <Chip label={displayTask.project} />
                <Chip label={`${formatCurrency(displayTask.rate)}/hr`} tone="accent" />
              </View>
              <Text style={styles.taskHint}>
                Estimated {selectedTask?.estimatedPomodoros ?? 'n/a'} pomodoros. The current session will bill at the selected rate.
              </Text>
              {timer.phase === 'idle' && selectedTask ? (
                <View style={styles.inlineActions}>
                  <Button label="Start this task" onPress={() => startWork(selectedTask.id)} />
                </View>
              ) : null}
            </Card>
          ) : (
            <Card>
              <Text style={styles.emptyText}>No active task. Start one from Tasks or choose a task below.</Text>
            </Card>
          )}

          <SectionTitle title="Available tasks" subtitle="Tap one to begin a work block immediately" />
          {tasks.length === 0 ? (
            <Card>
              <Text style={styles.emptyText}>You need at least one task before logging hours.</Text>
            </Card>
          ) : (
            tasks.map((task) => (
              <Pressable key={task.id} onPress={() => startWork(task.id)} style={({ pressed }) => [pressed && styles.pressed]}>
                <Card style={styles.pickCard}>
                  <View style={styles.pickTop}>
                    <View style={styles.pickHeading}>
                      <Text style={styles.taskTitle}>{task.title}</Text>
                      <Text style={styles.pickMeta}>
                        {task.project} · {formatCurrency(task.rate)}/hr · {task.estimatedPomodoros} pomodoros
                      </Text>
                    </View>
                    <Play size={18} color="#7dd3fc" />
                  </View>
                </Card>
              </Pressable>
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
  timerCard: { alignItems: 'center', gap: 14 },
  timerHeader: { width: '100%', flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  timerValue: { color: '#f8fafc', fontSize: 58, fontWeight: '900', letterSpacing: 1.5 },
  timerHint: { color: '#94a3b8', textAlign: 'center', lineHeight: 20 },
  progressTrack: {
    width: '100%',
    height: 12,
    borderRadius: 999,
    backgroundColor: '#0f172a',
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: '#1e293b',
  },
  progressFill: {
    height: '100%',
    backgroundColor: '#7dd3fc',
    borderRadius: 999,
  },
  actionRow: { flexDirection: 'row', gap: 12, flexWrap: 'wrap', justifyContent: 'center' },
  taskTitle: { color: '#f8fafc', fontSize: 18, fontWeight: '700' },
  taskMetaRow: { flexDirection: 'row', gap: 8, marginTop: 10, marginBottom: 12, flexWrap: 'wrap' },
  taskHint: { color: '#94a3b8', lineHeight: 20 },
  inlineActions: { marginTop: 14, alignItems: 'flex-start' },
  emptyText: { color: '#94a3b8' },
  pickCard: { marginTop: 0 },
  pickTop: { flexDirection: 'row', justifyContent: 'space-between', gap: 12, alignItems: 'center' },
  pickHeading: { flex: 1, gap: 4 },
  pickMeta: { color: '#94a3b8' },
  pressed: { opacity: 0.86, transform: [{ scale: 0.99 }] },
});
