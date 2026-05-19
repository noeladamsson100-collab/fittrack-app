# FitTrack — Fitness & Wellness App

A mobile fitness app built with React Native and Expo. Track workouts, log meals, monitor progress, and stay motivated with gamified challenges.

## Features

- **Workout Tracking** — Log named sessions (Push, Pull, Legs, etc.) with per-exercise sets, reps, and weight. Tracks personal records automatically.
- **Diet Logging** — Log meals by category (Breakfast, Lunch, Dinner, Snack) with macro breakdowns. Calorie and protein targets are personalized from your onboarding profile.
- **Progress Dashboard** — Weekly stats and charts for workouts and diet data.
- **Challenges & XP** — Earn XP for logging workouts, hitting calorie/protein goals, and maintaining streaks. Level up from Rookie to Titan.
- **Home Dashboard** — Daily calorie, protein, and water progress rings with a motivational quote.
- **Onboarding** — 7-step flow to collect stats, goals, and activity level for personalized targets.

## Tech Stack

- [Expo](https://expo.dev/) SDK 54 (new architecture enabled)
- React Native 0.81
- React Navigation (bottom tabs + native stack)
- AsyncStorage for local persistence
- `react-native-svg` for animated progress rings
- `expo-linear-gradient` and `expo-haptics`

## Getting Started

### Prerequisites

- Node.js 18+
- Expo CLI: `npm install -g expo-cli`
- [Expo Go](https://expo.dev/client) on your phone, or an Android/iOS simulator

### Install & Run

```bash
cd my-app
npm install
npx expo start
```

Scan the QR code with Expo Go (Android) or the Camera app (iOS) to open the app.

```bash
# Run on a specific platform
npx expo start --android
npx expo start --ios
npx expo start --web
```

## Project Structure

```
my-app/
├── App.js                  # Root: onboarding gate + AppContext provider
├── index.js                # Entry point
├── src/
│   ├── screens/            # One file per tab screen + OnboardingScreen
│   ├── components/         # ProgressRing, CelebrationModal, AutocompleteInput, ...
│   ├── navigation/         # AppNavigator (bottom tab config)
│   ├── utils/              # storage.js, date.js, gamification.js, AppContext.js
│   └── constants/          # exercises.js, foods.js, challengeDefs.js, quotes.js, theme.js
└── assets/                 # App icons and splash images
```

## Data Storage

All data is stored locally on-device via AsyncStorage. There is no backend or account sync — data lives on the device. Clearing the app or using **Delete Account** in Profile wipes all data.

Key storage keys: `userProfile`, `userStats`, `workouts`, `diet`, `water`, `personalRecords`, `completedChallenges`, `onboardingComplete`.

## Gamification

| Level | Name | XP Required |
|-------|------|------------|
| 1 | Rookie | 0 |
| 2 | Amateur | 200 |
| 3 | Athlete | 500 |
| 4 | Warrior | 1 000 |
| 5 | Champion | 2 000 |
| 6 | Legend | 4 000 |
| 7 | Elite | 7 500 |
| 8 | Master | 12 000 |
| 9 | Titan | 20 000 |

## License

MIT
