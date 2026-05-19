import React, { useState, useCallback } from 'react';
import { View, Text, StyleSheet, ScrollView, SafeAreaView } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useFocusEffect } from '@react-navigation/native';
import { loadData } from '../utils/storage';
import { getXPProgress, computeChallengeMetrics } from '../utils/gamification';
import { CHALLENGE_DEFS } from '../constants/challengeDefs';

const C = {
  purple: '#5B4FE9',
  teal: '#00C9A7',
  orange: '#FF9500',
  gold: '#FFD700',
  bg: '#F2F4F8',
  card: '#FFFFFF',
  text: '#1C1C2E',
  sub: '#8B8FA8',
  border: '#E8EAF0',
};

export default function ChallengesScreen() {
  const [xpInfo, setXpInfo] = useState({ xp: 0, level: 1, progress: 0, levelName: 'Rookie', next: 200 });
  const [streak, setStreak] = useState(0);
  const [active, setActive] = useState([]);
  const [completed, setCompleted] = useState([]);
  const [locked, setLocked] = useState([]);

  useFocusEffect(
    useCallback(() => {
      (async () => {
        const [stats, userProfile, completedIds] = await Promise.all([
          loadData('userStats'),
          loadData('userProfile'),
          loadData('completedChallenges'),
        ]);

        const s = stats || { xp: 0, currentStreak: 0 };
        setXpInfo(getXPProgress(s.xp || 0));
        setStreak(s.currentStreak || 0);

        const completedSet = new Set(completedIds || []);
        const metrics = await computeChallengeMetrics(userProfile);

        const activeList = [];
        const completedList = [];
        const lockedList = [];

        for (const def of CHALLENGE_DEFS) {
          const current = Math.min(metrics[def.metric] || 0, def.target);
          const progress = current / def.target;
          const enriched = { ...def, current, progress };

          if (completedSet.has(def.id)) {
            completedList.push(enriched);
          } else if (current >= def.target) {
            // Should have been completed — show as completed
            completedList.push({ ...enriched, progress: 1 });
          } else {
            if (current > 0) {
              activeList.push(enriched);
            } else {
              lockedList.push(enriched);
            }
          }
        }

        setActive(activeList);
        setCompleted(completedList);
        setLocked(lockedList);
      })();
    }, [])
  );

  return (
    <SafeAreaView style={s.container}>
      <ScrollView contentContainerStyle={s.scroll} showsVerticalScrollIndicator={false}>

        <Text style={s.pageTitle}>Challenges</Text>

        {/* XP Level Card */}
        <View style={s.levelCard}>
          <View style={s.levelTop}>
            <View>
              <Text style={s.levelName}>{xpInfo.levelName}</Text>
              <Text style={s.levelSub}>Level {xpInfo.level}</Text>
            </View>
            <View style={s.streakBadge}>
              <Ionicons name="flame" size={18} color={C.orange} />
              <Text style={s.streakNum}>{streak}</Text>
              <Text style={s.streakLbl}>day streak</Text>
            </View>
          </View>
          <View style={s.xpRow}>
            <Text style={s.xpLabel}>{xpInfo.xp} XP</Text>
            <Text style={s.xpLabel}>{xpInfo.next} XP to Level {xpInfo.level + 1}</Text>
          </View>
          <View style={s.xpBg}>
            <View style={[s.xpFill, { width: `${xpInfo.progress * 100}%` }]} />
          </View>
        </View>

        {/* Active Challenges */}
        {active.length > 0 && (
          <>
            <Text style={s.section}>IN PROGRESS</Text>
            {active.map(c => (
              <ChallengeCard key={c.id} challenge={c} />
            ))}
          </>
        )}

        {/* Locked (not started) */}
        {locked.length > 0 && (
          <>
            <Text style={s.section}>UPCOMING</Text>
            {locked.map(c => (
              <ChallengeCard key={c.id} challenge={c} />
            ))}
          </>
        )}

        {/* Completed */}
        {completed.length > 0 && (
          <>
            <Text style={s.section}>COMPLETED</Text>
            <View style={s.badgesGrid}>
              {completed.map(c => (
                <View key={c.id} style={s.completedBadge}>
                  <View style={[s.badgeIcon, { backgroundColor: c.bgColor }]}>
                    <Ionicons name={c.icon} size={22} color={c.color} />
                    <View style={s.checkOverlay}>
                      <Ionicons name="checkmark" size={12} color="#fff" />
                    </View>
                  </View>
                  <Text style={s.badgeName} numberOfLines={2}>{c.title}</Text>
                  <Text style={s.badgeXp}>+{c.xp} XP</Text>
                </View>
              ))}
            </View>
          </>
        )}

        {active.length === 0 && locked.length === 0 && completed.length === 0 && (
          <View style={s.empty}>
            <Ionicons name="trophy-outline" size={64} color={C.sub} />
            <Text style={s.emptyTitle}>No challenges yet</Text>
            <Text style={s.emptySub}>Log workouts and meals to unlock challenges</Text>
          </View>
        )}

        <View style={{ height: 24 }} />
      </ScrollView>
    </SafeAreaView>
  );
}

