import React, { useState, useCallback } from 'react';
import { View, Text, StyleSheet, ScrollView, SafeAreaView, TouchableOpacity } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useFocusEffect } from '@react-navigation/native';
import { loadData } from '../utils/storage';
import { today, formatDate, getLastNDates, dayLabel } from '../utils/date';
import { getXPProgress } from '../utils/gamification';

const C = {
  purple: '#5B4FE9',
  teal: '#00C9A7',
  orange: '#FF9500',
  red: '#FF6B6B',
  blue: '#5B9FE9',
  gold: '#FFD700',
  bg: '#F2F4F8',
  card: '#FFFFFF',
  text: '#1C1C2E',
  sub: '#8B8FA8',
  border: '#E8EAF0',
};

export default function ProgressScreen() {
  const [data, setData] = useState({
    todayCalories: 0,
    todayExercises: 0,
    weekWorkouts: 0,
    weekAvgCals: 0,
    recentWorkouts: [],
    weekCalData: [],
    weekWorkoutData: [],
    consistency14: [],
    prs: {},
    stats: null,
  });

  useFocusEffect(
    useCallback(() => {
      (async () => {
        const todayKey = today();
        const last14 = getLastNDates(14);
        const last7 = last14.slice(7);

        const [allWorkouts, allDiet, userStats, prs] = await Promise.all([
          loadData('workouts'),
          loadData('diet'),
          loadData('userStats'),
          loadData('personalRecords'),
        ]);

        const workouts = allWorkouts || {};
        const diet = allDiet || {};

        const todayExercises = (workouts[todayKey] || []).length;
        const todayCalories = (diet[todayKey] || []).reduce((s, m) => s + m.calories, 0);

        // Week stats
        let weekWorkouts = 0;
        let totalCals = 0;
        let calDays = 0;
        const recentWorkouts = [];

        for (const date of last7) {
          const exs = workouts[date] || [];
          const mls = diet[date] || [];
          if (exs.length > 0) {
            weekWorkouts++;
            recentWorkouts.push({ date, exercises: exs });
          }
          if (mls.length > 0) {
            totalCals += mls.reduce((s, m) => s + m.calories, 0);
            calDays++;
          }
        }

        // Weekly calorie chart data
        const weekCalData = last7.map(date => {
          const mls = diet[date] || [];
          return {
            date,
            value: mls.reduce((s, m) => s + m.calories, 0),
            label: dayLabel(date),
          };
        });

        // Weekly workout sets chart data
        const weekWorkoutData = last7.map(date => {
          const exs = workouts[date] || [];
          return {
            date,
            value: exs.reduce((s, e) => s + (e.sets || 0), 0),
            label: dayLabel(date),
          };
        });

        // 14-day consistency (both workout and diet)
        const consistency14 = last14.map(date => {
          const hasWorkout = (workouts[date] || []).length > 0;
          const hasDiet = (diet[date] || []).length > 0;
          return { date, hasWorkout, hasDiet, isToday: date === todayKey };
        });

        setData({
          todayCalories,
          todayExercises,
          weekWorkouts,
          weekAvgCals: calDays > 0 ? Math.round(totalCals / calDays) : 0,
          recentWorkouts: recentWorkouts.reverse(),
          weekCalData,
          weekWorkoutData,
          consistency14,
          prs: prs || {},
          stats: userStats,
        });
      })();
    }, [])
  );

  const xpInfo = data.stats ? getXPProgress(data.stats.xp || 0) : null;
  const prEntries = Object.entries(data.prs).sort((a, b) => b[1].weight - a[1].weight);

  return (
    <SafeAreaView style={s.container}>
      <ScrollView contentContainerStyle={s.scroll} showsVerticalScrollIndicator={false}>
        <Text style={s.pageTitle}>Progress</Text>

        {/* Today Stats */}
        <Text style={s.section}>TODAY</Text>
        <View style={s.row}>
          <StatCard icon="flame" bg="#FFF3E0" color={C.orange}
            value={data.todayCalories} unit="kcal" label="Calories" />
          <StatCard icon="barbell" bg="#EEF0FF" color={C.purple}
            value={data.todayExercises} unit="done" label="Exercises" />
        </View>

        {/* Week Stats */}
        <Text style={s.section}>THIS WEEK</Text>
        <View style={s.row}>
          <StatCard icon="calendar" bg="#E6FFF9" color={C.teal}
            value={data.weekWorkouts} unit="days" label="Workout Days" />
          <StatCard icon="nutrition" bg="#FFF3E0" color={C.orange}
            value={data.weekAvgCals} unit="kcal" label="Avg Calories" />
        </View>

        {/* Calorie Bar Chart */}
        {data.weekCalData.length > 0 && (
          <View style={s.chartCard}>
            <Text style={s.chartTitle}>Calories This Week</Text>
            <BarChart
              data={data.weekCalData}
              color={C.orange}
              maxValue={Math.max(...data.weekCalData.map(d => d.value), 100)}
            />
          </View>
        )}

        {/* Workout Sets Chart */}
        {data.weekWorkoutData.some(d => d.value > 0) && (
          <View style={s.chartCard}>
            <Text style={s.chartTitle}>Sets Per Day</Text>
            <BarChart
              data={data.weekWorkoutData}
              color={C.purple}
              maxValue={Math.max(...data.weekWorkoutData.map(d => d.value), 1)}
            />
          </View>
        )}

        {/* 14-Day Consistency Grid */}
        <View style={s.consistencyCard}>
          <Text style={s.chartTitle}>14-Day Consistency</Text>
          <View style={s.legendRow}>
            <View style={s.legendItem}>
              <View style={[s.legendDot, { backgroundColor: C.purple }]} />
              <Text style={s.legendTxt}>Workout</Text>
            </View>
            <View style={s.legendItem}>
              <View style={[s.legendDot, { backgroundColor: C.teal }]} />
              <Text style={s.legendTxt}>Diet</Text>
            </View>
            <View style={s.legendItem}>
              <View style={[s.legendDot, { backgroundColor: C.gold }]} />
              <Text style={s.legendTxt}>Both</Text>
            </View>
          </View>
          <View style={s.grid}>
            {data.consistency14.map((d, i) => {
              const both = d.hasWorkout && d.hasDiet;
              const neither = !d.hasWorkout && !d.hasDiet;
              const bg = both ? C.gold
                : d.hasWorkout ? C.purple
                : d.hasDiet ? C.teal
                : '#E8EAF0';
              return (
                <View key={i} style={[s.gridCell, { backgroundColor: bg }, d.isToday && s.gridToday]}>
                  <Text style={[s.gridLabel, { color: neither ? C.sub : '#fff' }]}>
                    {dayLabel(d.date)}
                  </Text>
                </View>
              );
            })}
          </View>
        </View>

        {/* Personal Records */}
        {prEntries.length > 0 && (
          <View style={s.prCard}>
            <Text style={s.chartTitle}>Personal Records</Text>
            {prEntries.slice(0, 8).map(([name, pr]) => (
              <View key={name} style={s.prRow}>
                <View style={s.prIconBox}>
                  <Ionicons name="medal" size={16} color={C.gold} />
                </View>
                <View style={s.prInfo}>
                  <Text style={s.prName}>{name}</Text>
                  <Text style={s.prDate}>{formatDate(pr.date)}</Text>
                </View>
                <Text style={s.prWeight}>{pr.weight}kg</Text>
              </View>
            ))}
          </View>
        )}

        {/* Recent Workouts */}
        {data.weekWorkouts > 0 && (
          <>
            <Text style={s.section}>RECENT WORKOUTS</Text>
            {data.recentWorkouts.map(w => (
              <View key={w.date} style={s.workoutCard}>
                <View style={s.workoutHeader}>
                  <Ionicons name="calendar-outline" size={14} color={C.sub} />
                  <Text style={s.workoutDate}>{formatDate(w.date)}</Text>
                  <View style={s.badge}>
                    <Text style={s.badgeTxt}>{w.exercises.length} exercises</Text>
                  </View>
                </View>
                {w.exercises.map(ex => (
                  <View key={ex.id} style={s.exRow}>
                    <Ionicons name="checkmark-circle" size={15} color={C.teal} />
                    <Text style={s.exTxt}>
                      {ex.name}{ex.sets > 0 ? ` — ${ex.sets}×${ex.reps}` : ''}
                      {ex.weight > 0 ? ` @ ${ex.weight}kg` : ''}
                    </Text>
                  </View>
                ))}
              </View>
            ))}
          </>
        )}

        {data.weekWorkouts === 0 && data.todayCalories === 0 && (
          <View style={s.empty}>
            <Ionicons name="trophy-outline" size={72} color={C.sub} />
            <Text style={s.emptyTitle}>Start tracking!</Text>
            <Text style={s.emptySub}>Log workouts and meals to see your progress here.</Text>
          </View>
        )}

        <View style={{ height: 24 }} />
      </ScrollView>
    </SafeAreaView>
  );
}

