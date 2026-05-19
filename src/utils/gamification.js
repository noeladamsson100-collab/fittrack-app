import { loadData, saveData } from './storage';
import { today } from './date';

export const DEFAULT_STATS = {
  xp: 0,
  level: 1,
  currentStreak: 0,
  longestStreak: 0,
  lastActiveDate: null,
  totalWorkouts: 0,
  lastWorkoutDate: null,
};

export const XP_THRESHOLDS = [0, 200, 500, 1000, 2000, 4000, 7500, 12000, 20000];
export const LEVEL_NAMES = ['Rookie', 'Amateur', 'Athlete', 'Warrior', 'Champion', 'Legend', 'Elite', 'Master', 'Titan'];

export const getLevel = (xp) => {
  for (let i = XP_THRESHOLDS.length - 1; i >= 0; i--) {
    if (xp >= XP_THRESHOLDS[i]) return i + 1;
  }
  return 1;
};

export const getLevelName = (level) =>
  LEVEL_NAMES[Math.min(level - 1, LEVEL_NAMES.length - 1)];

export const getXPProgress = (xp) => {
  const level = getLevel(xp);
  const current = XP_THRESHOLDS[level - 1] || 0;
  const next = XP_THRESHOLDS[level] ?? XP_THRESHOLDS[XP_THRESHOLDS.length - 1];
  const progress = next > current ? (xp - current) / (next - current) : 1;
  return {
    level,
    progress: Math.min(Math.max(progress, 0), 1),
    xp,
    current,
    next,
    levelName: getLevelName(level),
  };
};

export const awardXP = async (amount) => {
  const stats = await loadData('userStats') || DEFAULT_STATS;
  const oldLevel = getLevel(stats.xp);
  const newXP = (stats.xp || 0) + amount;
  const newLevel = getLevel(newXP);
  await saveData('userStats', { ...stats, xp: newXP, level: newLevel });
  return {
    xp: newXP,
    leveledUp: newLevel > oldLevel,
    newLevel,
    levelName: getLevelName(newLevel),
  };
};

export const recordActivity = async () => {
  const stats = await loadData('userStats') || DEFAULT_STATS;
  const todayStr = today();

  if (stats.lastActiveDate === todayStr) {
    return { streak: stats.currentStreak, isNew: false };
  }

  const yesterday = new Date();
  yesterday.setDate(yesterday.getDate() - 1);
  const yStr = yesterday.toISOString().slice(0, 10);

  const newStreak = stats.lastActiveDate === yStr
    ? (stats.currentStreak || 0) + 1
    : 1;

  const longest = Math.max(newStreak, stats.longestStreak || 0);
  await saveData('userStats', {
    ...stats,
    currentStreak: newStreak,
    longestStreak: longest,
    lastActiveDate: todayStr,
  });

  return { streak: newStreak, isNew: true, isNewRecord: newStreak > (stats.longestStreak || 0) };
};

export const recordWorkoutDay = async () => {
  const stats = await loadData('userStats') || DEFAULT_STATS;
  const todayStr = today();
  if (stats.lastWorkoutDate === todayStr) return stats.totalWorkouts || 0;
  const newTotal = (stats.totalWorkouts || 0) + 1;
  await saveData('userStats', { ...stats, totalWorkouts: newTotal, lastWorkoutDate: todayStr });
  return newTotal;
};

// Compute current challenge metrics from raw stored data
export const computeChallengeMetrics = async (profile) => {
  const [allWorkouts, allDiet, allWater, stats] = await Promise.all([
    loadData('workouts'),
    loadData('diet'),
    loadData('water'),
    loadData('userStats'),
  ]);

  const workoutsData = allWorkouts || {};
  const dietData = allDiet || {};
  const waterData = allWater || {};
  const statsData = stats || DEFAULT_STATS;

  const calTarget = (profile?.targetCalories || 2000) * 0.9;
  const proteinTarget = (profile?.targetProtein || 150) * 0.9;
  const waterTarget = profile?.targetWater || 2000;

  const totalWorkouts = Object.values(workoutsData).filter(exs => exs.length > 0).length;

  // Week workouts
  const weekDates = [];
  for (let i = 6; i >= 0; i--) {
    const d = new Date();
    d.setDate(d.getDate() - i);
    weekDates.push(d.toISOString().slice(0, 10));
  }
  const weekWorkouts = weekDates.filter(d => (workoutsData[d] || []).length > 0).length;

  // Streak from stats
  const streak = statsData.currentStreak || 0;

  // Calorie & protein streaks (consecutive days going back from today)
  let calorieStreak = 0;
  let proteinStreak = 0;

  const last30 = [];
  for (let i = 29; i >= 0; i--) {
    const d = new Date();
    d.setDate(d.getDate() - i);
    last30.push(d.toISOString().slice(0, 10));
  }

  // Going backward from today
  for (let i = last30.length - 1; i >= 0; i--) {
    const meals = dietData[last30[i]] || [];
    if (meals.length === 0) break;
    const cals = meals.reduce((s, m) => s + (m.calories || 0), 0);
    if (cals >= calTarget) calorieStreak++;
    else break;
  }

  for (let i = last30.length - 1; i >= 0; i--) {
    const meals = dietData[last30[i]] || [];
    if (meals.length === 0) break;
    const protein = meals.reduce((s, m) => s + (m.protein || 0), 0);
    if (protein >= proteinTarget) proteinStreak++;
    else break;
  }

  // Total water goal days
  const totalWaterGoalDays = Object.values(waterData).filter(ml => ml >= waterTarget).length;

  return { totalWorkouts, weekWorkouts, streak, calorieStreak, proteinStreak, totalWaterGoalDays };
};

// Check and award newly completed challenges, returns array of newly completed defs
export const checkAndAwardChallenges = async (metrics, challengeDefs) => {
  const completed = await loadData('completedChallenges') || [];
  const newlyCompleted = [];

  for (const def of challengeDefs) {
    if (completed.includes(def.id)) continue;
    const current = metrics[def.metric] || 0;
    if (current >= def.target) {
      newlyCompleted.push(def);
      completed.push(def.id);
    }
  }

  if (newlyCompleted.length > 0) {
    await saveData('completedChallenges', completed);
    for (const ch of newlyCompleted) {
      await awardXP(ch.xp);
    }
  }

  return newlyCompleted;
};
