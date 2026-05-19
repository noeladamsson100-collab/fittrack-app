import React, { useState, useCallback, useMemo } from 'react';
import {
  View, Text, TextInput, StyleSheet, TouchableOpacity,
  Modal, KeyboardAvoidingView, Platform, Alert, SafeAreaView, ScrollView,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useFocusEffect } from '@react-navigation/native';
import * as Haptics from 'expo-haptics';
import { loadData, saveData } from '../utils/storage';
import { today, formatDate } from '../utils/date';
import { awardXP, recordActivity, recordWorkoutDay, getXPProgress } from '../utils/gamification';
import CelebrationModal from '../components/CelebrationModal';
import { ExerciseAutocomplete } from '../components/AutocompleteInput';
import { searchExercises } from '../constants/exercises';
import { getFocusColor } from '../constants/splits';

const C = {
  primary: '#5B4FE9',
  bg: '#F2F4F8',
  card: '#FFFFFF',
  text: '#1C1C2E',
  sub: '#8B8FA8',
  border: '#E8EAF0',
  danger: '#FF6B6B',
  iconBg: '#EEF0FF',
};

const EMPTY_FORM = { name: '', setDetails: [] };
const FOCUS_CHIPS = ['Push', 'Pull', 'Legs', 'Upper', 'Lower', 'Full Body', 'Chest', 'Back'];

function getSets(item) {
  if (Array.isArray(item.sets)) return item.sets;
  return Array.from({ length: item.sets || 0 }, () => ({
    reps: item.reps || 0,
    weight: item.weight || 0,
  }));
}

// Handle old format (plain array) and new format ({ focus, exercises })
function normalizeWorkout(data) {
  if (!data) return null;
  if (Array.isArray(data)) return { focus: '', exercises: data };
  return data;
}

function getDateLabel(dateKey) {
  const yest = new Date();
  yest.setDate(yest.getDate() - 1);
  const yKey = yest.toISOString().slice(0, 10);
  if (dateKey === yKey) return 'Yesterday';
  const d = new Date(dateKey + 'T12:00:00');
  return d.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' });
}

