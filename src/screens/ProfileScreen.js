import React, { useState, useCallback } from 'react';
import {
  View, Text, StyleSheet, ScrollView, SafeAreaView,
  TouchableOpacity, TextInput, Alert,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useFocusEffect } from '@react-navigation/native';
import * as Haptics from 'expo-haptics';
import { loadData, saveData } from '../utils/storage';
import { useApp } from '../utils/AppContext';
import { getXPProgress, getLevelName, DEFAULT_STATS } from '../utils/gamification';
import { formatDate } from '../utils/date';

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

const GOALS = [
  { id: 'fat_loss', label: 'Fat Loss', icon: 'trending-down', color: '#FF6B6B' },
  { id: 'muscle_gain', label: 'Muscle Gain', icon: 'barbell', color: C.purple },
  { id: 'maintenance', label: 'Maintenance', icon: 'infinite', color: C.teal },
  { id: 'performance', label: 'Performance', icon: 'flash', color: C.orange },
];

const DEFAULT_PROFILE = {
  name: '',
  email: '',
  goal: 'muscle_gain',
  targetCalories: 2000,
  targetProtein: 150,
  targetWater: 2000,
};

export default function ProfileScreen() {
  const { logout, deleteAccount } = useApp();
  const [profile, setProfile] = useState(DEFAULT_PROFILE);
  const [stats, setStats] = useState(DEFAULT_STATS);
  const [prs, setPrs] = useState({});
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState(DEFAULT_PROFILE);

  useFocusEffect(
    useCallback(() => {
      (async () => {
        const [userProfile, userStats, personalRecords] = await Promise.all([
          loadData('userProfile'),
          loadData('userStats'),
          loadData('personalRecords'),
        ]);
        const prof = { ...DEFAULT_PROFILE, ...(userProfile || {}) };
        setProfile(prof);
        setDraft(prof);
        setStats(userStats || DEFAULT_STATS);
        setPrs(personalRecords || {});
      })();
    }, [])
  );

  const saveProfile = async () => {
    await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    const updated = {
      ...draft,
      targetCalories: parseInt(draft.targetCalories) || 2000,
      targetProtein: parseInt(draft.targetProtein) || 150,
      targetWater: parseInt(draft.targetWater) || 2000,
    };
    await saveData('userProfile', updated);
    setProfile(updated);
    setEditing(false);
  };

  const resetProgress = () => {
    Alert.alert(
      'Reset All Progress?',
      'This will clear all XP, streaks, and challenge progress. Your workout and meal logs will be kept.',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Reset', style: 'destructive', onPress: async () => {
            await saveData('userStats', DEFAULT_STATS);
            await saveData('completedChallenges', []);
            setStats(DEFAULT_STATS);
          },
        },
      ]
    );
  };

  const handleLogout = () => {
    Alert.alert(
      'Log Out?',
      'You\'ll be taken back to the welcome screen. Your data will be kept.',
      [
        { text: 'Cancel', style: 'cancel' },
        { text: 'Log Out', style: 'destructive', onPress: logout },
      ]
    );
  };

  const handleDeleteAccount = () => {
    Alert.alert(
      'Delete Account?',
      'This will permanently erase ALL your data — workouts, meals, progress, and settings. This cannot be undone.',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete Everything', style: 'destructive', onPress: () => {
            Alert.alert(
              'Are you absolutely sure?',
              'Every piece of data will be gone forever.',
              [
                { text: 'Cancel', style: 'cancel' },
                { text: 'Yes, Delete', style: 'destructive', onPress: deleteAccount },
              ]
            );
          },
        },
      ]
    );
  };

  const xpInfo = getXPProgress(stats.xp || 0);
  const prEntries = Object.entries(prs).sort((a, b) => b[1].weight - a[1].weight);
  const selectedGoal = GOALS.find(g => g.id === profile.goal) || GOALS[1];

  return (
    <SafeAreaView style={s.container}>
      <ScrollView contentContainerStyle={s.scroll} showsVerticalScrollIndicator={false}>

        {/* Profile Header */}
        <View style={s.profileCard}>
          <View style={s.avatarWrap}>
            <View style={s.avatar}>
              <Ionicons name="person" size={32} color="#fff" />
            </View>
            <View style={s.levelBadge}>
              <Text style={s.levelBadgeTxt}>{xpInfo.level}</Text>
            </View>
          </View>
          <View style={s.profileInfo}>
            <Text style={s.profileName}>{profile.name || 'Athlete'}</Text>
            {!!profile.email && (
              <Text style={s.profileEmail}>{profile.email}</Text>
            )}
            <Text style={s.profileLevel}>{xpInfo.levelName} · Level {xpInfo.level}</Text>
            <View style={s.goalTag}>
              <Ionicons name={selectedGoal.icon} size={12} color={selectedGoal.color} />
              <Text style={[s.goalTagTxt, { color: selectedGoal.color }]}>{selectedGoal.label}</Text>
            </View>
          </View>
          <TouchableOpacity style={s.editBtn} onPress={() => setEditing(!editing)}>
            <Ionicons name={editing ? 'close' : 'create-outline'} size={20} color={C.purple} />
          </TouchableOpacity>
        </View>

        {/* XP Progress */}
        <View style={s.xpCard}>
          <View style={s.xpRow}>
            <Text style={s.xpLabel}>{xpInfo.xp} XP</Text>
            <Text style={s.xpLabel}>Next: {xpInfo.next} XP</Text>
          </View>
          <View style={s.xpBg}>
            <View style={[s.xpFill, { width: `${xpInfo.progress * 100}%` }]} />
          </View>
        </View>

        {/* Stats Row */}
        <Text style={s.section}>MY STATS</Text>
        <View style={s.statsRow}>
          <StatItem icon="flame" bg="#FFF3E0" color={C.orange}
            value={stats.currentStreak || 0} label="Streak" unit="days" />
          <StatItem icon="trophy" bg="#FFFBE6" color={C.gold}
            value={stats.longestStreak || 0} label="Best Streak" unit="days" />
          <StatItem icon="barbell" bg="#EEF0FF" color={C.purple}
            value={stats.totalWorkouts || 0} label="Workouts" unit="total" />
        </View>

        {/* Edit Form */}
        {editing && (
          <View style={s.editCard}>
            <Text style={s.editTitle}>Edit Profile</Text>
            <Text style={s.inputLabel}>Name</Text>
            <TextInput
              style={s.input}
              placeholder="Your name"
              placeholderTextColor={C.sub}
              value={draft.name}
              onChangeText={v => setDraft({ ...draft, name: v })}
            />

            <Text style={s.inputLabel}>Email Address</Text>
            <TextInput
              style={s.input}
              placeholder="you@example.com"
              placeholderTextColor={C.sub}
              value={draft.email || ''}
              onChangeText={v => setDraft({ ...draft, email: v })}
              keyboardType="email-address"
              autoCapitalize="none"
              autoCorrect={false}
            />

            <Text style={s.inputLabel}>Goal</Text>
            <View style={s.goalRow}>
              {GOALS.map(g => (
                <TouchableOpacity
                  key={g.id}
                  style={[s.goalBtn, draft.goal === g.id && { backgroundColor: g.color, borderColor: g.color }]}
                  onPress={() => setDraft({ ...draft, goal: g.id })}
                >
                  <Ionicons name={g.icon} size={16} color={draft.goal === g.id ? '#fff' : C.sub} />
                  <Text style={[s.goalBtnTxt, draft.goal === g.id && { color: '#fff' }]}>{g.label}</Text>
                </TouchableOpacity>
              ))}
            </View>

            <Text style={s.inputLabel}>Daily Calorie Target (kcal)</Text>
            <TextInput
              style={s.input}
              keyboardType="numeric"
              value={String(draft.targetCalories)}
              onChangeText={v => setDraft({ ...draft, targetCalories: v })}
            />

            <Text style={s.inputLabel}>Daily Protein Target (g)</Text>
            <TextInput
              style={s.input}
              keyboardType="numeric"
              value={String(draft.targetProtein)}
              onChangeText={v => setDraft({ ...draft, targetProtein: v })}
            />

            <Text style={s.inputLabel}>Daily Water Target (ml)</Text>
            <TextInput
              style={s.input}
              keyboardType="numeric"
              value={String(draft.targetWater)}
              onChangeText={v => setDraft({ ...draft, targetWater: v })}
            />

            <TouchableOpacity style={s.saveBtn} onPress={saveProfile}>
              <Text style={s.saveBtnTxt}>Save Changes</Text>
            </TouchableOpacity>
          </View>
        )}

        {/* Daily Targets (view mode) */}
        {!editing && (
          <View style={s.targetsCard}>
            <Text style={s.editTitle}>Daily Targets</Text>
            <View style={s.targetRow}>
              <TargetItem icon="flame" color={C.orange} label="Calories" value={`${profile.targetCalories} kcal`} />
              <TargetItem icon="fitness" color={C.purple} label="Protein" value={`${profile.targetProtein}g`} />
              <TargetItem icon="water" color="#5B9FE9" label="Water" value={`${(profile.targetWater / 1000).toFixed(1)}L`} />
            </View>
          </View>
        )}

        {/* Personal Records */}
        {prEntries.length > 0 && (
          <View style={s.prCard}>
            <Text style={s.editTitle}>Personal Records</Text>
            {prEntries.map(([name, pr]) => (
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

        {/* Account actions */}
        <Text style={s.section}>ACCOUNT</Text>
        <View style={s.accountCard}>
          <TouchableOpacity style={s.accountRow} onPress={resetProgress}>
            <View style={[s.accountIcon, { backgroundColor: '#F2F4F8' }]}>
              <Ionicons name="refresh-outline" size={18} color={C.sub} />
            </View>
            <Text style={s.accountTxt}>Reset Progress</Text>
            <Ionicons name="chevron-forward" size={16} color={C.sub} />
          </TouchableOpacity>

          <View style={s.accountDivider} />

          <TouchableOpacity style={s.accountRow} onPress={handleLogout}>
            <View style={[s.accountIcon, { backgroundColor: '#FFF3E0' }]}>
              <Ionicons name="log-out-outline" size={18} color="#FF9500" />
            </View>
            <Text style={[s.accountTxt, { color: '#FF9500' }]}>Log Out</Text>
            <Ionicons name="chevron-forward" size={16} color="#FF9500" />
          </TouchableOpacity>

          <View style={s.accountDivider} />

          <TouchableOpacity style={s.accountRow} onPress={handleDeleteAccount}>
            <View style={[s.accountIcon, { backgroundColor: '#FFF0F0' }]}>
              <Ionicons name="trash-outline" size={18} color="#FF6B6B" />
            </View>
            <Text style={[s.accountTxt, { color: '#FF6B6B' }]}>Delete Account</Text>
            <Ionicons name="chevron-forward" size={16} color="#FF6B6B" />
          </TouchableOpacity>
        </View>

        <View style={{ height: 32 }} />
      </ScrollView>
    </SafeAreaView>
  );
}

function StatItem({ icon, bg, color, value, label, unit }) {
  return (
    <View style={s.statItem}>
      <View style={[s.statIconBox, { backgroundColor: bg }]}>
        <Ionicons name={icon} size={20} color={color} />
      </View>
      <Text style={[s.statVal, { color }]}>{value}</Text>
      <Text style={s.statUnit}>{unit}</Text>
      <Text style={s.statLabel}>{label}</Text>
    </View>
  );
}

function TargetItem({ icon, color, label, value }) {
  return (
    <View style={s.targetItem}>
      <Ionicons name={icon} size={18} color={color} />
      <Text style={[s.targetVal, { color }]}>{value}</Text>
      <Text style={s.targetLabel}>{label}</Text>
    </View>
  );
}

const s = StyleSheet.create({
  container: { flex: 1, backgroundColor: C.bg },
  scroll: { padding: 20, paddingBottom: 40 },

  profileCard: {
    backgroundColor: C.card, borderRadius: 20, padding: 20, marginBottom: 14,
    flexDirection: 'row', alignItems: 'center', gap: 16,
    shadowColor: '#000', shadowOpacity: 0.06, shadowRadius: 8, elevation: 2,
  },
  avatarWrap: { position: 'relative' },
  avatar: {
    width: 64, height: 64, borderRadius: 32,
    backgroundColor: C.purple, alignItems: 'center', justifyContent: 'center',
  },
  levelBadge: {
    position: 'absolute', bottom: -2, right: -2,
    width: 22, height: 22, borderRadius: 11,
    backgroundColor: C.gold, alignItems: 'center', justifyContent: 'center',
    borderWidth: 2, borderColor: C.card,
  },
  levelBadgeTxt: { fontSize: 11, fontWeight: '800', color: '#1C1C2E' },
  profileInfo: { flex: 1 },
  profileName: { fontSize: 20, fontWeight: '700', color: C.text },
  profileEmail: { fontSize: 13, color: C.sub, marginTop: 1 },
  profileLevel: { fontSize: 13, color: C.sub, marginTop: 2 },
  goalTag: {
    flexDirection: 'row', alignItems: 'center', gap: 4, marginTop: 6,
    backgroundColor: C.bg, borderRadius: 10, paddingHorizontal: 8, paddingVertical: 3, alignSelf: 'flex-start',
  },
  goalTagTxt: { fontSize: 11, fontWeight: '600' },
  editBtn: {
    width: 36, height: 36, borderRadius: 18,
    backgroundColor: '#EEF0FF', alignItems: 'center', justifyContent: 'center',
  },

  xpCard: {
    backgroundColor: C.card, borderRadius: 14, padding: 14, marginBottom: 14,
    shadowColor: '#000', shadowOpacity: 0.05, shadowRadius: 8, elevation: 2,
  },
  xpRow: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 8 },
  xpLabel: { fontSize: 12, color: C.sub, fontWeight: '600' },
  xpBg: { height: 7, backgroundColor: '#EBEBEB', borderRadius: 4 },
  xpFill: { height: 7, borderRadius: 4, backgroundColor: C.purple },

  section: {
    fontSize: 12, fontWeight: '700', color: C.sub,
    letterSpacing: 1, marginBottom: 12, marginTop: 4,
  },

  statsRow: { flexDirection: 'row', gap: 12, marginBottom: 16 },
  statItem: {
    flex: 1, backgroundColor: C.card, borderRadius: 16, padding: 14, alignItems: 'center', gap: 4,
    shadowColor: '#000', shadowOpacity: 0.06, shadowRadius: 8, elevation: 2,
  },
  statIconBox: { width: 40, height: 40, borderRadius: 10, alignItems: 'center', justifyContent: 'center' },
  statVal: { fontSize: 20, fontWeight: '700' },
  statUnit: { fontSize: 11, color: C.sub },
  statLabel: { fontSize: 12, color: C.sub, textAlign: 'center' },

  editCard: {
    backgroundColor: C.card, borderRadius: 16, padding: 20, marginBottom: 14,
    shadowColor: '#000', shadowOpacity: 0.06, shadowRadius: 8, elevation: 2,
  },
  targetsCard: {
    backgroundColor: C.card, borderRadius: 16, padding: 20, marginBottom: 14,
    shadowColor: '#000', shadowOpacity: 0.06, shadowRadius: 8, elevation: 2,
  },
  editTitle: { fontSize: 16, fontWeight: '700', color: C.text, marginBottom: 16 },
  inputLabel: { fontSize: 13, color: C.sub, fontWeight: '600', marginBottom: 6 },
  input: {
    borderWidth: 1, borderColor: C.border, borderRadius: 12,
    padding: 13, fontSize: 16, color: C.text, marginBottom: 14, backgroundColor: '#FAFBFC',
  },
  goalRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginBottom: 14 },
  goalBtn: {
    flexDirection: 'row', alignItems: 'center', gap: 6,
    paddingHorizontal: 12, paddingVertical: 8, borderRadius: 20,
    borderWidth: 1, borderColor: C.border, backgroundColor: '#FAFBFC',
  },
  goalBtnTxt: { fontSize: 13, color: C.sub, fontWeight: '600' },
  saveBtn: {
    backgroundColor: C.purple, borderRadius: 12, padding: 16, alignItems: 'center', marginTop: 4,
  },
  saveBtnTxt: { color: '#fff', fontSize: 16, fontWeight: '700' },

  targetRow: { flexDirection: 'row', justifyContent: 'space-around' },
  targetItem: { alignItems: 'center', gap: 4 },
  targetVal: { fontSize: 17, fontWeight: '700' },
  targetLabel: { fontSize: 12, color: C.sub },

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

  accountCard: {
    backgroundColor: C.card, borderRadius: 16, marginBottom: 14, overflow: 'hidden',
    shadowColor: '#000', shadowOpacity: 0.06, shadowRadius: 8, elevation: 2,
  },
  accountRow: {
    flexDirection: 'row', alignItems: 'center', gap: 14,
    paddingHorizontal: 16, paddingVertical: 14,
  },
  accountIcon: {
    width: 36, height: 36, borderRadius: 9, alignItems: 'center', justifyContent: 'center',
  },
  accountTxt: { flex: 1, fontSize: 15, fontWeight: '600', color: C.text },
  accountDivider: { height: 1, backgroundColor: C.border, marginLeft: 66 },
});
