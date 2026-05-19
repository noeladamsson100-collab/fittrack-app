import React, { useState, useCallback } from 'react';
import {
  View, Text, StyleSheet, ScrollView, TouchableOpacity,
  SafeAreaView, Modal, TextInput, KeyboardAvoidingView, Platform,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useFocusEffect, useNavigation } from '@react-navigation/native';
import * as Haptics from 'expo-haptics';
import { loadData, saveData } from '../utils/storage';
import { today, getWeekDates } from '../utils/date';
import { getXPProgress, recordActivity, awardXP } from '../utils/gamification';
import { getTodayQuote } from '../constants/quotes';
import { CHALLENGE_DEFS } from '../constants/challengeDefs';
import ProgressRing from '../components/ProgressRing';
import CelebrationModal from '../components/CelebrationModal';

const C = {
  purple: '#5B4FE9',
  teal: '#00C9A7',
  orange: '#FF9500',
  blue: '#5B9FE9',
  bg: '#F2F4F8',
  card: '#FFFFFF',
  text: '#1C1C2E',
  sub: '#8B8FA8',
  border: '#E8EAF0',
};

const DEFAULT_PROFILE = { targetCalories: 2000, targetProtein: 150, targetWater: 2000, name: '' };

const getGreeting = () => {
  const h = new Date().getHours();
  if (h < 12) return 'Good morning';
  if (h < 17) return 'Good afternoon';
  return 'Good evening';
};