export default function WorkoutScreen() {
  const [allWorkouts, setAllWorkouts] = useState({});
  const [todayWorkout, setTodayWorkout] = useState(null);
  const [pastWorkouts, setPastWorkouts] = useState([]);
  const [exModalVisible, setExModalVisible] = useState(false);
  const [startModalVisible, setStartModalVisible] = useState(false);
  const [form, setForm] = useState(EMPTY_FORM);
  const [newFocus, setNewFocus] = useState('');
  const [streak, setStreak] = useState(0);
  const [xpInfo, setXpInfo] = useState({ xp: 0, level: 1, levelName: 'Rookie' });
  const [celebration, setCelebration] = useState(null);
  const todayKey = today();

  useFocusEffect(
    useCallback(() => {
      (async () => {
        const [all, stats] = await Promise.all([
          loadData('workouts'),
          loadData('userStats'),
        ]);
        const workouts = all || {};
        setAllWorkouts(workouts);
        setTodayWorkout(normalizeWorkout(workouts[todayKey]));

        if (stats) {
          setStreak(stats.currentStreak || 0);
          setXpInfo(getXPProgress(stats.xp || 0));
        }

        const past = [];
        for (let i = 1; i <= 14; i++) {
          const d = new Date();
          d.setDate(d.getDate() - i);
          const key = d.toISOString().slice(0, 10);
          const w = normalizeWorkout(workouts[key]);
          if (w && w.exercises.length > 0) past.push({ date: key, ...w });
          if (past.length >= 7) break;
        }
        setPastWorkouts(past);
      })();
    }, [])
  );

  // ─── Start workout ─────────────────────────────────────────────────────────

  const startWorkout = async () => {
    const workout = { focus: newFocus.trim(), exercises: [] };
    const updated = { ...allWorkouts, [todayKey]: workout };
    await saveData('workouts', updated);
    setAllWorkouts(updated);
    setTodayWorkout(workout);
    setStartModalVisible(false);
    setNewFocus('');
  };

  // ─── Set helpers ───────────────────────────────────────────────────────────

  const addSet = () => {
    const prev = form.setDetails[form.setDetails.length - 1];
    const newSet = prev ? { reps: prev.reps, weight: prev.weight } : { reps: '', weight: '' };
    setForm(f => ({ ...f, setDetails: [...f.setDetails, newSet] }));
  };

  const removeSet = () => {
    if (form.setDetails.length === 0) return;
    setForm(f => ({ ...f, setDetails: f.setDetails.slice(0, -1) }));
  };

  const updateSet = (index, field, value) => {
    setForm(f => {
      const updated = [...f.setDetails];
      updated[index] = { ...updated[index], [field]: value };
      return { ...f, setDetails: updated };
    });
  };

  // ─── Add exercise ──────────────────────────────────────────────────────────

  const addExercise = async () => {
    if (!form.name.trim() || form.setDetails.length === 0) return;
    await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);

    const sets = form.setDetails.map(s => ({
      reps: parseInt(s.reps) || 0,
      weight: parseFloat(s.weight) || 0,
    }));

    const item = { id: Date.now().toString(), name: form.name.trim(), sets };
    const updatedExercises = [...(todayWorkout?.exercises || []), item];
    const updatedWorkout = { ...(todayWorkout || { focus: '' }), exercises: updatedExercises };
    const updated = { ...allWorkouts, [todayKey]: updatedWorkout };

    setAllWorkouts(updated);
    setTodayWorkout(updatedWorkout);
    await saveData('workouts', updated);
    setForm(EMPTY_FORM);
    setExModalVisible(false);

    const [xpResult, streakResult] = await Promise.all([
      awardXP(15),
      recordActivity(),
      recordWorkoutDay(),
    ]);
    setXpInfo(getXPProgress(xpResult.xp));
    setStreak(streakResult.streak);

    const maxWeight = Math.max(...sets.map(s => s.weight), 0);
    let isPR = false;
    if (maxWeight > 0) {
      const prs = await loadData('personalRecords') || {};
      const existing = prs[item.name];
      if (!existing || maxWeight > existing.weight) {
        const prSet = sets.find(s => s.weight === maxWeight);
        prs[item.name] = { weight: maxWeight, reps: prSet?.reps || 0, date: todayKey };
        await saveData('personalRecords', prs);
        isPR = true;
      }
    }

    const setsLabel = sets.length === 1
      ? `${sets[0].reps} reps${sets[0].weight > 0 ? ` · ${sets[0].weight}kg` : ''}`
      : `${sets.length} sets · ${sets.map(s => `${s.reps}×${s.weight > 0 ? s.weight + 'kg' : '—'}`).join(' / ')}`;

    if (isPR) {
      await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      await awardXP(25);
      setCelebration({ icon: 'medal', iconColor: '#FFD700', title: `New PR: ${item.name}!`, subtitle: `${maxWeight}kg — personal best 🏆`, xp: 25 });
    } else if (xpResult.leveledUp) {
      await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      setCelebration({ icon: 'star', iconColor: C.primary, title: `Level Up! You're ${xpResult.levelName}`, subtitle: `Level ${xpResult.newLevel} unlocked`, xp: null });
    } else {
      setCelebration({ icon: 'checkmark-circle', iconColor: C.primary, title: `${item.name} logged`, subtitle: setsLabel, xp: 15 });
    }
  };

  const deleteExercise = (id) => {
    Alert.alert('Remove exercise?', '', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Remove', style: 'destructive', onPress: async () => {
          await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
          const updatedExercises = (todayWorkout?.exercises || []).filter(e => e.id !== id);
          const updatedWorkout = { ...todayWorkout, exercises: updatedExercises };
          const updated = { ...allWorkouts, [todayKey]: updatedWorkout };
          setAllWorkouts(updated);
          setTodayWorkout(updatedWorkout);
          await saveData('workouts', updated);
        },
      },
    ]);
  };

  // ─── Derived stats ─────────────────────────────────────────────────────────

  const exercises = todayWorkout?.exercises || [];
  const totalSets = exercises.reduce((s, e) => s + getSets(e).length, 0);
  const totalVolume = exercises.reduce((t, e) =>
    t + getSets(e).reduce((sv, set) => sv + set.reps * set.weight, 0), 0);
  const exerciseSuggestions = useMemo(() => searchExercises(form.name), [form.name]);

  // ─── Render ────────────────────────────────────────────────────────────────

  return (
    <SafeAreaView style={s.container}>
      <ScrollView contentContainerStyle={s.scroll} showsVerticalScrollIndicator={false}>

        {/* Header */}
        <View style={s.header}>
          <View>
            <Text style={s.title}>Workout</Text>
            <Text style={s.date}>{formatDate(todayKey)}</Text>
          </View>
          <View style={s.headerRight}>
            <View style={s.streakBadge}>
              <Ionicons name="flame" size={15} color="#FF9500" />
              <Text style={s.streakNum}>{streak}</Text>
            </View>
            <View style={s.levelBadge}>
              <Text style={s.levelTxt}>Lv.{xpInfo.level}</Text>
            </View>
          </View>
        </View>

        {/* Today's workout */}
        {todayWorkout === null ? (
          <TouchableOpacity style={s.startCard} onPress={() => setStartModalVisible(true)} activeOpacity={0.8}>
            <View style={s.startIconWrap}>
              <Ionicons name="add-circle" size={32} color={C.primary} />
            </View>
            <View style={s.startTextWrap}>
              <Text style={s.startTitle}>Start New Workout</Text>
              <Text style={s.startSub}>Tap to begin today's session</Text>
            </View>
            <Ionicons name="chevron-forward" size={20} color={C.sub} />
          </TouchableOpacity>
        ) : (
          <View style={s.activeWorkout}>
            {/* Workout header row */}
            <View style={s.activeHeader}>
              {(() => {
                const focus = todayWorkout.focus || 'Workout';
                const { color, bg } = getFocusColor(focus);
                return (
                  <View style={[s.focusBadge, { backgroundColor: bg }]}>
                    <Ionicons name="barbell" size={13} color={color} />
                    <Text style={[s.focusTxt, { color }]}>{focus}</Text>
                  </View>
                );
              })()}
              <TouchableOpacity style={s.addExBtn} onPress={() => setExModalVisible(true)}>
                <Ionicons name="add" size={15} color={C.primary} />
                <Text style={s.addExTxt}>Add Exercise</Text>
              </TouchableOpacity>
            </View>

            {/* Stats */}
            {exercises.length > 0 && (
              <View style={s.statsRow}>
                <View style={s.statPill}>
                  <Text style={s.statVal}>{exercises.length}</Text>
                  <Text style={s.statLbl}>Exercises</Text>
                </View>
                <View style={s.statPill}>
                  <Text style={s.statVal}>{totalSets}</Text>
                  <Text style={s.statLbl}>Sets</Text>
                </View>
                {totalVolume > 0 && (
                  <View style={s.statPill}>
                    <Text style={s.statVal}>{Math.round(totalVolume).toLocaleString()}</Text>
                    <Text style={s.statLbl}>Vol kg</Text>
                  </View>
                )}
              </View>
            )}

            {exercises.length === 0 ? (
              <View style={s.exEmpty}>
                <Ionicons name="barbell-outline" size={36} color={C.border} />
                <Text style={s.exEmptyTxt}>No exercises yet — tap Add Exercise</Text>
              </View>
            ) : (
              exercises.map(item => (
                <ExerciseCard key={item.id} item={item} onDelete={deleteExercise} />
              ))
            )}
          </View>
        )}

        {/* Past workouts */}
        {pastWorkouts.length > 0 && (
          <>
            <Text style={s.pastLabel}>PREVIOUS WORKOUTS</Text>
            {pastWorkouts.map(w => (
              <PastWorkoutCard key={w.date} workout={w} />
            ))}
          </>
        )}

        <View style={{ height: 40 }} />
      </ScrollView>

      {/* Add exercise modal */}
      <Modal visible={exModalVisible} transparent animationType="slide">
        <KeyboardAvoidingView style={s.overlay} behavior={Platform.OS === 'ios' ? 'padding' : 'height'}>
          <View style={s.sheet}>
            <ScrollView keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false} bounces={false}>
              <Text style={s.sheetTitle}>Add Exercise</Text>

              <ExerciseAutocomplete
                value={form.name}
                onChangeText={v => setForm({ ...form, name: v })}
                onSelect={name => setForm({ ...form, name })}
                suggestions={exerciseSuggestions}
              />

              {/* Sets stepper */}
              <View style={s.stepperWrap}>
                <Text style={s.stepperLbl}>SETS</Text>
                <View style={s.stepper}>
                  <TouchableOpacity
                    style={[s.stepperBtn, form.setDetails.length === 0 && s.stepperBtnDisabled]}
                    onPress={removeSet}
                    disabled={form.setDetails.length === 0}
                    hitSlop={8}
                  >
                    <Ionicons name="remove-circle" size={32} color={form.setDetails.length === 0 ? C.border : C.danger} />
                  </TouchableOpacity>
                  <Text style={s.stepperCount}>{form.setDetails.length}</Text>
                  <TouchableOpacity style={s.stepperBtn} onPress={addSet} hitSlop={8}>
                    <Ionicons name="add-circle" size={32} color={C.primary} />
                  </TouchableOpacity>
                </View>
              </View>

              {form.setDetails.length > 0 && (
                <View style={s.setRowsWrap}>
                  <View style={s.setRowsHeader}>
                    <View style={{ width: 28 }} />
                    <Text style={[s.setColHdr, { flex: 1, textAlign: 'center' }]}>REPS</Text>
                    <View style={{ width: 18 }} />
                    <Text style={[s.setColHdr, { flex: 1, textAlign: 'center' }]}>WEIGHT</Text>
                  </View>
                  {form.setDetails.map((set, i) => (
                    <View key={i} style={[s.setFormRow, i < form.setDetails.length - 1 && s.setFormRowBorder]}>
                      <View style={s.setFormBadge}>
                        <Text style={s.setFormBadgeTxt}>{i + 1}</Text>
                      </View>
                      <TextInput
                        style={s.setFormInput}
                        placeholder="—"
                        placeholderTextColor={C.sub}
                        keyboardType="numeric"
                        value={set.reps}
                        onChangeText={v => updateSet(i, 'reps', v)}
                        textAlign="center"
                        returnKeyType="next"
                      />
                      <Text style={s.setFormTimes}>×</Text>
                      <View style={s.setFormWeightWrap}>
                        <TextInput
                          style={[s.setFormInput, { flex: 1 }]}
                          placeholder="—"
                          placeholderTextColor={C.sub}
                          keyboardType="decimal-pad"
                          value={set.weight}
                          onChangeText={v => updateSet(i, 'weight', v)}
                          textAlign="center"
                        />
                        <Text style={s.setFormUnit}>kg</Text>
                      </View>
                    </View>
                  ))}
                </View>
              )}

              {form.setDetails.length === 0 && (
                <View style={s.setsEmptyHint}>
                  <Text style={s.setsEmptyTxt}>Tap + to add your first set</Text>
                </View>
              )}

              <View style={s.btnRow}>
                <TouchableOpacity style={s.cancelBtn} onPress={() => { setExModalVisible(false); setForm(EMPTY_FORM); }}>
                  <Text style={s.cancelTxt}>Cancel</Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={[s.saveBtn, (!form.name.trim() || form.setDetails.length === 0) && s.saveBtnDisabled]}
                  onPress={addExercise}
                  disabled={!form.name.trim() || form.setDetails.length === 0}
                >
                  <Text style={s.saveTxt}>Add</Text>
                </TouchableOpacity>
              </View>
            </ScrollView>
          </View>
        </KeyboardAvoidingView>
      </Modal>

      {/* Start workout modal */}
      <Modal visible={startModalVisible} transparent animationType="slide">
        <KeyboardAvoidingView style={s.overlay} behavior={Platform.OS === 'ios' ? 'padding' : 'height'}>
          <View style={s.sheet}>
            <Text style={s.sheetTitle}>Start Workout</Text>
            <Text style={s.sheetSub}>What are you training today?</Text>
            <TextInput
              style={s.focusInput}
              placeholder="e.g. Push, Pull, Legs, Upper…"
              placeholderTextColor={C.sub}
              value={newFocus}
              onChangeText={setNewFocus}
              autoFocus
              returnKeyType="done"
              onSubmitEditing={startWorkout}
            />
            <View style={s.chipRow}>
              {FOCUS_CHIPS.map(chip => (
                <TouchableOpacity
                  key={chip}
                  style={[s.focusChip, newFocus === chip && s.focusChipActive]}
                  onPress={() => setNewFocus(chip)}
                >
                  <Text style={[s.focusChipTxt, newFocus === chip && s.focusChipTxtActive]}>{chip}</Text>
                </TouchableOpacity>
              ))}
            </View>
            <View style={s.btnRow}>
              <TouchableOpacity style={s.cancelBtn} onPress={() => { setStartModalVisible(false); setNewFocus(''); }}>
                <Text style={s.cancelTxt}>Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity style={s.saveBtn} onPress={startWorkout}>
                <Text style={s.saveTxt}>Start</Text>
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

