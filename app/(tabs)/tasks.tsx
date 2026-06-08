import { useState } from 'react';
import {
  Alert,
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { Check, Edit2, Play, Plus, Trash2 } from 'lucide-react-native';
import { Stack, useRouter } from 'expo-router';

import { Button, Card, Chip, Field, Screen, SectionTitle } from '@/components/UI';
import { useTaskStore, type Task, type TaskDraft } from '@/context/TaskContext';
import { formatCurrency, formatDateShort, isSameLocalDay, parseDateInput, startOfTomorrow } from '@/lib/format';

type TaskFormState = {
  title: string;
  project: string;
  rate: string;
  pomodoros: string;
  dueDate: string;
};

const emptyForm = (): TaskFormState => ({
  title: '',
  project: '',
  rate: '',
  pomodoros: '',
  dueDate: '',
});

const formFromTask = (task: Task): TaskFormState => ({
  title: task.title,
  project: task.project,
  rate: String(task.rate),
  pomodoros: String(task.estimatedPomodoros),
  dueDate: task.dueDate ?? '',
});

export default function TasksScreen() {
  const router = useRouter();
  const { tasks, addTask, updateTask, deleteTask, toggleTaskComplete, startWork, hydrated } = useTaskStore();
  const [modalVisible, setModalVisible] = useState(false);
  const [editingTask, setEditingTask] = useState<Task | null>(null);
  const [form, setForm] = useState<TaskFormState>(emptyForm());

  const openCreate = () => {
    setEditingTask(null);
    setForm(emptyForm());
    setModalVisible(true);
  };

  const openEdit = (task: Task) => {
    setEditingTask(task);
    setForm(formFromTask(task));
    setModalVisible(true);
  };

  const saveTask = () => {
    const title = form.title.trim();
    const project = form.project.trim();
    const rate = Number(form.rate);
    const pomodoros = Number(form.pomodoros);
    const trimmedDueDate = form.dueDate.trim();
    const dueDate = trimmedDueDate ? parseDateInput(trimmedDueDate) : null;

    if (!title || !project || Number.isNaN(rate) || Number.isNaN(pomodoros)) {
      Alert.alert('Missing information', 'Title, project, rate, and pomodoros are required.');
      return;
    }

    if (trimmedDueDate && !dueDate) {
      Alert.alert('Invalid date', 'Use the YYYY-MM-DD format for the due date.');
      return;
    }

    const draft: TaskDraft = {
      title,
      project,
      rate,
      estimatedPomodoros: pomodoros,
      dueDate: trimmedDueDate || null,
    };

    if (editingTask) {
      updateTask(editingTask.id, draft);
    } else {
      addTask(draft);
    }

    setModalVisible(false);
  };

  const groupedByProject = tasks.reduce<Record<string, Task[]>>((acc, task) => {
    acc[task.project] = acc[task.project] ? [...acc[task.project], task] : [task];
    return acc;
  }, {});

  const today = tasks.filter((task) => task.dueDate && isSameLocalDay(task.dueDate, new Date()));
  const upcoming = tasks.filter((task) => {
    if (!task.dueDate) return true;
    const parsedDueDate = parseDateInput(task.dueDate);
    return parsedDueDate ? parsedDueDate.getTime() >= startOfTomorrow().getTime() : true;
  });

  return (
    <>
      <Stack.Screen options={{ title: 'Tasks' }} />
      <Screen>
        <View style={styles.header}>
          <View>
            <Text style={styles.kicker}>Billable work</Text>
            <Text style={styles.title}>Task manager</Text>
          </View>
          <Button label="New Task" icon={<Plus size={18} color="#03111d" />} onPress={openCreate} />
        </View>

        <Card>
          <View style={styles.summaryRow}>
            <Chip label={`${tasks.length} active tasks`} />
            <Chip label={`${tasks.filter((task) => task.completed).length} completed`} tone="success" />
          </View>
          <Text style={styles.helperText}>
            Task cards capture your project, hourly rate, and estimated pomodoros so every timer session is billable.
          </Text>
        </Card>

        {!hydrated ? (
          <Card>
            <Text style={styles.emptyText}>Restoring task data...</Text>
          </Card>
        ) : null}

        <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
          <SectionTitle title="Today" subtitle="Due today and ready to work" />
          {today.length === 0 ? (
            <Card>
              <Text style={styles.emptyText}>No tasks are scheduled for today.</Text>
            </Card>
          ) : (
            today.map((task) => (
              <TaskRow
                key={`today-${task.id}`}
                task={task}
                onEdit={openEdit}
                onDelete={deleteTask}
                onToggle={toggleTaskComplete}
                onStart={async () => {
                  startWork(task.id);
                  router.push('/timer');
                }}
              />
            ))
          )}

          <SectionTitle title="Upcoming" subtitle="Future work and unscheduled tasks" />
          {upcoming.length === 0 ? (
            <Card>
              <Text style={styles.emptyText}>Everything is already assigned to today.</Text>
            </Card>
          ) : (
            upcoming.map((task) => (
              <TaskRow
                key={`upcoming-${task.id}`}
                task={task}
                onEdit={openEdit}
                onDelete={deleteTask}
                onToggle={toggleTaskComplete}
                onStart={async () => {
                  startWork(task.id);
                  router.push('/timer');
                }}
              />
            ))
          )}

          <SectionTitle title="Projects" subtitle="Grouped by project or tag" />
          {Object.keys(groupedByProject).length === 0 ? (
            <Card>
              <Text style={styles.emptyText}>Create a task to see project groups here.</Text>
            </Card>
          ) : (
            Object.entries(groupedByProject).map(([project, projectTasks]) => (
              <Card key={project}>
                <View style={styles.projectHeader}>
                  <Text style={styles.projectTitle}>{project}</Text>
                  <Chip label={`${projectTasks.length} tasks`} />
                </View>
                <View style={styles.projectList}>
                  {projectTasks.map((task) => (
                    <TaskRow
                      key={task.id}
                      task={task}
                      onEdit={openEdit}
                      onDelete={deleteTask}
                      onToggle={toggleTaskComplete}
                      onStart={async () => {
                        startWork(task.id);
                        router.push('/timer');
                      }}
                      compact
                    />
                  ))}
                </View>
              </Card>
            ))
          )}
        </ScrollView>
      </Screen>

      <Modal animationType="slide" visible={modalVisible} transparent onRequestClose={() => setModalVisible(false)}>
        <View style={styles.modalBackdrop}>
          <View style={styles.modalCard}>
            <Text style={styles.modalTitle}>{editingTask ? 'Edit task' : 'Create task'}</Text>
            <Field label="Title">
              <TextInput
                placeholder="Draft client invoice"
                placeholderTextColor="#64748b"
                style={styles.input}
                value={form.title}
                onChangeText={(text) => setForm((current) => ({ ...current, title: text }))}
              />
            </Field>
            <Field label="Project / Tag">
              <TextInput
                placeholder="Project A"
                placeholderTextColor="#64748b"
                style={styles.input}
                value={form.project}
                onChangeText={(text) => setForm((current) => ({ ...current, project: text }))}
              />
            </Field>
            <View style={styles.row}>
              <Field label="Hourly rate">
                <TextInput
                  keyboardType="numeric"
                  placeholder="120"
                  placeholderTextColor="#64748b"
                  style={styles.input}
                  value={form.rate}
                  onChangeText={(text) => setForm((current) => ({ ...current, rate: text }))}
                />
              </Field>
              <Field label="Pomodoros">
                <TextInput
                  keyboardType="numeric"
                  placeholder="3"
                  placeholderTextColor="#64748b"
                  style={styles.input}
                  value={form.pomodoros}
                  onChangeText={(text) => setForm((current) => ({ ...current, pomodoros: text }))}
                />
              </Field>
            </View>
            <Field label="Due date">
              <TextInput
                placeholder="YYYY-MM-DD"
                placeholderTextColor="#64748b"
                style={styles.input}
                value={form.dueDate}
                onChangeText={(text) => setForm((current) => ({ ...current, dueDate: text }))}
              />
            </Field>
            <Text style={styles.modalHint}>Due date is optional. Leave it blank to treat the task as upcoming.</Text>
            <View style={styles.modalActions}>
              <Button label="Cancel" tone="secondary" onPress={() => setModalVisible(false)} />
              <Button label={editingTask ? 'Save task' : 'Add task'} onPress={saveTask} />
            </View>
          </View>
        </View>
      </Modal>
    </>
  );
}

type TaskRowProps = {
  task: Task;
  onEdit: (task: Task) => void;
  onDelete: (taskId: string) => void;
  onToggle: (taskId: string) => void;
  onStart: () => void;
  compact?: boolean;
};

function TaskRow({ task, onEdit, onDelete, onToggle, onStart, compact = false }: TaskRowProps) {
  return (
    <Card style={compact ? styles.compactCard : undefined}>
      <View style={styles.taskTopRow}>
        <View style={styles.taskHeading}>
          <Text style={[styles.taskTitle, task.completed && styles.completedTaskTitle]}>{task.title}</Text>
          <View style={styles.badgeRow}>
            <Chip label={task.project} />
            <Chip label={formatCurrency(task.rate) + '/hr'} tone="accent" />
          </View>
        </View>
        <Pressable
          onPress={() => onToggle(task.id)}
          style={({ pressed }) => [styles.circleButton, pressed && styles.pressedButton, task.completed && styles.circleButtonActive]}
        >
          <Check size={16} color={task.completed ? '#03111d' : '#f8fafc'} />
        </Pressable>
      </View>

      <View style={styles.taskMetaRow}>
        <Text style={styles.taskMeta}>{task.estimatedPomodoros} pomodoros</Text>
        <Text style={styles.taskMeta}>{task.dueDate ? formatDateShort(task.dueDate) : 'No due date'}</Text>
      </View>

      <View style={styles.taskActionRow}>
        <Button label="Start" icon={<Play size={16} color="#03111d" />} onPress={onStart} />
        <View style={styles.inlineButtons}>
          <Pressable onPress={() => onEdit(task)} style={({ pressed }) => [styles.iconButton, pressed && styles.pressedButton]}>
            <Edit2 size={16} color="#cbd5e1" />
          </Pressable>
          <Pressable
            onPress={() => onDelete(task.id)}
            style={({ pressed }) => [styles.iconButton, styles.dangerButton, pressed && styles.pressedButton]}
          >
            <Trash2 size={16} color="#fecaca" />
          </Pressable>
        </View>
      </View>
    </Card>
  );
}

const styles = StyleSheet.create({
  header: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    gap: 12,
    marginBottom: 16,
  },
  kicker: { color: '#7dd3fc', textTransform: 'uppercase', letterSpacing: 1.2, fontSize: 12, fontWeight: '700' },
  title: { color: '#f8fafc', fontSize: 32, fontWeight: '800', marginTop: 4 },
  summaryRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  helperText: { color: '#94a3b8', marginTop: 12, lineHeight: 20 },
  scrollContent: { paddingBottom: 28, gap: 14 },
  emptyText: { color: '#94a3b8' },
  projectHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 },
  projectTitle: { color: '#f8fafc', fontSize: 18, fontWeight: '700' },
  projectList: { gap: 10 },
  modalBackdrop: {
    flex: 1,
    backgroundColor: 'rgba(2, 6, 23, 0.82)',
    padding: 20,
    justifyContent: 'center',
  },
  modalCard: {
    backgroundColor: '#0f172a',
    borderRadius: 24,
    borderWidth: 1,
    borderColor: '#1e293b',
    padding: 18,
    gap: 14,
  },
  modalTitle: { color: '#f8fafc', fontSize: 24, fontWeight: '800' },
  modalHint: { color: '#94a3b8', fontSize: 12, lineHeight: 18 },
  modalActions: { flexDirection: 'row', justifyContent: 'space-between', gap: 12 },
  row: { flexDirection: 'row', gap: 12 },
  input: {
    backgroundColor: '#020817',
    borderRadius: 16,
    borderWidth: 1,
    borderColor: '#1e293b',
    color: '#f8fafc',
    paddingHorizontal: 14,
    paddingVertical: 12,
  },
  taskTopRow: { flexDirection: 'row', justifyContent: 'space-between', gap: 12, alignItems: 'flex-start' },
  taskHeading: { flex: 1, gap: 10 },
  taskTitle: { color: '#f8fafc', fontSize: 18, fontWeight: '700' },
  completedTaskTitle: { color: '#475569', textDecorationLine: 'line-through' },
  badgeRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  taskMetaRow: { flexDirection: 'row', justifyContent: 'space-between', marginTop: 12 },
  taskMeta: { color: '#94a3b8', fontSize: 12 },
  taskActionRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginTop: 14, gap: 12 },
  inlineButtons: { flexDirection: 'row', gap: 10 },
  iconButton: {
    width: 42,
    height: 42,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#111827',
    borderWidth: 1,
    borderColor: '#243244',
  },
  dangerButton: { backgroundColor: '#1f130f', borderColor: '#4c1d1d' },
  circleButton: {
    width: 38,
    height: 38,
    borderRadius: 19,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: '#334155',
    backgroundColor: '#0f172a',
  },
  circleButtonActive: { backgroundColor: '#7dd3fc', borderColor: '#7dd3fc' },
  pressedButton: { opacity: 0.8, transform: [{ scale: 0.98 }] },
  compactCard: { paddingVertical: 14 },
});