export default function HomeScreen() {
  const navigation = useNavigation();
  const todayKey = today();
  const quote = getTodayQuote();

  const [profile, setProfile] = useState(DEFAULT_PROFILE);
  const [calories, setCalories] = useState(0);
  const [protein, setProtein] = useState(0);
  const [water, setWater] = useState(0);
  const [exercises, setExercises] = useState(0);
  const [meals, setMeals] = useState(0);
  const [xpInfo, setXpInfo] = useState({ xp: 0, level: 1, progress: 0, levelName: 'Rookie', next: 200 });
  const [streak, setStreak] = useState(0);
  const [challenges, setChallenges] = useState([]);
  const [waterModal, setWaterModal] = useState(false);
  const [waterInput, setWaterInput] = useState('');
  const [celebration, setCelebration] = useState(null);

  useFocusEffect(
    useCallback(() => {
      (async () => {
        const [allWorkouts, allDiet, allWater, userStats, userProfile, completedIds] = await Promise.all([
          loadData('workouts'),
          loadData('diet'),
          loadData('water'),
          loadData('userStats'),
          loadData('userProfile'),
          loadData('completedChallenges'),
        ]);

        const prof = { ...DEFAULT_PROFILE, ...(userProfile || {}) };
        setProfile(prof);

        const todayExercises = ((allWorkouts || {})[todayKey] || []).length;
        const todayMeals = (allDiet || {})[todayKey] || [];
        const todayCals = todayMeals.reduce((s, m) => s + (m.calories || 0), 0);
        const todayProtein = todayMeals.reduce((s, m) => s + (m.protein || 0), 0);
        const todayWater = ((allWater || {})[todayKey] || 0);

        setExercises(todayExercises);
        setMeals(todayMeals.length);
        setCalories(todayCals);
        setProtein(todayProtein);
        setWater(todayWater);

        const stats = userStats || { xp: 0, currentStreak: 0 };
        setXpInfo(getXPProgress(stats.xp || 0));
        setStreak(stats.currentStreak || 0);

        const completed = completedIds || [];
        const weekDates = getWeekDates();
        const totalWorkouts = Object.values(allWorkouts || {}).filter(e => e.length > 0).length;
        const weekWorkouts = weekDates.filter(d => ((allWorkouts || {})[d] || []).length > 0).length;

        const activeDefs = CHALLENGE_DEFS.filter(c => !completed.includes(c.id)).slice(0, 3);
        setChallenges(activeDefs.map(c => {
          let current = 0;
          if (c.metric === 'totalWorkouts') current = totalWorkouts;
          else if (c.metric === 'weekWorkouts') current = weekWorkouts;
          else if (c.metric === 'streak') current = stats.currentStreak || 0;
          return { ...c, current: Math.min(current, c.target) };
        }));
      })();
    }, [])
  );

  const addWater = async (ml) => {
    await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    const allWater = await loadData('water') || {};
    const prev = allWater[todayKey] || 0;
    const newAmount = prev + ml;
    allWater[todayKey] = newAmount;
    await saveData('water', allWater);
    setWater(newAmount);

    const { streak: newStreak } = await recordActivity();
    setStreak(newStreak);

    const target = profile.targetWater || 2000;
    if (prev < target && newAmount >= target) {
      const result = await awardXP(15);
      setXpInfo(getXPProgress(result.xp));
      setCelebration({ icon: 'water', iconColor: C.blue, title: 'Water Goal Hit!', subtitle: `${(target / 1000).toFixed(1)}L done today`, xp: 15 });
    }
  };

  const logWaterCustom = async () => {
    const ml = parseInt(waterInput);
    if (!ml || ml <= 0) return;
    setWaterModal(false);
    setWaterInput('');
    await addWater(ml);
  };

  const calProgress = Math.min(calories / (profile.targetCalories || 2000), 1);
  const proteinProgress = Math.min(protein / (profile.targetProtein || 150), 1);
  const waterProgress = Math.min(water / (profile.targetWater || 2000), 1);

  return (
    <SafeAreaView style={s.container}>
      <ScrollView contentContainerStyle={s.scroll} showsVerticalScrollIndicator={false}>

        {/* Header */}
        <View style={s.header}>
          <View>
            <Text style={s.greeting}>{getGreeting()}{profile.name ? `, ${profile.name}` : ''}</Text>
            <Text style={s.levelLine}>Level {xpInfo.level} · {xpInfo.levelName}</Text>
          </View>
          <View style={s.streakBadge}>
            <Ionicons name="flame" size={18} color={C.orange} />
            <Text style={s.streakNum}>{streak}</Text>
          </View>
        </View>

        {/* XP Bar */}
        <View style={s.xpCard}>
          <View style={s.xpRow}>
            <Text style={s.xpLabel}>{xpInfo.xp} XP</Text>
            <Text style={s.xpLabel}>Next: {xpInfo.next} XP</Text>
          </View>
          <View style={s.xpBg}>
            <View style={[s.xpFill, { width: `${xpInfo.progress * 100}%` }]} />
          </View>
        </View>

        {/* Progress Rings */}
        <View style={s.ringsCard}>
          <Text style={s.sectionLabel}>TODAY'S GOALS</Text>
          <View style={s.ringsRow}>
            <ProgressRing
              size={90} strokeWidth={9}
              progress={calProgress} color={C.orange} trackColor="#FFF3E0"
              valueText={`${calories}`}
              label={`Calories\n${profile.targetCalories || 2000} kcal`}
            />
            <ProgressRing
              size={90} strokeWidth={9}
              progress={proteinProgress} color={C.purple} trackColor="#EEF0FF"
              valueText={`${protein.toFixed(0)}g`}
              label={`Protein\n${profile.targetProtein || 150}g goal`}
            />
            <ProgressRing
              size={90} strokeWidth={9}
              progress={waterProgress} color={C.blue} trackColor="#EEF5FF"
              valueText={`${(water / 1000).toFixed(1)}L`}
              label={`Water\n${((profile.targetWater || 2000) / 1000).toFixed(1)}L goal`}
            />
          </View>
        </View>

        {/* Activity Summary */}
        <View style={s.activityCard}>
          <Text style={s.sectionLabel}>TODAY'S ACTIVITY</Text>
          <View style={s.activityRow}>
            <ActivityItem icon="barbell" bg="#EEF0FF" color={C.purple} value={exercises} label="Exercises" />
            <View style={s.sep} />
            <ActivityItem icon="nutrition" bg="#E6FFF9" color={C.teal} value={meals} label="Meals" />
            <View style={s.sep} />
            <ActivityItem icon="water" bg="#EEF5FF" color={C.blue} value={`${water}ml`} label="Water" />
          </View>
        </View>

        {/* Quick Log */}
        <Text style={s.sectionTitle}>Quick Log</Text>
        <View style={s.quickRow}>
          <QuickBtn icon="barbell" label="Workout" color={C.purple} bg="#EEF0FF"
            onPress={() => navigation.navigate('Workout')} />
          <QuickBtn icon="nutrition" label="Meal" color={C.teal} bg="#E6FFF9"
            onPress={() => navigation.navigate('Diet')} />
          <QuickBtn icon="water" label="Water" color={C.blue} bg="#EEF5FF"
            onPress={() => setWaterModal(true)} />
        </View>

        <View style={s.waterChips}>
          {[150, 250, 500].map(ml => (
            <TouchableOpacity key={ml} style={s.waterChip} onPress={() => addWater(ml)}>
              <Ionicons name="add" size={13} color={C.blue} />
              <Text style={s.waterChipTxt}>{ml}ml</Text>
            </TouchableOpacity>
          ))}
        </View>

        {/* Daily Quote */}
        <View style={s.quoteCard}>
          <Ionicons name="flame" size={20} color={C.orange} />
          <Text style={s.quoteText}>"{quote.text}"</Text>
        </View>

        {/* Challenges Preview */}
        {challenges.length > 0 && (
          <View>
            <View style={s.challengeHeader}>
              <Text style={s.sectionTitle}>Active Challenges</Text>
              <TouchableOpacity onPress={() => navigation.navigate('Challenges')}>
                <Text style={s.seeAll}>See all →</Text>
              </TouchableOpacity>
            </View>
            {challenges.map(c => (
              <View key={c.id} style={s.challengeCard}>
                <View style={[s.challengeIcon, { backgroundColor: c.bgColor }]}>
                  <Ionicons name={c.icon} size={20} color={c.color} />
                </View>
                <View style={s.challengeInfo}>
                  <View style={s.challengeTitleRow}>
                    <Text style={s.challengeTitle}>{c.title}</Text>
                    <Text style={s.cCount}>{c.current}/{c.target}</Text>
                  </View>
                  <Text style={s.challengeDesc}>{c.description}</Text>
                  <View style={s.cBar}>
                    <View style={[s.cFill, { width: `${(c.current / c.target) * 100}%`, backgroundColor: c.color }]} />
                  </View>
                </View>
                <View style={[s.xpPill, { backgroundColor: c.bgColor }]}>
                  <Text style={[s.xpPillTxt, { color: c.color }]}>+{c.xp} XP</Text>
                </View>
              </View>
            ))}
          </View>
        )}

        <View style={{ height: 28 }} />
      </ScrollView>

      <Modal visible={waterModal} transparent animationType="slide">
        <KeyboardAvoidingView style={s.overlay} behavior={Platform.OS === 'ios' ? 'padding' : 'height'}>
          <View style={s.sheet}>
            <Text style={s.sheetTitle}>Log Water</Text>
            <TextInput
              style={s.input}
              placeholder="Amount in ml (e.g. 500)"
              placeholderTextColor={C.sub}
              keyboardType="numeric"
              value={waterInput}
              onChangeText={setWaterInput}
              autoFocus
            />
            <View style={s.btnRow}>
              <TouchableOpacity style={s.cancelBtn} onPress={() => { setWaterModal(false); setWaterInput(''); }}>
                <Text style={s.cancelTxt}>Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity style={s.saveBtn} onPress={logWaterCustom}>
                <Text style={s.saveTxt}>Log</Text>
              </TouchableOpacity>
            </View>
          </View>
        </KeyboardAvoidingView>
      </Modal>

      <CelebrationModal
        visible={!!celebration}
        icon={celebration?.icon}
        iconColor={celebration?.iconColor}
        title={celebration?.title}
        subtitle={celebration?.subtitle}
        xp={celebration?.xp}
        onHide={() => setCelebration(null)}
      />
    </SafeAreaView>
  );
}