function ExerciseCard({ item, onDelete }) {
  const sets = getSets(item);
  const vol = sets.reduce((s, set) => s + set.reps * set.weight, 0);
  return (
    <View style={s.card}>
      <View style={s.cardHeader}>
        <View style={s.iconBox}>
          <Ionicons name="barbell" size={20} color={C.primary} />
        </View>
        <Text style={s.exName}>{item.name}</Text>
        <TouchableOpacity onPress={() => onDelete(item.id)} hitSlop={8}>
          <Ionicons name="trash-outline" size={20} color={C.danger} />
        </TouchableOpacity>
      </View>
      <View style={s.setsTable}>
        {sets.map((set, i) => (
          <View key={i} style={[s.setTableRow, i < sets.length - 1 && s.setTableRowBorder]}>
            <View style={s.setNumBadge}>
              <Text style={s.setNumTxt}>{i + 1}</Text>
            </View>
            <Text style={s.setReps}>{set.reps} <Text style={s.setUnit}>reps</Text></Text>
            <Text style={s.setDot}>·</Text>
            <Text style={s.setWeight}>
              {set.weight > 0 ? `${set.weight} ` : '—'}
              {set.weight > 0 && <Text style={s.setUnit}>kg</Text>}
            </Text>
            {set.weight > 0 && set.reps > 0 && (
              <Text style={s.setVol}>{Math.round(set.reps * set.weight)} kg</Text>
            )}
          </View>
        ))}
      </View>
      {vol > 0 && (
        <View style={s.cardFooter}>
          <Text style={s.exVol}>Total volume: {Math.round(vol).toLocaleString()} kg</Text>
        </View>
      )}
    </View>
  );
}

