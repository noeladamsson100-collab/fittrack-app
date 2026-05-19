import React, { useState, useCallback, useMemo } from 'react';
import {
  View, Text, StyleSheet, TouchableOpacity,
  Modal, TextInput, KeyboardAvoidingView, Platform,
  Alert, SafeAreaView, ScrollView,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useFocusEffect } from '@react-navigation/native';
import * as Haptics from 'expo-haptics';
import { loadData, saveData } from '../utils/storage';
import { today, formatDate } from '../utils/date';
import { awardXP, recordActivity, getXPProgress } from '../utils/gamification';
import CelebrationModal from '../components/CelebrationModal';
import ProgressRing from '../components/ProgressRing';
import { FoodAutocomplete } from '../components/AutocompleteInput';
import { searchFoods } from '../constants/foods';

const C = {
  primary: '#00C9A7',
  bg: '#F2F4F8',
  card: '#FFFFFF',
  text: '#1C1C2E',
  sub: '#8B8FA8',
  border: '#E8EAF0',
  danger: '#FF6B6B',
  protein: '#5B4FE9',
  carbs: '#FF9500',
  fat: '#FF6B6B',
  blue: '#5B9FE9',
};

const MEAL_TYPES = ['Breakfast', 'Lunch', 'Dinner', 'Snack'];
const MEAL_META = {
  Breakfast: { icon: 'sunny-outline', color: '#FF9500', bg: '#FFF3E0' },
  Lunch:     { icon: 'restaurant-outline', color: '#00C9A7', bg: '#E6FFF9' },
  Dinner:    { icon: 'moon-outline', color: '#5B4FE9', bg: '#EEF0FF' },
  Snack:     { icon: 'cafe-outline', color: '#FF6B6B', bg: '#FFF0F0' },
};

const EMPTY_FORM = { name: '', type: 'Breakfast', calories: '', protein: '', carbs: '', fat: '' };
const DEFAULT_PROFILE = { targetCalories: 2000, targetProtein: 150, targetWater: 2000 };