function StatCard({ icon, bg, color, value, unit, label }) {
  return (
    <View style={s.statCard}>
      <View style={[s.iconBox, { backgroundColor: bg }]}>
        <Ionicons name={icon} size={22} color={color} />
      </View>
      <Text style={[s.statVal, { color }]}>
        {value}<Text style={s.statUnit}> {unit}</Text>
      </Text>
      <Text style={s.statLabel}>{label}</Text>
    </View>
  );
}

function BarChart({ data, color, maxValue }) {
  const max = maxValue || 1;
  return (
    <View style={{ flexDirection: 'row', alignItems: 'flex-end', height: 80, gap: 4, marginTop: 8 }}>
      {data.map((item, i) => {
        const pct = max > 0 ? item.value / max : 0;
        const barH = Math.max(pct * 70, item.value > 0 ? 4 : 0);
        const isToday = i === data.length - 1;
        return (
          <View key={i} style={{ flex: 1, alignItems: 'center', justifyContent: 'flex-end' }}>
            <View style={{
              height: barH,
              backgroundColor: isToday ? color : color + '70',
              borderRadius: 4,
              width: '100%',
              minHeight: item.value > 0 ? 4 : 0,
            }} />
            <Text style={{ fontSize: 10, color: C.sub, marginTop: 4 }}>{item.label}</Text>
          </View>
        );
      })}
    </View>
  );
}