function PastWorkoutCard({ workout }) {
  const { date, focus, exercises } = workout;
  const totalSets = exercises.reduce((s, e) => s + getSets(e).length, 0);
  const totalVol = exercises.reduce((t, e) =>
    t + getSets(e).reduce((sv, set) => sv + set.reps * set.weight, 0), 0);
  const focusLabel = focus || 'Workout';
  const { color, bg } = getFocusColor(focusLabel);

  return (
    <View style={s.pastCard}>
      <View style={s.pastCardHeader}>
        <Text style={s.pastDate}>{getDateLabel(date)}</Text>
        <View style={[s.pastFocusBadge, { backgroundColor: bg }]}>
          <Text style={[s.pastFocusTxt, { color }]}>{focusLabel}</Text>
        </View>
      </View>
      <Text style={s.pastStats}>
        {exercises.length} exercise{exercises.length !== 1 ? 's' : ''} · {totalSets} sets
        {totalVol > 0 ? ` · ${Math.round(totalVol).toLocaleString()} kg` : ''}
      </Text>
      <View style={s.pastExList}>
        {exercises.map((ex, i) => (
          <Text key={ex.id || i} style={s.pastExItem} numberOfLines={1}>
            {ex.name}
            <Text style={s.pastExMeta}>  {getSets(ex).length} sets</Text>
          </Text>
        ))}
      </View>
    </View>
  );
}