export default function DietScreen() {
  const [meals, setMeals] = useState([]);
  const [modalVisible, setModalVisible] = useState(false);
  const [form, setForm] = useState(EMPTY_FORM);
  const [profile, setProfile] = useState(DEFAULT_PROFILE);
  const [water, setWater] = useState(0);
  const [streak, setStreak] = useState(0);
  const [xpInfo, setXpInfo] = useState({ xp: 0, level: 1, levelName: 'Rookie' });
  const [celebration, setCelebration] = useState(null);
  const todayKey = today();

  const foodSuggestions = useMemo(() => searchFoods(form.name), [form.name]);

  const applyFoodSuggestion = (food) => {
    setForm(f => ({
      ...f,
      name: food.name,
      calories: String(food.calories),
      protein: String(food.protein),
      carbs: String(food.carbs),
      fat: String(food.fat),
    }));
  };

  useFocusEffect(
    useCallback(() => {
      (async () => {
        const [all, userProfile, allWater, stats] = await Promise.all([
          loadData('diet'),
          loadData('userProfile'),
          loadData('water'),
          loadData('userStats'),
        ]);
        setMeals((all || {})[todayKey] || []);
        setProfile({ ...DEFAULT_PROFILE, ...(userProfile || {}) });
        setWater(((allWater || {})[todayKey] || 0));
        if (stats) {
          setStreak(stats.currentStreak || 0);
          setXpInfo(getXPProgress(stats.xp || 0));
        }
      })();
    }, [])
  );

  const persist = async (updated) => {
    const all = await loadData('diet') || {};
    all[todayKey] = updated;
    await saveData('diet', all);
  };

  const openModal = (type) => {
    setForm({ ...EMPTY_FORM, type });
    setModalVisible(true);
  };

  const addMeal = async () => {
    if (!form.name.trim()) return;
    await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);

    const item = {
      id: Date.now().toString(),
      name: form.name.trim(),
      type: form.type,
      calories: parseInt(form.calories) || 0,
      protein: parseFloat(form.protein) || 0,
      carbs: parseFloat(form.carbs) || 0,
      fat: parseFloat(form.fat) || 0,
    };

    const updated = [...meals, item];
    setMeals(updated);
    await persist(updated);
    setForm(EMPTY_FORM);
    setModalVisible(false);

    const [xpResult, streakResult] = await Promise.all([
      awardXP(10),
      recordActivity(),
    ]);
    setXpInfo(getXPProgress(xpResult.xp));
    setStreak(streakResult.streak);

    const newCals = updated.reduce((s, m) => s + m.calories, 0);
    const newProtein = updated.reduce((s, m) => s + m.protein, 0);
    const prevCals = meals.reduce((s, m) => s + m.calories, 0);
    const prevProtein = meals.reduce((s, m) => s + m.protein, 0);
    const calTarget = profile.targetCalories || 2000;
    const protTarget = profile.targetProtein || 150;

    if (prevProtein < protTarget * 0.9 && newProtein >= protTarget * 0.9) {
      await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      const r = await awardXP(20);
      setXpInfo(getXPProgress(r.xp));
      setCelebration({ icon: 'fitness', iconColor: C.protein, title: 'Protein Goal Hit!', subtitle: `${newProtein.toFixed(0)}g protein today`, xp: 20 });
    } else if (prevCals < calTarget * 0.9 && newCals >= calTarget * 0.9) {
      await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      const r = await awardXP(25);
      setXpInfo(getXPProgress(r.xp));
      setCelebration({ icon: 'checkmark-circle', iconColor: C.primary, title: 'Calorie Goal Hit!', subtitle: `${newCals} / ${calTarget} kcal`, xp: 25 });
    } else if (xpResult.leveledUp) {
      await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      setCelebration({ icon: 'star', iconColor: '#5B4FE9', title: `Level Up! You're ${xpResult.levelName}`, subtitle: `Level ${xpResult.newLevel} unlocked`, xp: null });
    } else {
      setCelebration({ icon: 'nutrition', iconColor: C.primary, title: `${item.name} logged`, subtitle: `${item.calories} kcal · P: ${item.protein}g`, xp: 10 });
    }
  };

  const deleteMeal = (id) => {
    Alert.alert('Remove meal?', '', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Remove', style: 'destructive', onPress: async () => {
          await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
          const updated = meals.filter(m => m.id !== id);
          setMeals(updated);
          await persist(updated);
        },
      },
    ]);
  };

  const totalCals = meals.reduce((s, m) => s + m.calories, 0);
  const totalProtein = meals.reduce((s, m) => s + m.protein, 0);
  const totalCarbs = meals.reduce((s, m) => s + m.carbs, 0);
  const totalFat = meals.reduce((s, m) => s + m.fat, 0);
  const calTarget = profile.targetCalories || 2000;
  const protTarget = profile.targetProtein || 150;
  const carbTarget = Math.round((calTarget * 0.45) / 4);
  const fatTarget = Math.round((calTarget * 0.30) / 9);
  const watTarget = profile.targetWater || 2000;
  const remaining = calTarget - totalCals;
  const waterProgress = Math.min(water / watTarget, 1);

  return (
    <SafeAreaView style={s.container}>
      {/* Header */}
      <View style={s.header}>
        <View>
          <Text style={s.title}>Diet</Text>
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

      <ScrollView
        contentContainerStyle={s.scroll}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
      >
        {/* Macro Rings Card */}
        <View style={s.ringsCard}>
          {/* Large Calorie Ring */}
          <View style={s.calRingWrap}>
            <ProgressRing
              progress={Math.min(totalCals / calTarget, 1)}
              size={140}
              strokeWidth={12}
              color={remaining < 0 ? C.danger : C.primary}
            />
            <View style={s.calRingInner} pointerEvents="none">
              <Text style={s.calRingNum}>{totalCals}</Text>
              <Text style={s.calRingLbl}>kcal eaten</Text>
              <View style={s.calDivider} />
              <Text style={[s.calRingRemain, remaining < 0 && { color: C.danger }]}>
                {Math.abs(remaining)}
              </Text>
              <Text style={s.calRingRemainLbl}>{remaining < 0 ? 'over' : 'left'}</Text>
            </View>
          </View>

          {/* Three Macro Rings */}
          <View style={s.macroRingsRow}>
            <MacroRing label="Protein" value={totalProtein} target={protTarget} color={C.protein} unit="g" />
            <MacroRing label="Carbs" value={totalCarbs} target={carbTarget} color={C.carbs} unit="g" />
            <MacroRing label="Fat" value={totalFat} target={fatTarget} color={C.fat} unit="g" />
          </View>
        </View>

        {/* Water mini-tracker */}
        <View style={s.waterCard}>
          <View style={s.waterRow}>
            <Ionicons name="water" size={18} color={C.blue} />
            <Text style={s.waterLabel}>Water today</Text>
            <Text style={s.waterVal}>{water}ml / {watTarget}ml</Text>
          </View>
          <View style={s.progressBg}>
            <View style={[s.progressFill, { width: `${waterProgress * 100}%`, backgroundColor: C.blue }]} />
          </View>
        </View>

        {/* Meal Sections */}
        {MEAL_TYPES.map(type => {
          const meta = MEAL_META[type];
          const typeMeals = meals.filter(m => m.type === type);
          const typeCals = typeMeals.reduce((s, m) => s + m.calories, 0);
          return (
            <View key={type} style={s.mealSection}>
              <View style={s.sectionHeader}>
                <View style={[s.sectionIconBox, { backgroundColor: meta.bg }]}>
                  <Ionicons name={meta.icon} size={18} color={meta.color} />
                </View>
                <Text style={s.sectionTitle}>{type}</Text>
                {typeCals > 0 && (
                  <Text style={[s.sectionCals, { color: meta.color }]}>{typeCals} kcal</Text>
                )}
                <TouchableOpacity
                  style={[s.addBtn, { backgroundColor: meta.bg }]}
                  onPress={() => openModal(type)}
                  hitSlop={8}
                >
                  <Ionicons name="add" size={18} color={meta.color} />
                </TouchableOpacity>
              </View>

              {typeMeals.length === 0 ? (
                <TouchableOpacity style={s.emptySection} onPress={() => openModal(type)} activeOpacity={0.6}>
                  <Text style={s.emptySectionTxt}>Tap + to add {type.toLowerCase()}</Text>
                </TouchableOpacity>
              ) : (
                typeMeals.map((item, idx) => (
                  <View
                    key={item.id}
                    style={[s.mealRow, idx < typeMeals.length - 1 && s.mealRowBorder]}
                  >
                    <View style={s.mealInfo}>
                      <Text style={s.mealName}>{item.name}</Text>
                      {(item.protein > 0 || item.carbs > 0 || item.fat > 0) && (
                        <Text style={s.macros}>P: {item.protein}g  C: {item.carbs}g  F: {item.fat}g</Text>
                      )}
                    </View>
                    <Text style={s.mealCals}>{item.calories} kcal</Text>
                    <TouchableOpacity onPress={() => deleteMeal(item.id)} hitSlop={8} style={s.deleteBtn}>
                      <Ionicons name="trash-outline" size={16} color={C.danger} />
                    </TouchableOpacity>
                  </View>
                ))
              )}
            </View>
          );
        })}

        <View style={{ height: 40 }} />
      </ScrollView>

      {/* Add Meal Modal */}
      <Modal visible={modalVisible} transparent animationType="slide">
        <KeyboardAvoidingView
          style={s.overlay}
          behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        >
          <View style={s.sheet}>
            <ScrollView showsVerticalScrollIndicator={false} keyboardShouldPersistTaps="handled" bounces={false}>
              <Text style={s.sheetTitle}>Add Meal</Text>

              <FoodAutocomplete
                value={form.name}
                onChangeText={v => setForm({ ...form, name: v })}
                onSelect={applyFoodSuggestion}
                suggestions={foodSuggestions}
              />

              {form.calories !== '' && (
                <View style={s.autofillHint}>
                  <Ionicons name="checkmark-circle" size={14} color={C.primary} />
                  <Text style={s.autofillTxt}>Macros auto-filled · edit below if needed</Text>
                </View>
              )}

              <View style={s.typeRow}>
                {MEAL_TYPES.map(t => (
                  <TouchableOpacity
                    key={t}
                    style={[s.typeBtn, form.type === t && { backgroundColor: MEAL_META[t].color, borderColor: MEAL_META[t].color }]}
                    onPress={() => setForm({ ...form, type: t })}
                  >
                    <Ionicons name={MEAL_META[t].icon} size={13} color={form.type === t ? '#fff' : C.sub} />
                    <Text style={[s.typeTxt, form.type === t && s.typeTxtActive]}>{t}</Text>
                  </TouchableOpacity>
                ))}
              </View>

              <TextInput
                style={s.input}
                placeholder="Calories (kcal)"
                placeholderTextColor={C.sub}
                keyboardType="numeric"
                value={form.calories}
                onChangeText={v => setForm({ ...form, calories: v })}
              />

              <View style={s.row}>
                <TextInput
                  style={[s.input, s.inputThird]}
                  placeholder="Protein g"
                  placeholderTextColor={C.sub}
                  keyboardType="decimal-pad"
                  value={form.protein}
                  onChangeText={v => setForm({ ...form, protein: v })}
                />
                <TextInput
                  style={[s.input, s.inputThird]}
                  placeholder="Carbs g"
                  placeholderTextColor={C.sub}
                  keyboardType="decimal-pad"
                  value={form.carbs}
                  onChangeText={v => setForm({ ...form, carbs: v })}
                />
                <TextInput
                  style={[s.input, s.inputThird]}
                  placeholder="Fat g"
                  placeholderTextColor={C.sub}
                  keyboardType="decimal-pad"
                  value={form.fat}
                  onChangeText={v => setForm({ ...form, fat: v })}
                />
              </View>

              <View style={s.btnRow}>
                <TouchableOpacity
                  style={s.cancelBtn}
                  onPress={() => { setModalVisible(false); setForm(EMPTY_FORM); }}
                >
                  <Text style={s.cancelTxt}>Cancel</Text>
                </TouchableOpacity>
                <TouchableOpacity style={s.saveBtn} onPress={addMeal}>
                  <Text style={s.saveTxt}>Add</Text>
                </TouchableOpacity>
              </View>
            </ScrollView>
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

function MacroRing({ label, value, target, color, unit }) {
  const progress = target > 0 ? Math.min(value / target, 1) : 0;
  return (
    <View style={s.macroRingWrap}>
      <View style={{ width: 72, height: 72, alignItems: 'center', justifyContent: 'center' }}>
        <ProgressRing progress={progress} size={72} strokeWidth={7} color={color} />
        <View style={s.macroRingInner}>
          <Text style={[s.macroRingVal, { color }]}>{value.toFixed(0)}</Text>
          <Text style={s.macroRingUnit}>{unit}</Text>
        </View>
      </View>
      <Text style={s.macroRingLabel}>{label}</Text>
      <Text style={s.macroRingTarget}>/ {target}{unit}</Text>
    </View>
  );
}

const s = StyleSheet.create({
  container: { flex: 1, backgroundColor: C.bg },
  header: {
    padding: 20, paddingTop: 16,
    flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start',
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
    backgroundColor: '#E6FFF9', borderRadius: 20, paddingHorizontal: 10, paddingVertical: 6,
  },
  levelTxt: { fontSize: 13, fontWeight: '700', color: C.primary },

  scroll: { paddingHorizontal: 20, paddingBottom: 20 },

  // Rings card
  ringsCard: {
    backgroundColor: C.card, borderRadius: 20, padding: 20, marginBottom: 12,
    alignItems: 'center',
    shadowColor: '#000', shadowOpacity: 0.06, shadowRadius: 10, elevation: 3,
  },
  calRingWrap: {
    width: 140, height: 140, alignItems: 'center', justifyContent: 'center', marginBottom: 20,
  },
  calRingInner: {
    position: 'absolute', alignItems: 'center', justifyContent: 'center',
    width: 140, height: 140,
  },
  calRingNum: { fontSize: 26, fontWeight: '800', color: C.text },
  calRingLbl: { fontSize: 11, color: C.sub, marginTop: 1 },
  calDivider: { width: 30, height: 1, backgroundColor: C.border, marginVertical: 5 },
  calRingRemain: { fontSize: 18, fontWeight: '700', color: C.primary },
  calRingRemainLbl: { fontSize: 11, color: C.sub },

  macroRingsRow: { flexDirection: 'row', justifyContent: 'space-around', width: '100%' },
  macroRingWrap: { alignItems: 'center', gap: 4 },
  macroRingInner: {
    position: 'absolute', width: 72, height: 72,
    alignItems: 'center', justifyContent: 'center',
  },
  macroRingVal: { fontSize: 15, fontWeight: '800' },
  macroRingUnit: { fontSize: 9, color: C.sub, marginTop: -1 },
  macroRingLabel: { fontSize: 12, fontWeight: '600', color: C.text, marginTop: 4 },
  macroRingTarget: { fontSize: 11, color: C.sub },

  // Water
  waterCard: {
    backgroundColor: C.card, borderRadius: 14, padding: 14, marginBottom: 12,
    shadowColor: '#000', shadowOpacity: 0.04, shadowRadius: 6, elevation: 1,
  },
  waterRow: { flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 10 },
  waterLabel: { fontSize: 14, fontWeight: '600', color: C.text, flex: 1 },
  waterVal: { fontSize: 13, color: C.sub },
  progressBg: { height: 6, backgroundColor: '#F0F0F0', borderRadius: 3 },
  progressFill: { height: 6, borderRadius: 3 },

  // Meal sections
  mealSection: {
    backgroundColor: C.card, borderRadius: 16, marginBottom: 12, overflow: 'hidden',
    shadowColor: '#000', shadowOpacity: 0.05, shadowRadius: 8, elevation: 2,
  },
  sectionHeader: {
    flexDirection: 'row', alignItems: 'center', gap: 10,
    paddingHorizontal: 16, paddingVertical: 14,
    borderBottomWidth: 1, borderBottomColor: C.border,
  },
  sectionIconBox: {
    width: 34, height: 34, borderRadius: 9, alignItems: 'center', justifyContent: 'center',
  },
  sectionTitle: { fontSize: 16, fontWeight: '700', color: C.text, flex: 1 },
  sectionCals: { fontSize: 13, fontWeight: '600' },
  addBtn: {
    width: 32, height: 32, borderRadius: 8, alignItems: 'center', justifyContent: 'center',
  },
  emptySection: { paddingHorizontal: 16, paddingVertical: 14 },
  emptySectionTxt: { fontSize: 14, color: C.sub },
  mealRow: {
    flexDirection: 'row', alignItems: 'center', gap: 10,
    paddingHorizontal: 16, paddingVertical: 12,
  },
  mealRowBorder: { borderBottomWidth: 1, borderBottomColor: '#F5F5F8' },
  mealInfo: { flex: 1 },
  mealName: { fontSize: 15, fontWeight: '600', color: C.text },
  macros: { fontSize: 12, color: C.sub, marginTop: 2 },
  mealCals: { fontSize: 14, fontWeight: '700', color: C.text },
  deleteBtn: { padding: 4 },

  // Modal
  overlay: { flex: 1, justifyContent: 'flex-end', backgroundColor: 'rgba(0,0,0,0.4)' },
  sheet: {
    backgroundColor: C.card, borderTopLeftRadius: 24, borderTopRightRadius: 24,
    padding: 24, paddingBottom: 40, maxHeight: '90%',
  },
  sheetTitle: { fontSize: 20, fontWeight: '700', color: C.text, marginBottom: 16 },
  autofillHint: {
    flexDirection: 'row', alignItems: 'center', gap: 6,
    backgroundColor: '#E6FFF9', borderRadius: 8, paddingHorizontal: 10, paddingVertical: 7,
    marginBottom: 12,
  },
  autofillTxt: { fontSize: 12, color: '#00A887', fontWeight: '600' },
  typeRow: { flexDirection: 'row', gap: 8, marginBottom: 12, flexWrap: 'wrap' },
  typeBtn: {
    flexDirection: 'row', alignItems: 'center', gap: 5,
    paddingHorizontal: 12, paddingVertical: 8, borderRadius: 20,
    borderWidth: 1, borderColor: C.border, backgroundColor: '#FAFBFC',
  },
  typeTxt: { fontSize: 13, color: C.sub },
  typeTxtActive: { color: '#fff', fontWeight: '600' },
  input: {
    borderWidth: 1, borderColor: C.border, borderRadius: 12,
    padding: 14, fontSize: 16, color: C.text, marginBottom: 12, backgroundColor: '#FAFBFC',
  },
  row: { flexDirection: 'row', gap: 8 },
  inputThird: { flex: 1 },
  btnRow: { flexDirection: 'row', gap: 12, marginTop: 8 },
  cancelBtn: {
    flex: 1, padding: 16, borderRadius: 12,
    borderWidth: 1, borderColor: C.border, alignItems: 'center',
  },
  cancelTxt: { fontSize: 16, color: C.sub, fontWeight: '600' },
  saveBtn: { flex: 2, padding: 16, borderRadius: 12, backgroundColor: C.primary, alignItems: 'center' },
  saveTxt: { fontSize: 16, color: '#fff', fontWeight: '600' },
});
