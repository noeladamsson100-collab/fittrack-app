# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Commands

```bash
# Start dev server (run in a terminal window the user can see — QR code requires interactive TTY)
npx expo start

# Start on specific platform
npx expo start --android
npx expo start --ios
npx expo start --web

# Install a new package (always use expo install, not npm install, for RN-compatible versions)
npx expo install <package-name>
```

There is no lint or test setup in this project.

## Architecture

This is an Expo (SDK 54) + React Native app using the new architecture (`newArchEnabled: true`).

**Entry point:** `index.js` → `App.js` → `src/navigation/AppNavigator.js`

**Onboarding gate:** `App.js` checks `AsyncStorage key "onboardingComplete"` before rendering. If falsy, shows `OnboardingScreen`; otherwise mounts `AppNavigator`. It also provides `AppContext` with `logout` and `deleteAccount` functions so any screen can trigger an app-level auth state reset without prop drilling.

**Navigation:** Bottom tab navigator (`@react-navigation/bottom-tabs`) with 6 tabs: Home, Workout, Diet, Progress, Challenges, Profile. All screens use `useFocusEffect` + `useCallback` to reload data when the tab is focused.

**Screens** (`src/screens/`):
- `HomeScreen` — dashboard showing today's calorie/protein/water progress rings, quick-log buttons, daily motivational quote, and a preview of active challenges
- `WorkoutScreen` — start a named workout session (e.g. "Push"), add exercises with per-set reps/weight logging, and view past workouts by date
- `DietScreen` — log meals by category (Breakfast/Lunch/Dinner/Snack) with visual macro progress rings; calorie/macro targets come from `userProfile`
- `ProgressScreen` — weekly stats and charts drawn from stored workout and diet data
- `ChallengesScreen` — XP level card and challenge progress/completion grid
- `ProfileScreen` — edit profile (name, email, height, weight, goals), view PRs, and account actions (Log Out / Delete Account) via `useApp()`
- `OnboardingScreen` — 7-step multi-screen flow collecting name, email, stats, goals (multi-select ≤2), intensity/pace, activity level, and review; saves `userProfile` and sets `onboardingComplete`

**Data layer** (`src/utils/`):
- `storage.js` — `loadData(key)` / `saveData(key, value)` / `clearAllData()` wrapping `@react-native-async-storage/async-storage`
- `date.js` — `today()` → `YYYY-MM-DD`, `formatDate()`, `getWeekDates()` (last 7 days)
- `gamification.js` — XP, levels, streaks. Key exports: `awardXP(amount)`, `recordActivity()`, `recordWorkoutDay()`, `getXPProgress(xp)`, `computeChallengeMetrics(profile)`, `checkAndAwardChallenges(metrics, defs)`
- `AppContext.js` — React context exposing `{ logout, deleteAccount }`; consumed via `useApp()`

**Storage schema — all keys under AsyncStorage:**
| Key | Shape |
|-----|-------|
| `onboardingComplete` | `boolean` |
| `userProfile` | `{ name, email, height, weight, age, gender, goals[], goal, activityLevel, targetCalories, targetProtein, targetWater, intensityCalAdj }` |
| `userStats` | `{ xp, level, currentStreak, longestStreak, lastActiveDate, totalWorkouts, lastWorkoutDate }` |
| `workouts` | `{ "YYYY-MM-DD": { focus: string, exercises: [{ id, name, sets: [{reps, weight}] }] } }` |
| `diet` | `{ "YYYY-MM-DD": [{ id, name, type, calories, protein, carbs, fat }] }` |
| `water` | `{ "YYYY-MM-DD": number (ml) }` |
| `personalRecords` | `{ [exerciseName]: { weight, reps, date } }` |
| `completedChallenges` | `string[]` (challenge IDs) |

**Workout data backward compatibility:** Old entries stored workouts as a plain array (`[exercise, ...]`). `WorkoutScreen` normalizes on read via `normalizeWorkout(data)` — arrays become `{ focus: '', exercises: data }`.

**Gamification system:**
- XP thresholds: `[0, 200, 500, 1000, 2000, 4000, 7500, 12000, 20000]`
- Level names: Rookie → Amateur → Athlete → Warrior → Champion → Legend → Elite → Master → Titan
- Challenges defined in `src/constants/challengeDefs.js` — each has `{ id, metric, target, xp }`. Metrics computed by `computeChallengeMetrics()` include `totalWorkouts`, `weekWorkouts`, `streak`, `calorieStreak`, `proteinStreak`, `totalWaterGoalDays`

**Key components** (`src/components/`):
- `ProgressRing` — SVG animated ring using `Animated.createAnimatedComponent(Circle)` with `strokeDashoffset`. Props: `size`, `strokeWidth`, `progress` (0–1), `color`, `trackColor`, `valueText`, `label`
- `CelebrationModal` — brief celebration overlay shown after XP awards or PRs
- `AutocompleteInput` / `ExerciseAutocomplete` — text input with filtered suggestion list from `src/constants/exercises.js`
- `SplitPickerModal` — retained in the codebase but no longer used by any screen

**Constants** (`src/constants/`):
- `exercises.js` — searchable exercise list; `searchExercises(query)` filters it
- `foods.js` — searchable food database for diet logging
- `splits.js` — split definitions + `getFocusColor(focusName)` returning `{ color, bg }` for any focus label; still used in `WorkoutScreen` for coloring focus badges on past workouts
- `quotes.js` — `getTodayQuote()` returns a daily motivational quote
- `challengeDefs.js` — `CHALLENGE_DEFS` array (see Gamification above)

**Styling conventions:** Each screen/component defines a local `StyleSheet` named `s`. Per-file color constants use `C`. Primary purple `#5B4FE9`, teal `#00C9A7`, background `#F2F4F8`, card white `#FFFFFF`, muted text `#8B8FA8`. There is also a `src/constants/theme.js` but screens define colors inline rather than importing from it.

**Calorie/macro targets** are calculated at onboarding using Mifflin-St Jeor BMR × activity multiplier ± intensity adjustment, and stored in `userProfile`. `DietScreen` reads `targetCalories` from `userProfile`; carb/fat targets are derived inline as `carbTarget = (kcal * 0.45) / 4` and `fatTarget = (kcal * 0.30) / 9`.
