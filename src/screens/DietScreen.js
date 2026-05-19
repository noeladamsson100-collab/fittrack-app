import React, { useState, useCallback, useMemo, useEffect } from 'react';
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
import { searchFoodProducts, lookupBarcode, saveUserProduct } from '../utils/foodService';
import BarcodeScanner from '../components/BarcodeScanner';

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

const EMPTY_FORM = { name: '', type: 'Breakfast', calories: '', protein: '', carbs: '', fat: '', weight: '', per100: null, brand: '' };
const EMPTY_MANUAL = { name: '', barcode: '', calories: '', protein: '', carbs: '', fat: '' };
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
  const [apiResults, setApiResults] = useState([]);
  const [foodLoading, setFoodLoading] = useState(false);
  const [barcodeVisible, setBarcodeVisible] = useState(false);
  const [scanLoading, setScanLoading] = useState(false);
  const [modalView, setModalView] = useState('search'); // 'search' | 'not_found' | 'manual'
  const [scannedBarcode, setScannedBarcode] = useState('');
  const [manualForm, setManualForm] = useState(EMPTY_MANUAL);
  const todayKey = today();

  // Debounced search via foodService (cache + API + relevance scoring)
  useEffect(() => {
    if (form.name.length < 2) { setApiResults([]); setFoodLoading(false); return; }
    setFoodLoading(true);
    const timer = setTimeout(async () => {
      const results = await searchFoodProducts(form.name);
      setApiResults(results);
      setFoodLoading(false);
    }, 350);
    return () => clearTimeout(timer);
  }, [form.name]);

  const foodSuggestions = useMemo(() => {
    const local = searchFoods(form.name);
    const localNames = new Set(local.map(f => f.name.toLowerCase()));
    const extra = apiResults.filter(f => !localNames.has(f.name.toLowerCase()));
    return [...local, ...extra].slice(0, 20);
  }, [form.name, apiResults]);

  const applyFoodSuggestion = (food) => {
    if (food.per100g) {
      const p = food.per100g;
      setForm(f => ({
        ...f,
        name: food.name,
        brand: food.brand || '',
        per100: p,
        weight: '100',
        calories: String(Math.round(p.calories)),
        protein: String(Math.round(p.protein * 10) / 10),
        carbs: String(Math.round(p.carbs * 10) / 10),
        fat: String(Math.round(p.fat * 10) / 10),
      }));
    } else {
      setForm(f => ({
        ...f,
        name: food.name,
        brand: '',
        per100: null,
        weight: '',
        calories: String(food.calories),
        protein: String(food.protein),
        carbs: String(food.carbs),
        fat: String(food.fat),
      }));
    }
  };

  const handleWeightChange = (v) => {
    const w = parseFloat(v) || 0;
    const per = form.per100;
    if (per && w > 0) {
      setForm(f => ({
        ...f,
        weight: v,
        calories: String(Math.round(per.calories * w / 100)),
        protein: String(Math.round(per.protein * w / 100 * 10) / 10),
        carbs: String(Math.round(per.carbs * w / 100 * 10) / 10),
        fat: String(Math.round(per.fat * w / 100 * 10) / 10),
      }));
    } else {
      setForm(f => ({ ...f, weight: v, calories: '', protein: '', carbs: '', fat: '' }));
    }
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

  const openScanner = () => {
    // Must close the sheet modal first — iOS can't stack two Modals
    setModalVisible(false);
    setTimeout(() => setBarcodeVisible(true), 350);
  };

  const handleBarcodeScanned = async (barcode) => {
    setBarcodeVisible(false);
    setScanLoading(true);
    setScannedBarcode(barcode);
    const product = await lookupBarcode(barcode);
    setScanLoading(false);
    // Reopen the sheet, then apply result
    setModalVisible(true);
    if (product) {
      applyFoodSuggestion(product);
      setModalView('search');
    } else {
      setManualForm({ ...EMPTY_MANUAL, barcode });
      setModalView('not_found');
    }
  };

  const handleScannerClose = () => {
    setBarcodeVisible(false);
    setModalVisible(true);
  };

  const handleSaveManual = async () => {
    if (!manualForm.name.trim() || !manualForm.calories) return;
    await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    const saved = await saveUserProduct({
      name: manualForm.name.trim(),
      barcode: manualForm.barcode.trim(),
      calories: parseFloat(manualForm.calories) || 0,
      protein: parseFloat(manualForm.protein) || 0,
      carbs: parseFloat(manualForm.carbs) || 0,
      fat: parseFloat(manualForm.fat) || 0,
      brand: '',
      serving: '100g',
    });
    applyFoodSuggestion(saved);
    setModalView('search');
    setManualForm(EMPTY_MANUAL);
  };

  const persist = async (updated) => {
    const all = await loadData('diet') || {};
    all[todayKey] = updated;
    await saveData('diet', all);
  };

  const addWater = async (ml) => {
    await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    const newWater = water + ml;
    const target = profile.targetWater || 2000;
    setWater(newWater);
    const allWater = await loadData('water') || {};
    allWater[todayKey] = newWater;
    await saveData('water', allWater);
    if (water < target && newWater >= target) {
      await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      const r = await awardXP(15);
      setXpInfo(getXPProgress(r.xp));
      setCelebration({ icon: 'water', iconColor: C.blue, title: 'Water Goal Hit!', subtitle: `${newWater}ml today`, xp: 15 });
    }
  };

  const openModal = (type) => {
    setForm({ ...EMPTY_FORM, type });
    setModalView('search');
    setManualForm(EMPTY_MANUAL);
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

        {/* Water tracker */}
        <View style={s.waterCard}>
          <View style={s.waterRow}>
            <Ionicons name="water" size={18} color={C.blue} />
            <Text style={s.waterLabel}>Water today</Text>
            <Text style={s.waterVal}>{water}ml / {watTarget}ml</Text>
          </View>
          <View style={s.progressBg}>
            <View style={[s.progressFill, { width: `${waterProgress * 100}%`, backgroundColor: C.blue }]} />
          </View>
          <View style={s.waterBtns}>
            {[150, 250, 500, 750].map(ml => (
              <TouchableOpacity key={ml} style={s.waterBtn} onPress={() => addWater(ml)} activeOpacity={0.7}>
                <Ionicons name="add" size={13} color={C.blue} />
                <Text style={s.waterBtnTxt}>{ml}ml</Text>
              </TouchableOpacity>
            ))}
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

      {/* Barcode Scanner */}
      <BarcodeScanner
        visible={barcodeVisible}
        onScanned={handleBarcodeScanned}
        onClose={handleScannerClose}
      />

      {/* Add Meal Modal */}
      <Modal visible={modalVisible} transparent animationType="slide">
        <KeyboardAvoidingView
          style={s.overlay}
          behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        >
          <View style={s.sheet}>
            <ScrollView showsVerticalScrollIndicator={false} keyboardShouldPersistTaps="handled" bounces={false}>

              {/* ── NOT FOUND view ── */}
              {modalView === 'not_found' ? (
                <>
                  <View style={s.notFoundBox}>
                    <Ionicons name="search-outline" size={32} color={C.sub} />
                    <Text style={s.notFoundTitle}>Product not found</Text>
                    <Text style={s.notFoundSub}>Barcode: {scannedBarcode}</Text>
                  </View>
                  <TouchableOpacity style={s.manualEntryBtn} onPress={() => setModalView('manual')}>
                    <Ionicons name="create-outline" size={18} color={C.primary} />
                    <Text style={s.manualEntryTxt}>Add manually</Text>
                  </TouchableOpacity>
                  <TouchableOpacity style={s.cancelBtn} onPress={() => setModalView('search')}>
                    <Text style={s.cancelTxt}>Back to search</Text>
                  </TouchableOpacity>
                </>

              /* ── MANUAL ENTRY view ── */
              ) : modalView === 'manual' ? (
                <>
                  <Text style={s.sheetTitle}>Add product manually</Text>
                  <Text style={s.manualNote}>Enter the nutrition values per 100g from the product label.</Text>
                  <TextInput style={s.input} placeholder="Product name *" placeholderTextColor={C.sub}
                    value={manualForm.name} onChangeText={v => setManualForm(f => ({ ...f, name: v }))} />
                  <TextInput style={s.input} placeholder="Barcode (optional)" placeholderTextColor={C.sub}
                    keyboardType="number-pad" value={manualForm.barcode}
                    onChangeText={v => setManualForm(f => ({ ...f, barcode: v }))} />
                  <TextInput style={s.input} placeholder="Calories per 100g *" placeholderTextColor={C.sub}
                    keyboardType="decimal-pad" value={manualForm.calories}
                    onChangeText={v => setManualForm(f => ({ ...f, calories: v }))} />
                  <View style={s.row}>
                    <TextInput style={[s.input, s.inputThird]} placeholder="Protein g" placeholderTextColor={C.sub}
                      keyboardType="decimal-pad" value={manualForm.protein}
                      onChangeText={v => setManualForm(f => ({ ...f, protein: v }))} />
                    <TextInput style={[s.input, s.inputThird]} placeholder="Carbs g" placeholderTextColor={C.sub}
                      keyboardType="decimal-pad" value={manualForm.carbs}
                      onChangeText={v => setManualForm(f => ({ ...f, carbs: v }))} />
                    <TextInput style={[s.input, s.inputThird]} placeholder="Fat g" placeholderTextColor={C.sub}
                      keyboardType="decimal-pad" value={manualForm.fat}
                      onChangeText={v => setManualForm(f => ({ ...f, fat: v }))} />
                  </View>
                  <View style={s.btnRow}>
                    <TouchableOpacity style={s.cancelBtn} onPress={() => setModalView('not_found')}>
                      <Text style={s.cancelTxt}>Back</Text>
                    </TouchableOpacity>
                    <TouchableOpacity style={[s.saveBtn, (!manualForm.name || !manualForm.calories) && { opacity: 0.4 }]}
                      onPress={handleSaveManual} disabled={!manualForm.name || !manualForm.calories}>
                      <Text style={s.saveTxt}>Save & use</Text>
                    </TouchableOpacity>
                  </View>
                </>

              /* ── PRODUCT SELECTED — weight entry ── */
              ) : form.per100 ? (
                <>
                  <Text style={s.sheetTitle}>Add Meal</Text>
                  <View style={s.selectedProduct}>
                    <View style={s.selectedProductIcon}>
                      <Ionicons name="storefront" size={16} color={C.primary} />
                    </View>
                    <View style={s.selectedProductInfo}>
                      <Text style={s.selectedProductName} numberOfLines={2}>{form.name}</Text>
                      {!!form.brand && <Text style={s.selectedProductBrand}>{form.brand}</Text>}
                    </View>
                    <TouchableOpacity onPress={() => setForm({ ...EMPTY_FORM, type: form.type })} hitSlop={8}>
                      <Ionicons name="close-circle" size={22} color={C.sub} />
                    </TouchableOpacity>
                  </View>
                  <View style={s.weightRow}>
                    <TextInput
                      style={[s.input, { flex: 1, marginBottom: 0 }]}
                      placeholder="Amount in grams (e.g. 150)"
                      placeholderTextColor={C.sub}
                      keyboardType="decimal-pad"
                      value={form.weight}
                      onChangeText={handleWeightChange}
                      autoFocus
                    />
                    <View style={s.weightUnitBox}><Text style={s.weightUnit}>g</Text></View>
                  </View>
                  {parseFloat(form.weight) > 0 && (
                    <View style={s.macroPreview}>
                      <MacroChip label="Calories" value={form.calories} unit="kcal" color={C.primary} />
                      <MacroChip label="Protein" value={form.protein} unit="g" color={C.protein} />
                      <MacroChip label="Carbs" value={form.carbs} unit="g" color={C.carbs} />
                      <MacroChip label="Fat" value={form.fat} unit="g" color={C.fat} />
                    </View>
                  )}
                  <View style={[s.typeRow, { marginTop: 12 }]}>
                    {MEAL_TYPES.map(t => (
                      <TouchableOpacity key={t}
                        style={[s.typeBtn, form.type === t && { backgroundColor: MEAL_META[t].color, borderColor: MEAL_META[t].color }]}
                        onPress={() => setForm({ ...form, type: t })}>
                        <Ionicons name={MEAL_META[t].icon} size={13} color={form.type === t ? '#fff' : C.sub} />
                        <Text style={[s.typeTxt, form.type === t && s.typeTxtActive]}>{t}</Text>
                      </TouchableOpacity>
                    ))}
                  </View>
                  <View style={s.btnRow}>
                    <TouchableOpacity style={s.cancelBtn} onPress={() => { setModalVisible(false); setForm(EMPTY_FORM); }}>
                      <Text style={s.cancelTxt}>Cancel</Text>
                    </TouchableOpacity>
                    <TouchableOpacity style={s.saveBtn} onPress={addMeal}>
                      <Text style={s.saveTxt}>Add</Text>
                    </TouchableOpacity>
                  </View>
                </>

              /* ── SEARCH view (default) ── */
              ) : (
                <>
                  <View style={s.sheetTitleRow}>
                    <Text style={s.sheetTitle}>Add Meal</Text>
                    <TouchableOpacity
                      style={s.scanBtn}
                      onPress={openScanner}
                    >
                      <Ionicons name="barcode-outline" size={20} color={C.primary} />
                      <Text style={s.scanBtnTxt}>Scan</Text>
                    </TouchableOpacity>
                  </View>

                  <FoodAutocomplete
                    value={form.name}
                    onChangeText={v => setForm({ ...form, name: v })}
                    onSelect={applyFoodSuggestion}
                    suggestions={foodSuggestions}
                    isLoading={foodLoading || scanLoading}
                  />

                  {form.calories !== '' && (
                    <View style={s.autofillHint}>
                      <Ionicons name="checkmark-circle" size={14} color={C.primary} />
                      <Text style={s.autofillTxt}>Macros auto-filled · edit below if needed</Text>
                    </View>
                  )}

                  <TextInput style={s.input} placeholder="Calories (kcal)" placeholderTextColor={C.sub}
                    keyboardType="numeric" value={form.calories}
                    onChangeText={v => setForm({ ...form, calories: v })} />
                  <View style={s.row}>
                    <TextInput style={[s.input, s.inputThird]} placeholder="Protein g" placeholderTextColor={C.sub}
                      keyboardType="decimal-pad" value={form.protein}
                      onChangeText={v => setForm({ ...form, protein: v })} />
                    <TextInput style={[s.input, s.inputThird]} placeholder="Carbs g" placeholderTextColor={C.sub}
                      keyboardType="decimal-pad" value={form.carbs}
                      onChangeText={v => setForm({ ...form, carbs: v })} />
                    <TextInput style={[s.input, s.inputThird]} placeholder="Fat g" placeholderTextColor={C.sub}
                      keyboardType="decimal-pad" value={form.fat}
                      onChangeText={v => setForm({ ...form, fat: v })} />
                  </View>

                  <View style={[s.typeRow, { marginTop: 4 }]}>
                    {MEAL_TYPES.map(t => (
                      <TouchableOpacity key={t}
                        style={[s.typeBtn, form.type === t && { backgroundColor: MEAL_META[t].color, borderColor: MEAL_META[t].color }]}
                        onPress={() => setForm({ ...form, type: t })}>
                        <Ionicons name={MEAL_META[t].icon} size={13} color={form.type === t ? '#fff' : C.sub} />
                        <Text style={[s.typeTxt, form.type === t && s.typeTxtActive]}>{t}</Text>
                      </TouchableOpacity>
                    ))}
                  </View>

                  <View style={s.btnRow}>
                    <TouchableOpacity style={s.cancelBtn}
                      onPress={() => { setModalVisible(false); setForm(EMPTY_FORM); setModalView('search'); }}>
                      <Text style={s.cancelTxt}>Cancel</Text>
                    </TouchableOpacity>
                    <TouchableOpacity style={s.saveBtn} onPress={addMeal}>
                      <Text style={s.saveTxt}>Add</Text>
                    </TouchableOpacity>
                  </View>
                </>
              )}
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

function MacroChip({ label, value, unit, color }) {
  return (
    <View style={s.macroChip}>
      <Text style={[s.macroChipVal, { color }]}>{value || '0'}<Text style={s.macroChipUnit}>{unit}</Text></Text>
      <Text style={s.macroChipLabel}>{label}</Text>
    </View>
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
  waterBtns: { flexDirection: 'row', gap: 8, marginTop: 12 },
  waterBtn: {
    flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 3,
    backgroundColor: '#EBF5FF', borderRadius: 10, paddingVertical: 8,
    borderWidth: 1, borderColor: '#C8E0FF',
  },
  waterBtnTxt: { fontSize: 13, fontWeight: '600', color: C.blue },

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
  // Selected branded product card
  selectedProduct: {
    flexDirection: 'row', alignItems: 'center', gap: 12,
    backgroundColor: '#E6FFF9', borderRadius: 12, padding: 12, marginBottom: 14,
  },
  selectedProductIcon: {
    width: 34, height: 34, borderRadius: 9,
    backgroundColor: '#B8F0E6', alignItems: 'center', justifyContent: 'center',
  },
  selectedProductInfo: { flex: 1 },
  selectedProductName: { fontSize: 15, fontWeight: '700', color: C.text },
  selectedProductBrand: { fontSize: 12, color: C.primary, fontWeight: '600', marginTop: 2 },

  // Weight input row
  weightRow: { flexDirection: 'row', alignItems: 'center', gap: 10, marginBottom: 14 },
  weightUnitBox: {
    backgroundColor: '#F0F0F5', borderRadius: 12, paddingHorizontal: 16, paddingVertical: 16,
    borderWidth: 1, borderColor: C.border,
  },
  weightUnit: { fontSize: 16, fontWeight: '700', color: C.sub },

  // Macro chips (shown after weight entry for branded products)
  macroPreview: { flexDirection: 'row', gap: 8, marginBottom: 14 },
  macroChip: {
    flex: 1, backgroundColor: '#F8F9FF', borderRadius: 10, paddingVertical: 10,
    alignItems: 'center', borderWidth: 1, borderColor: C.border,
  },
  macroChipVal: { fontSize: 14, fontWeight: '800' },
  macroChipUnit: { fontSize: 10, fontWeight: '600' },
  macroChipLabel: { fontSize: 10, color: C.sub, marginTop: 2 },

  // Sheet title row with scan button
  sheetTitleRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 16 },
  scanBtn: {
    flexDirection: 'row', alignItems: 'center', gap: 6,
    backgroundColor: '#E6FFF9', borderRadius: 10, paddingHorizontal: 14, paddingVertical: 9,
  },
  scanBtnTxt: { fontSize: 14, fontWeight: '700', color: C.primary },

  // Not found
  notFoundBox: {
    alignItems: 'center', gap: 8, paddingVertical: 28,
    backgroundColor: '#F8F9FF', borderRadius: 14, marginBottom: 14,
  },
  notFoundTitle: { fontSize: 18, fontWeight: '700', color: C.text },
  notFoundSub: { fontSize: 13, color: C.sub },
  manualEntryBtn: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8,
    borderWidth: 1.5, borderColor: C.primary, borderRadius: 12,
    paddingVertical: 14, marginBottom: 10,
  },
  manualEntryTxt: { fontSize: 15, fontWeight: '700', color: C.primary },
  manualNote: { fontSize: 13, color: C.sub, marginBottom: 14, lineHeight: 18 },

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
