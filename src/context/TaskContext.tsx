import AsyncStorage from '@react-native-async-storage/async-storage';
import { createContext, ReactNode, useContext, useEffect, useState } from 'react';

const STORAGE_KEY = 'todoist-mog-state-v1';
const WORK_INTERVAL_MS = 25 * 60 * 1000;
const BREAK_INTERVAL_MS = 5 * 60 * 1000;

export type Task = {
  id: string;
  title: string;
  project: string;
  rate: number;
  estimatedPomodoros: number;
  dueDate: string | null;
  completed: boolean;
  createdAt: number;
  updatedAt: number;
};

export type TaskDraft = {
  title: string;
  project: string;
  rate: number;
  estimatedPomodoros: number;
  dueDate: string | null;
};

type ActiveTaskSnapshot = {
  taskId: string;
  title: string;
  project: string;
  rate: number;
};

export type Session = {
  id: string;
  taskId: string;
  taskTitle: string;
  project: string;
  hourlyRate: number;
  startedAt: number;
  endedAt: number;
  durationMinutes: number;
  earnings: number;
  source: 'auto' | 'manual';
};

type TimerState = {
  phase: 'idle' | 'work' | 'break';
  task: ActiveTaskSnapshot | null;
  startedAt: number | null;
  endsAt: number | null;
};

type StoreState = {
  tasks: Task[];
  sessions: Session[];
  timer: TimerState;
  hydrated: boolean;
};

type StoreContextValue = StoreState & {
  addTask: (draft: TaskDraft) => void;
  updateTask: (taskId: string, draft: TaskDraft) => void;
  deleteTask: (taskId: string) => void;
  toggleTaskComplete: (taskId: string) => void;
  startWork: (taskId: string) => void;
  stopSession: () => void;
  skipBreak: () => void;
  syncTimer: (now: number) => void;
};

const TaskContext = createContext<StoreContextValue | null>(null);

const initialState: StoreState = {
  tasks: [],
  sessions: [],
  timer: {
    phase: 'idle',
    task: null,
    startedAt: null,
    endsAt: null,
  },
  hydrated: false,
};

