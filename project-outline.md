Create a React Native app using Expo (TypeScript) that functions as a task manager (Todoist style) combined with a Pomodoro time tracker specifically designed for logging billable hours. 

The app needs to have the following features and architecture:

1. Task Management (Todoist Style):
   - A list view of tasks with sections (e.g., "Today", "Upcoming", "Project A", "Project B").
   - Ability to add, edit, complete, and delete tasks.
   - Each task must have: Title, Project/Tag, Hourly Billable Rate (number), and Estimated Pomodoros.

2. Pomodoro & Time Tracking:
   - A timer screen or modal that connects directly to a selected task.
   - Standard Pomodoro intervals: 25 minutes work, 5 minutes break.
   - A visible countdown timer that runs in the foreground (bonus points if it handles background state using Expo hooks).
   - A "Log Hours" mechanism: When a work session finishes (or is manually stopped), it calculates the exact time spent and converts it into a billable monetary amount based on the task's hourly rate.

3. Dashboard / Analytics:
   - A summary view showing: Total Hours Worked today/this week, and Total Earnings ($) accumulated.
   - A history log of completed time sessions.

4. Technical Requirements:
   - Use Expo SDK 50+ with Expo Router for navigation (Tabs: Tasks, Timer, Dashboard).
   - Use Lucide-react-native or Expo Vector Icons for UI elements.
   - Use standard React State or Context API for state management (keep it self-contained in one or two files if possible, or clear modular files).
   - Style using Tailwind CSS (via NativeWind) or standard StyleSheet for a clean, modern, dark-mode-friendly UI.

Please provide the complete code structure, architecture layout, and the core component files (e.g., App.tsx / layout files, TaskContext.tsx, HomeScreen.tsx, TimerScreen.tsx, DashboardScreen.tsx). Ensure the code is production-ready, typed correctly with TypeScript, and free of placeholders.