const s = StyleSheet.create({
  container: { flex: 1, backgroundColor: C.bg },
  scroll: { padding: 20, paddingBottom: 40 },
  pageTitle: { fontSize: 28, fontWeight: '700', color: C.text, marginBottom: 16 },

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

  chartCard: {
    backgroundColor: C.card, borderRadius: 16, padding: 16, marginBottom: 14,
    shadowColor: '#000', shadowOpacity: 0.06, shadowRadius: 8, elevation: 2,
  },
  chartTitle: { fontSize: 15, fontWeight: '700', color: C.text, marginBottom: 4 },

  consistencyCard: {
    backgroundColor: C.card, borderRadius: 16, padding: 16, marginBottom: 14,
    shadowColor: '#000', shadowOpacity: 0.06, shadowRadius: 8, elevation: 2,
  },
  legendRow: { flexDirection: 'row', gap: 16, marginBottom: 12, marginTop: 4 },
  legendItem: { flexDirection: 'row', alignItems: 'center', gap: 5 },
  legendDot: { width: 10, height: 10, borderRadius: 5 },
  legendTxt: { fontSize: 12, color: C.sub },
  grid: { flexDirection: 'row', gap: 5, flexWrap: 'wrap' },
  gridCell: {
    width: 38, height: 38, borderRadius: 8,
    alignItems: 'center', justifyContent: 'center',
  },
  gridToday: { borderWidth: 2, borderColor: C.purple },
  gridLabel: { fontSize: 12, fontWeight: '700' },

  prCard: {
    backgroundColor: C.card, borderRadius: 16, padding: 16, marginBottom: 14,
    shadowColor: '#000', shadowOpacity: 0.06, shadowRadius: 8, elevation: 2,
  },
  prRow: {
    flexDirection: 'row', alignItems: 'center', gap: 12,
    paddingVertical: 10, borderBottomWidth: 1, borderBottomColor: C.border,
  },
  prIconBox: {
    width: 32, height: 32, borderRadius: 8,
    backgroundColor: '#FFFBE6', alignItems: 'center', justifyContent: 'center',
  },
  prInfo: { flex: 1 },
  prName: { fontSize: 14, fontWeight: '600', color: C.text },
  prDate: { fontSize: 12, color: C.sub },
  prWeight: { fontSize: 16, fontWeight: '700', color: C.gold },

  workoutCard: {
    backgroundColor: C.card, borderRadius: 16, padding: 16, marginBottom: 12,
    shadowColor: '#000', shadowOpacity: 0.06, shadowRadius: 8, elevation: 2,
  },
  workoutHeader: { flexDirection: 'row', alignItems: 'center', gap: 6, marginBottom: 10 },
  workoutDate: { fontSize: 14, fontWeight: '600', color: C.text, flex: 1 },
  badge: { backgroundColor: '#EEF0FF', borderRadius: 8, paddingHorizontal: 8, paddingVertical: 3 },
  badgeTxt: { fontSize: 11, color: C.purple, fontWeight: '600' },
  exRow: { flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 5 },
  exTxt: { fontSize: 14, color: C.sub },

  empty: { alignItems: 'center', paddingTop: 60 },
  emptyTitle: { fontSize: 20, fontWeight: '600', color: C.text, marginTop: 16 },
  emptySub: { fontSize: 14, color: C.sub, marginTop: 6, textAlign: 'center' },
});