const s = StyleSheet.create({
  container: { flex: 1, backgroundColor: C.bg },
  scroll: { padding: 20, paddingBottom: 40 },

  header: {
    flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start',
    marginBottom: 16,
  },
  title: { fontSize: 28, fontWeight: '700', color: C.text },
  date: { fontSize: 14, color: C.sub, marginTop: 2 },
  headerRight: { flexDirection: 'row', gap: 8, alignItems: 'center' },
  streakBadge: {
    flexDirection: 'row', alignItems: 'center', gap: 4,
    backgroundColor: '#FFF3E0', borderRadius: 20, paddingHorizontal: 10, paddingVertical: 6,
  },
  streakNum: { fontSize: 14, fontWeight: '700', color: '#FF9500' },
  levelBadge: {
    backgroundColor: C.iconBg, borderRadius: 20, paddingHorizontal: 10, paddingVertical: 6,
  },
  levelTxt: { fontSize: 13, fontWeight: '700', color: C.primary },

  // Start card
  startCard: {
    backgroundColor: C.card, borderRadius: 18, padding: 18, marginBottom: 20,
    flexDirection: 'row', alignItems: 'center', gap: 14,
    borderWidth: 1.5, borderColor: C.border, borderStyle: 'dashed',
    shadowColor: '#000', shadowOpacity: 0.04, shadowRadius: 8, elevation: 1,
  },
  startIconWrap: {
    width: 48, height: 48, borderRadius: 14,
    backgroundColor: C.iconBg, alignItems: 'center', justifyContent: 'center',
  },
  startTextWrap: { flex: 1 },
  startTitle: { fontSize: 16, fontWeight: '700', color: C.text },
  startSub: { fontSize: 13, color: C.sub, marginTop: 2 },

  // Active workout
  activeWorkout: {
    backgroundColor: C.card, borderRadius: 18, padding: 16, marginBottom: 20,
    shadowColor: '#000', shadowOpacity: 0.06, shadowRadius: 10, elevation: 3,
  },
  activeHeader: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 14,
  },
  focusBadge: {
    flexDirection: 'row', alignItems: 'center', gap: 6,
    borderRadius: 10, paddingHorizontal: 12, paddingVertical: 7,
  },
  focusTxt: { fontSize: 14, fontWeight: '800' },
  addExBtn: {
    flexDirection: 'row', alignItems: 'center', gap: 5,
    backgroundColor: C.iconBg, borderRadius: 10, paddingHorizontal: 12, paddingVertical: 8,
  },
  addExTxt: { fontSize: 13, fontWeight: '700', color: C.primary },

  statsRow: { flexDirection: 'row', gap: 10, marginBottom: 14 },
  statPill: {
    flex: 1, backgroundColor: C.bg, borderRadius: 10, padding: 10, alignItems: 'center',
  },
  statVal: { fontSize: 18, fontWeight: '700', color: C.primary },
  statLbl: { fontSize: 11, color: C.sub, marginTop: 1 },

  exEmpty: { alignItems: 'center', paddingVertical: 28, gap: 8 },
  exEmptyTxt: { fontSize: 14, color: C.sub },

  // Exercise card (today)
  card: {
    backgroundColor: '#FAFBFC', borderRadius: 14, padding: 12, marginBottom: 10,
    borderWidth: 1, borderColor: C.border,
  },
  cardHeader: { flexDirection: 'row', alignItems: 'center', gap: 10, marginBottom: 10 },
  iconBox: {
    width: 34, height: 34, borderRadius: 9,
    backgroundColor: C.iconBg, alignItems: 'center', justifyContent: 'center',
  },
  exName: { flex: 1, fontSize: 15, fontWeight: '700', color: C.text },
  setsTable: { borderRadius: 10, overflow: 'hidden', borderWidth: 1, borderColor: C.border },
  setTableRow: {
    flexDirection: 'row', alignItems: 'center',
    paddingHorizontal: 12, paddingVertical: 9, gap: 8, backgroundColor: C.card,
  },
  setTableRowBorder: { borderBottomWidth: 1, borderBottomColor: C.border },
  setNumBadge: {
    width: 22, height: 22, borderRadius: 11,
    backgroundColor: C.iconBg, alignItems: 'center', justifyContent: 'center',
  },
  setNumTxt: { fontSize: 11, fontWeight: '800', color: C.primary },
  setReps: { fontSize: 14, fontWeight: '700', color: C.text, minWidth: 48 },
  setDot: { fontSize: 14, color: C.sub },
  setWeight: { fontSize: 14, fontWeight: '700', color: C.text, flex: 1 },
  setUnit: { fontSize: 11, fontWeight: '400', color: C.sub },
  setVol: { fontSize: 11, color: C.primary, fontWeight: '600' },
  cardFooter: { marginTop: 8, paddingTop: 8, borderTopWidth: 1, borderTopColor: C.border },
  exVol: { fontSize: 12, color: C.primary, fontWeight: '700' },

  // Past workouts
  pastLabel: {
    fontSize: 11, fontWeight: '700', color: C.sub,
    letterSpacing: 1, marginBottom: 12, marginTop: 4,
  },
  pastCard: {
    backgroundColor: C.card, borderRadius: 16, padding: 16, marginBottom: 10,
    shadowColor: '#000', shadowOpacity: 0.05, shadowRadius: 8, elevation: 2,
  },
  pastCardHeader: { flexDirection: 'row', alignItems: 'center', gap: 10, marginBottom: 4 },
  pastDate: { fontSize: 15, fontWeight: '700', color: C.text, flex: 1 },
  pastFocusBadge: { borderRadius: 8, paddingHorizontal: 10, paddingVertical: 4 },
  pastFocusTxt: { fontSize: 12, fontWeight: '700' },
  pastStats: { fontSize: 12, color: C.sub, marginBottom: 10 },
  pastExList: { gap: 4 },
  pastExItem: { fontSize: 13, fontWeight: '600', color: C.text },
  pastExMeta: { fontSize: 12, fontWeight: '400', color: C.sub },

  // Overlay / sheet
  overlay: { flex: 1, justifyContent: 'flex-end', backgroundColor: 'rgba(0,0,0,0.4)' },
  sheet: {
    backgroundColor: C.card, borderTopLeftRadius: 24, borderTopRightRadius: 24,
    padding: 24, paddingBottom: 40, maxHeight: '92%',
  },
  sheetTitle: { fontSize: 20, fontWeight: '700', color: C.text, marginBottom: 6 },
  sheetSub: { fontSize: 14, color: C.sub, marginBottom: 16 },

  // Start workout focus input
  focusInput: {
    borderWidth: 1.5, borderColor: C.border, borderRadius: 14,
    padding: 14, fontSize: 16, color: C.text, backgroundColor: '#FAFBFC', marginBottom: 14,
  },
  chipRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginBottom: 20 },
  focusChip: {
    borderRadius: 20, paddingHorizontal: 14, paddingVertical: 8,
    backgroundColor: C.bg, borderWidth: 1, borderColor: C.border,
  },
  focusChipActive: { backgroundColor: C.primary, borderColor: C.primary },
  focusChipTxt: { fontSize: 13, fontWeight: '600', color: C.sub },
  focusChipTxtActive: { color: '#fff' },

  // Sets stepper
  stepperWrap: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
    marginBottom: 16, marginTop: 4,
  },
  stepperLbl: { fontSize: 13, fontWeight: '800', color: C.sub, letterSpacing: 0.8 },
  stepper: { flexDirection: 'row', alignItems: 'center', gap: 16 },
  stepperBtn: {},
  stepperBtnDisabled: { opacity: 0.3 },
  stepperCount: { fontSize: 28, fontWeight: '800', color: C.text, minWidth: 36, textAlign: 'center' },

  // Per-set form
  setRowsWrap: { borderRadius: 14, borderWidth: 1, borderColor: C.border, overflow: 'hidden', marginBottom: 16 },
  setRowsHeader: {
    flexDirection: 'row', alignItems: 'center', gap: 8,
    paddingHorizontal: 14, paddingVertical: 8,
    backgroundColor: '#F7F8FC', borderBottomWidth: 1, borderBottomColor: C.border,
  },
  setColHdr: { fontSize: 10, fontWeight: '800', color: C.sub, letterSpacing: 0.8 },
  setFormRow: {
    flexDirection: 'row', alignItems: 'center', gap: 8,
    paddingHorizontal: 14, paddingVertical: 10, backgroundColor: C.card,
  },
  setFormRowBorder: { borderBottomWidth: 1, borderBottomColor: C.border },
  setFormBadge: {
    width: 28, height: 28, borderRadius: 14,
    backgroundColor: C.iconBg, alignItems: 'center', justifyContent: 'center',
  },
  setFormBadgeTxt: { fontSize: 12, fontWeight: '800', color: C.primary },
  setFormInput: {
    flex: 1, height: 40, borderWidth: 1, borderColor: C.border, borderRadius: 10,
    fontSize: 17, fontWeight: '700', color: C.text, backgroundColor: '#FAFBFC',
  },
  setFormTimes: { fontSize: 16, color: C.sub, fontWeight: '600' },
  setFormWeightWrap: { flex: 1, flexDirection: 'row', alignItems: 'center', gap: 4 },
  setFormUnit: { fontSize: 12, color: C.sub, fontWeight: '600' },

  setsEmptyHint: {
    alignItems: 'center', paddingVertical: 16, marginBottom: 16,
    borderRadius: 12, borderWidth: 1, borderColor: C.border, borderStyle: 'dashed',
  },
  setsEmptyTxt: { fontSize: 14, color: C.sub },

  btnRow: { flexDirection: 'row', gap: 12, marginTop: 4, marginBottom: 8 },
  cancelBtn: {
    flex: 1, padding: 16, borderRadius: 12,
    borderWidth: 1, borderColor: C.border, alignItems: 'center',
  },
  cancelTxt: { fontSize: 16, color: C.sub, fontWeight: '600' },
  saveBtn: { flex: 2, padding: 16, borderRadius: 12, backgroundColor: C.primary, alignItems: 'center' },
  saveBtnDisabled: { backgroundColor: C.border },
  saveTxt: { fontSize: 16, color: '#fff', fontWeight: '600' },
});