function ChallengeCard({ challenge: c }) {
  const pct = Math.round(c.progress * 100);
  return (
    <View style={s.challengeCard}>
      <View style={[s.challengeIcon, { backgroundColor: c.bgColor }]}>
        <Ionicons name={c.icon} size={22} color={c.color} />
      </View>
      <View style={s.challengeBody}>
        <View style={s.challengeTopRow}>
          <Text style={s.challengeTitle}>{c.title}</Text>
          <View style={[s.xpChip, { backgroundColor: c.bgColor }]}>
            <Text style={[s.xpChipTxt, { color: c.color }]}>+{c.xp} XP</Text>
          </View>
        </View>
        <Text style={s.challengeDesc}>{c.description}</Text>
        <View style={s.progressRow}>
          <View style={s.progressBg}>
            <View style={[s.progressFill, { width: `${pct}%`, backgroundColor: c.color }]} />
          </View>
          <Text style={s.progressTxt}>{c.current}/{c.target}</Text>
        </View>
      </View>
    </View>
  );
}

const s = StyleSheet.create({
  container: { flex: 1, backgroundColor: C.bg },
  scroll: { padding: 20, paddingBottom: 40 },
  pageTitle: { fontSize: 28, fontWeight: '700', color: C.text, marginBottom: 16 },

  levelCard: {
    backgroundColor: C.card, borderRadius: 20, padding: 20, marginBottom: 20,
    shadowColor: '#000', shadowOpacity: 0.06, shadowRadius: 12, elevation: 3,
  },
  levelTop: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 16 },
  levelName: { fontSize: 22, fontWeight: '800', color: C.text },
  levelSub: { fontSize: 14, color: C.sub, marginTop: 2 },
  streakBadge: { alignItems: 'center', backgroundColor: '#FFF3E0', borderRadius: 12, padding: 10 },
  streakNum: { fontSize: 22, fontWeight: '800', color: C.orange },
  streakLbl: { fontSize: 11, color: C.sub },
  xpRow: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 8 },
  xpLabel: { fontSize: 12, color: C.sub, fontWeight: '600' },
  xpBg: { height: 8, backgroundColor: C.border, borderRadius: 4 },
  xpFill: { height: 8, borderRadius: 4, backgroundColor: C.purple },

  section: {
    fontSize: 12, fontWeight: '700', color: C.sub,
    letterSpacing: 1, marginBottom: 12, marginTop: 4,
  },

  challengeCard: {
    backgroundColor: C.card, borderRadius: 16, padding: 16, marginBottom: 12,
    flexDirection: 'row', gap: 14,
    shadowColor: '#000', shadowOpacity: 0.06, shadowRadius: 8, elevation: 2,
  },
  challengeIcon: {
    width: 52, height: 52, borderRadius: 14,
    alignItems: 'center', justifyContent: 'center', flexShrink: 0,
  },
  challengeBody: { flex: 1 },
  challengeTopRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 4 },
  challengeTitle: { fontSize: 15, fontWeight: '700', color: C.text },
  challengeDesc: { fontSize: 13, color: C.sub, marginBottom: 10 },
  progressRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  progressBg: { flex: 1, height: 6, backgroundColor: '#F0F0F0', borderRadius: 3 },
  progressFill: { height: 6, borderRadius: 3 },
  progressTxt: { fontSize: 12, color: C.sub, fontWeight: '600', minWidth: 32 },
  xpChip: { borderRadius: 20, paddingHorizontal: 8, paddingVertical: 3 },
  xpChipTxt: { fontSize: 11, fontWeight: '700' },

  badgesGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 12, marginBottom: 8 },
  completedBadge: { width: 90, alignItems: 'center', gap: 6 },
  badgeIcon: {
    width: 56, height: 56, borderRadius: 16,
    alignItems: 'center', justifyContent: 'center',
  },
  checkOverlay: {
    position: 'absolute', bottom: -2, right: -2,
    width: 18, height: 18, borderRadius: 9,
    backgroundColor: '#34C759', alignItems: 'center', justifyContent: 'center',
  },
  badgeName: { fontSize: 12, color: C.text, fontWeight: '600', textAlign: 'center', lineHeight: 16 },
  badgeXp: { fontSize: 11, color: C.sub },

  empty: { alignItems: 'center', paddingTop: 60 },
  emptyTitle: { fontSize: 18, fontWeight: '600', color: C.text, marginTop: 16 },
  emptySub: { fontSize: 14, color: C.sub, marginTop: 4, textAlign: 'center' },
});
