import React, { useState, useCallback } from 'react';
import { View, Text, StyleSheet, ScrollView, SafeAreaView } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useFocusEffect } from '@react-navigation/native';
import { loadData } from '../utils/storage';
import { today, formatDate, getWeekDates } from '../utils/date';

const C = {
  primary: '#5B4FE9',
  teal: '#00C9A7',
  orange: '#FF9500',
  bg: '#F2F4F8',
  card: '#FFFFFF',
  text: '#1C1C2E',
  sub: '#8B8FA8',
  border: '#E8EAF0',
};

export default function SummaryScreen() {
  const [stats, setStats] = useState({
    todayCalories: 0,
    todayExercises: 0,
    weekWorkouts: 0,
    weekAvgCals: 0,
    recentWorkouts: [],
  });

  useFocusEffect(
    useCallback(() => {
      (async () => {
        const todayKey = today();
        const weekDates = getWeekDates();
        const allWorkouts = await loadData('workouts') || {};
        const allDiet = await loadData('diet') || {};

        const todayExercises = (allWorkouts[todayKey] || []).length;
        const todayCalories = (allDiet[todayKey] || []).reduce((s, m) => s + m.calories, 0);

        let workoutDays = 0;
        let totalCals = 0;
        let calDays = 0;
        const recentWorkouts = [];

        for (const date of weekDates) {
          const exs = allWorkouts[date] || [];
          const mls = allDiet[date] || [];
          if (exs.length > 0) {
            workoutDays++;
            recentWorkouts.push({ date, exercises: exs });
          }
          if (mls.length > 0) {
            totalCals += mls.reduce((s, m) => s + m.calories, 0);
            calDays++;
          }
        }

        setStats({
          todayCalories,
          todayExercises,
          weekWorkouts: workoutDays,
          weekAvgCals: calDays > 0 ? Math.round(totalCals / calDays) : 0,
          recentWorkouts: recentWorkouts.reverse(),
        });
      })();
    }, [])
  );

  const hasData = stats.recentWorkouts.length > 0 || stats.todayCalories > 0;

  return (
    <SafeAreaView style={s.container}>
      <ScrollView contentContainerStyle={s.scroll}>
        <View style={s.header}>
          <Text style={s.title}>Progress</Text>
          <Text style={s.date}>{formatDate(today())}</Text>
        </View>

        <Text style={s.section}>TODAY</Text>
        <View style={s.row}>
          <StatCard
            icon="flame" iconBg="#FFF3E0" iconColor={C.orange}
            value={stats.todayCalories} unit="kcal" label="Calories" color={C.orange}
          />
          <StatCard
            icon="barbell" iconBg="#EEF0FF" iconColor={C.primary}
            value={stats.todayExercises} unit="done" label="Exercises" color={C.primary}
          />
        </View>

        <Text style={s.section}>THIS WEEK</Text>
        <View style={s.row}>
          <StatCard
            icon="calendar" iconBg="#E6FFF9" iconColor={C.teal}
            value={stats.weekWorkouts} unit="days" label="Workout Days" color={C.teal}
          />
          <StatCard
            icon="nutrition" iconBg="#FFF3E0" iconColor={C.orange}
            value={stats.weekAvgCals} unit="kcal" label="Avg Calories" color={C.orange}
          />
        </View>

        {stats.weekWorkouts > 0 && (
          <>
            <Text style={s.section}>RECENT WORKOUTS</Text>
            {stats.recentWorkouts.map((w) => (
              <View key={w.date} style={s.workoutCard}>
                <View style={s.workoutHeader}>
                  <Ionicons name="calendar-outline" size={14} color={C.sub} />
                  <Text style={s.workoutDate}>{formatDate(w.date)}</Text>
                  <View style={s.badge}>
                    <Text style={s.badgeTxt}>{w.exercises.length} exercises</Text>
                  </View>
                </View>
                {w.exercises.map((ex) => (
                  <View key={ex.id} style={s.exRow}>
                    <Ionicons name="checkmark-circle" size={15} color={C.teal} />
                    <Text style={s.exTxt}>
                      {ex.name}{ex.sets > 0 ? ` — ${ex.sets}×${ex.reps}` : ''}{ex.weight > 0 ? ` @ ${ex.weight}kg` : ''}
                    </Text>
                  </View>
                ))}
              </View>
            ))}
          </>
        )}

        {!hasData && (
          <View style={s.empty}>
            <Ionicons name="trophy-outline" size={72} color={C.sub} />
            <Text style={s.emptyTitle}>Start tracking!</Text>
            <Text style={s.emptySub}>Log workouts and meals to see your progress here.</Text>
          </View>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

function StatCard({ icon, iconBg, iconColor, value, unit, label, color }) {
  return (
    <View style={s.statCard}>
      <View style={[s.iconBox, { backgroundColor: iconBg }]}>
        <Ionicons name={icon} size={22} color={iconColor} />
      </View>
      <Text style={[s.statVal, { color }]}>
        {value}
        <Text style={s.statUnit}> {unit}</Text>
      </Text>
      <Text style={s.statLabel}>{label}</Text>
    </View>
  );
}

const s = StyleSheet.create({
  container: { flex: 1, backgroundColor: C.bg },
  scroll: { padding: 20, paddingBottom: 40 },
  header: { marginBottom: 20 },
  title: { fontSize: 28, fontWeight: '700', color: C.text },
  date: { fontSize: 14, color: C.sub, marginTop: 2 },
  section: {
    fontSize: 12, fontWeight: '700', color: C.sub,
    letterSpacing: 1, marginBottom: 10, marginTop: 4,
  },
  row: { flexDirection: 'row', gap: 12, marginBottom: 16 },
  statCard: {
    flex: 1, backgroundColor: C.card, borderRadius: 16, padding: 16,
    shadowColor: '#000', shadowOpacity: 0.06, shadowRadius: 8, elevation: 2,
  },
  iconBox: {
    width: 44, height: 44, borderRadius: 12,
    alignItems: 'center', justifyContent: 'center', marginBottom: 10,
  },
  statVal: { fontSize: 22, fontWeight: '700' },
  statUnit: { fontSize: 13, fontWeight: '400', color: C.sub },
  statLabel: { fontSize: 13, color: C.sub, marginTop: 2 },
  workoutCard: {
    backgroundColor: C.card, borderRadius: 16, padding: 16, marginBottom: 12,
    shadowColor: '#000', shadowOpacity: 0.06, shadowRadius: 8, elevation: 2,
  },
  workoutHeader: { flexDirection: 'row', alignItems: 'center', gap: 6, marginBottom: 10 },
  workoutDate: { fontSize: 14, fontWeight: '600', color: C.text, flex: 1 },
  badge: { backgroundColor: '#EEF0FF', borderRadius: 8, paddingHorizontal: 8, paddingVertical: 3 },
  badgeTxt: { fontSize: 11, color: C.primary, fontWeight: '600' },
  exRow: { flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 5 },
  exTxt: { fontSize: 14, color: C.sub },
  empty: { alignItems: 'center', paddingTop: 60 },
  emptyTitle: { fontSize: 20, fontWeight: '600', color: C.text, marginTop: 16 },
  emptySub: { fontSize: 14, color: C.sub, marginTop: 6, textAlign: 'center' },
});