function ActivityItem({ icon, bg, color, value, label }) {
  return (
    <View style={s.activityItem}>
      <View style={[s.activityIconBox, { backgroundColor: bg }]}>
        <Ionicons name={icon} size={18} color={color} />
      </View>
      <Text style={[s.activityVal, { color }]}>{value}</Text>
      <Text style={s.activityLbl}>{label}</Text>
    </View>
  );
}

function QuickBtn({ icon, label, color, bg, onPress }) {
  return (
    <TouchableOpacity style={[s.quickBtn, { backgroundColor: bg }]} onPress={onPress}>
      <View style={[s.quickIconBox, { backgroundColor: color + '28' }]}>
        <Ionicons name={icon} size={22} color={color} />
      </View>
      <Text style={[s.quickLabel, { color }]}>{label}</Text>
    </TouchableOpacity>
  );
}

const s = StyleSheet.create({
  container: { flex: 1, backgroundColor: C.bg },
  scroll: { padding: 20, paddingTop: 12, paddingBottom: 40 },

  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 },
  greeting: { fontSize: 22, fontWeight: '700', color: C.text },
  levelLine: { fontSize: 13, color: C.sub, marginTop: 2 },
  streakBadge: {
    flexDirection: 'row', alignItems: 'center', gap: 4,
    backgroundColor: '#FFF3E0', borderRadius: 20, paddingHorizontal: 12, paddingVertical: 7,
  },
  streakNum: { fontSize: 16, fontWeight: '800', color: C.orange },

  xpCard: {
    backgroundColor: C.card, borderRadius: 14, padding: 14, marginBottom: 14,
    shadowColor: '#000', shadowOpacity: 0.05, shadowRadius: 8, elevation: 2,
  },
  xpRow: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 8 },
  xpLabel: { fontSize: 12, color: C.sub, fontWeight: '600' },
  xpBg: { height: 7, backgroundColor: '#EBEBEB', borderRadius: 4 },
  xpFill: { height: 7, borderRadius: 4, backgroundColor: C.purple },

  ringsCard: {
    backgroundColor: C.card, borderRadius: 16, padding: 16, marginBottom: 14,
    shadowColor: '#000', shadowOpacity: 0.05, shadowRadius: 8, elevation: 2,
  },
  sectionLabel: { fontSize: 11, fontWeight: '700', color: C.sub, letterSpacing: 1, marginBottom: 16 },
  ringsRow: { flexDirection: 'row', justifyContent: 'space-around', alignItems: 'flex-start' },

  activityCard: {
    backgroundColor: C.card, borderRadius: 16, padding: 16, marginBottom: 14,
    shadowColor: '#000', shadowOpacity: 0.05, shadowRadius: 8, elevation: 2,
  },
  activityRow: { flexDirection: 'row', alignItems: 'center' },
  activityItem: { flex: 1, alignItems: 'center', gap: 6 },
  activityIconBox: { width: 40, height: 40, borderRadius: 10, alignItems: 'center', justifyContent: 'center' },
  activityVal: { fontSize: 17, fontWeight: '700' },
  activityLbl: { fontSize: 11, color: C.sub },
  sep: { width: 1, height: 44, backgroundColor: C.border },

  sectionTitle: { fontSize: 16, fontWeight: '700', color: C.text, marginBottom: 12 },

  quickRow: { flexDirection: 'row', gap: 10, marginBottom: 10 },
  quickBtn: {
    flex: 1, borderRadius: 14, padding: 14, alignItems: 'center', gap: 8,
    shadowColor: '#000', shadowOpacity: 0.04, shadowRadius: 6, elevation: 1,
  },
  quickIconBox: { width: 44, height: 44, borderRadius: 12, alignItems: 'center', justifyContent: 'center' },
  quickLabel: { fontSize: 13, fontWeight: '600' },

  waterChips: { flexDirection: 'row', gap: 8, marginBottom: 14 },
  waterChip: {
    flexDirection: 'row', alignItems: 'center', gap: 4,
    backgroundColor: '#EEF5FF', borderRadius: 20, paddingHorizontal: 12, paddingVertical: 7,
  },
  waterChipTxt: { fontSize: 13, fontWeight: '600', color: C.blue },

  quoteCard: {
    backgroundColor: C.card, borderRadius: 16, padding: 18, marginBottom: 14, gap: 10,
    borderLeftWidth: 3, borderLeftColor: C.orange,
    shadowColor: '#000', shadowOpacity: 0.05, shadowRadius: 8, elevation: 2,
  },
  quoteText: { fontSize: 15, color: C.text, fontStyle: 'italic', lineHeight: 22 },

  challengeHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 },
  seeAll: { fontSize: 13, color: C.purple, fontWeight: '600' },
  challengeCard: {
    backgroundColor: C.card, borderRadius: 16, padding: 14, marginBottom: 10,
    flexDirection: 'row', alignItems: 'center', gap: 12,
    shadowColor: '#000', shadowOpacity: 0.05, shadowRadius: 8, elevation: 2,
  },
  challengeIcon: { width: 44, height: 44, borderRadius: 12, alignItems: 'center', justifyContent: 'center' },
  challengeInfo: { flex: 1 },
  challengeTitleRow: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 2 },
  challengeTitle: { fontSize: 14, fontWeight: '700', color: C.text },
  cCount: { fontSize: 12, color: C.sub, fontWeight: '600' },
  challengeDesc: { fontSize: 12, color: C.sub, marginBottom: 8 },
  cBar: { height: 5, backgroundColor: '#F0F0F0', borderRadius: 3 },
  cFill: { height: 5, borderRadius: 3 },
  xpPill: { borderRadius: 20, paddingHorizontal: 9, paddingVertical: 5 },
  xpPillTxt: { fontSize: 11, fontWeight: '700' },

  overlay: { flex: 1, justifyContent: 'flex-end', backgroundColor: 'rgba(0,0,0,0.4)' },
  sheet: {
    backgroundColor: C.card, borderTopLeftRadius: 24, borderTopRightRadius: 24,
    padding: 24, paddingBottom: 40,
  },
  sheetTitle: { fontSize: 20, fontWeight: '700', color: C.text, marginBottom: 20 },
  input: {
    borderWidth: 1, borderColor: C.border, borderRadius: 12,
    padding: 14, fontSize: 16, color: C.text, marginBottom: 16, backgroundColor: '#FAFBFC',
  },
  btnRow: { flexDirection: 'row', gap: 12 },
  cancelBtn: { flex: 1, padding: 15, borderRadius: 12, borderWidth: 1, borderColor: C.border, alignItems: 'center' },
  cancelTxt: { fontSize: 16, color: C.sub, fontWeight: '600' },
  saveBtn: { flex: 2, padding: 15, borderRadius: 12, backgroundColor: C.blue, alignItems: 'center' },
  saveTxt: { fontSize: 16, color: '#fff', fontWeight: '600' },
});
