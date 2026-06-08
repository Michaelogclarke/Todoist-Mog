# Todoist Mog

Expo Router task manager and billable Pomodoro tracker built with TypeScript.

## What is included

- `Tasks` tab for task CRUD, sectioned task views, and direct timer launch
- `Timer` tab for 25/5 Pomodoro sessions tied to a selected task
- `Dashboard` tab for daily/weekly totals, earnings, and session history
- Typed context-based state management with local persistence
- Dark-mode-friendly UI using React Native `StyleSheet` and Lucide icons

## Architecture

- `app/_layout.tsx` wires the provider and root router
- `app/(tabs)/_layout.tsx` defines the three-tab navigation shell
- `src/context/TaskContext.tsx` stores tasks, sessions, and timer state
- `src/components/UI.tsx` holds shared cards, buttons, chips, and stat tiles
- `src/lib/format.ts` contains date, time, and currency helpers

## File layout

```text
app/
  _layout.tsx
  index.tsx
  +not-found.tsx
  (tabs)/
    _layout.tsx
    tasks.tsx
    timer.tsx
    dashboard.tsx
src/
  components/UI.tsx
  context/TaskContext.tsx
  lib/format.ts
```

## Run locally

```bash
npm install
npm run start
```

If you prefer a different package manager, use the equivalent install/start commands for Expo.