export function TaskProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<StoreState>(initialState);

  useEffect(() => {
    let mounted = true;

    (async () => {
      try {
        const raw = await AsyncStorage.getItem(STORAGE_KEY);
        if (!mounted || !raw) {
          setState((current) => ({ ...current, hydrated: true }));
          return;
        }

        const parsed = JSON.parse(raw) as Partial<StoreState>;
        setState({
          tasks: Array.isArray(parsed.tasks) ? parsed.tasks : [],
          sessions: Array.isArray(parsed.sessions) ? parsed.sessions : [],
          timer: normalizeTimer(parsed.timer),
          hydrated: true,
        });
      } catch {
        setState((current) => ({ ...current, hydrated: true }));
      }
    })();

    return () => {
      mounted = false;
    };
  }, []);

  useEffect(() => {
    if (!state.hydrated) return;
    AsyncStorage.setItem(
      STORAGE_KEY,
      JSON.stringify({
        tasks: state.tasks,
        sessions: state.sessions,
        timer: state.timer,
      }),
    ).catch(() => undefined);
  }, [state]);

  const addTask = (draft: TaskDraft) => {
    const now = Date.now();
    setState((current) => ({
      ...current,
      tasks: [
        {
          id: `task-${now}-${Math.random().toString(16).slice(2)}`,
          ...draft,
          completed: false,
          createdAt: now,
          updatedAt: now,
        },
        ...current.tasks,
      ],
    }));
  };

  const updateTask = (taskId: string, draft: TaskDraft) => {
    const now = Date.now();
    setState((current) => ({
      ...current,
      tasks: current.tasks.map((task) =>
        task.id === taskId
          ? {
              ...task,
              ...draft,
              updatedAt: now,
            }
          : task,
      ),
      timer:
        current.timer.task?.taskId === taskId
          ? {
              ...current.timer,
              task: {
                taskId,
                title: draft.title,
                project: draft.project,
                rate: draft.rate,
              },
            }
          : current.timer,
    }));
  };

  const deleteTask = (taskId: string) => {
    setState((current) => ({
      ...current,
      tasks: current.tasks.filter((task) => task.id !== taskId),
      timer: current.timer.task?.taskId === taskId ? initialState.timer : current.timer,
    }));
  };

  const toggleTaskComplete = (taskId: string) => {
    const now = Date.now();
    setState((current) => ({
      ...current,
      tasks: current.tasks.map((task) =>
        task.id === taskId
          ? {
              ...task,
              completed: !task.completed,
              updatedAt: now,
            }
          : task,
      ),
    }));
  };

  const startWork = (taskId: string) => {
    setState((current) => {
      if (current.timer.phase !== 'idle') {
        return current;
      }

      const task = current.tasks.find((entry) => entry.id === taskId);
      if (!task) {
        return current;
      }

      const now = Date.now();
      return {
        ...current,
        timer: {
          phase: 'work',
          task: {
            taskId: task.id,
            title: task.title,
            project: task.project,
            rate: task.rate,
          },
          startedAt: now,
          endsAt: now + WORK_INTERVAL_MS,
        },
      };
    });
  };

  const buildSession = (startedAt: number, endedAt: number, task: ActiveTaskSnapshot, source: 'auto' | 'manual'): Session => {
    const durationMinutes = (endedAt - startedAt) / 60000;
    const earnings = roundMoney((durationMinutes / 60) * task.rate);
    return {
      id: `session-${endedAt}-${Math.random().toString(16).slice(2)}`,
      taskId: task.taskId,
      taskTitle: task.title,
      project: task.project,
      hourlyRate: task.rate,
      startedAt,
      endedAt,
      durationMinutes,
      earnings,
      source,
    };
  };

  const stopSession = () => {
    const now = Date.now();

    setState((current) => {
      if (current.timer.phase !== 'work' || !current.timer.startedAt || !current.timer.task) {
        return current;
      }

      return {
        ...current,
        sessions: [buildSession(current.timer.startedAt, now, current.timer.task, 'manual'), ...current.sessions],
        timer: initialState.timer,
      };
    });
  };

  const skipBreak = () => {
    setState((current) => ({
      ...current,
      timer: initialState.timer,
    }));
  };

  const syncTimer = (now: number) => {
    setState((current) => {
      if (current.timer.phase === 'idle' || !current.timer.endsAt) {
        return current;
      }

      if (current.timer.phase === 'work') {
        if (!current.timer.startedAt || !current.timer.task) {
          return { ...current, timer: initialState.timer };
        }

        if (now < current.timer.endsAt) {
          return current;
        }

        const completedSession = buildSession(current.timer.startedAt, current.timer.endsAt, current.timer.task, 'auto');
        return {
          ...current,
          sessions: [completedSession, ...current.sessions],
          timer: {
            phase: 'break',
            task: current.timer.task,
            startedAt: current.timer.endsAt,
            endsAt: current.timer.endsAt + BREAK_INTERVAL_MS,
          },
        };
      }

      if (current.timer.phase === 'break' && now >= current.timer.endsAt) {
        return {
          ...current,
          timer: initialState.timer,
        };
      }

      return current;
    });
  };

  return (
    <TaskContext.Provider
      value={{
        ...state,
        addTask,
        updateTask,
        deleteTask,
        toggleTaskComplete,
        startWork,
        stopSession,
        skipBreak,
        syncTimer,
      }}
    >
      {children}
    </TaskContext.Provider>
  );
}

export function useTaskStore() {
  const context = useContext(TaskContext);
  if (!context) {
    throw new Error('useTaskStore must be used inside a TaskProvider');
  }
  return context;
}

function normalizeTimer(input: unknown): TimerState {
  if (!input || typeof input !== 'object') {
    return initialState.timer;
  }

  const candidate = input as Partial<TimerState>;
  const phase = candidate.phase === 'work' || candidate.phase === 'break' ? candidate.phase : 'idle';
  const task = candidate.task && typeof candidate.task === 'object' ? candidate.task : null;

  return {
    phase,
    task:
      task && typeof task.taskId === 'string' && typeof task.title === 'string' && typeof task.project === 'string' && typeof task.rate === 'number'
        ? task
        : null,
    startedAt: typeof candidate.startedAt === 'number' ? candidate.startedAt : null,
    endsAt: typeof candidate.endsAt === 'number' ? candidate.endsAt : null,
  };
}

function roundMoney(value: number) {
  return Math.round(value * 100) / 100;
}
