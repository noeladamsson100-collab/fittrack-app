import React, { useState, useRef } from 'react';
import {
  View, Text, StyleSheet, TouchableOpacity, TextInput,
  Animated, Dimensions, SafeAreaView, ScrollView,
  KeyboardAvoidingView, Platform,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { saveData } from '../utils/storage';

const { width: W } = Dimensions.get('window');

const C = {
  primary: '#5B4FE9',
  teal: '#00C9A7',
  bg: '#F2F4F8',
  card: '#FFFFFF',
  text: '#1C1C2E',
  sub: '#8B8FA8',
  border: '#E8EAF0',
  dark: '#1C1C2E',
};

// ─── Goals ────────────────────────────────────────────────────────────────────

const GOALS = [
  { id: 'lose_fat',       label: 'Lose Fat',            icon: 'trending-down-outline', color: '#FF6B6B', bg: '#FFF0F0' },
  { id: 'build_muscle',   label: 'Build Muscle',        icon: 'barbell-outline',       color: '#5B4FE9', bg: '#EEF0FF' },
  { id: 'get_stronger',   label: 'Get Stronger',        icon: 'flash-outline',         color: '#FF9500', bg: '#FFF3E0' },
  { id: 'improve_fitness',label: 'Improve Fitness',     icon: 'bicycle-outline',       color: '#00C9A7', bg: '#E6FFF9' },
  { id: 'maintain_weight',label: 'Maintain Weight',     icon: 'infinite-outline',      color: '#5B9FE9', bg: '#EEF5FF' },
  { id: 'build_habits',   label: 'Build Healthy Habits',icon: 'leaf-outline',          color: '#66BB6A', bg: '#F0FAF0' },
];

// Per-goal calorie adjustment options shown in the intensity step
const GOAL_INTENSITIES = {
  lose_fat: {
    title: 'How fast do you want to lose fat?',
    sub: 'A bigger deficit = faster loss, but harder to sustain',
    options: [
      { id: 'gentle',     emoji: '🐢', label: 'Gentle',     desc: '~0.25 kg/week loss',  calAdj: -250, recommended: false },
      { id: 'moderate',   emoji: '⚖️', label: 'Moderate',   desc: '~0.5 kg/week loss',   calAdj: -500, recommended: true  },
      { id: 'aggressive', emoji: '🔥', label: 'Aggressive', desc: '~0.75 kg/week loss',  calAdj: -750, recommended: false },
    ],
  },
  build_muscle: {
    title: 'How aggressive do you want to bulk?',
    sub: 'More surplus = faster gains, but more fat too',
    options: [
      { id: 'lean',       emoji: '🎯', label: 'Lean Bulk',      desc: 'Minimal fat gain',         calAdj: 200,  recommended: false },
      { id: 'standard',   emoji: '💪', label: 'Standard Bulk',  desc: 'Steady muscle gains',      calAdj: 400,  recommended: true  },
      { id: 'aggressive', emoji: '🚀', label: 'Dirty Bulk',     desc: 'Maximum growth, fast',     calAdj: 600,  recommended: false },
    ],
  },
  get_stronger: {
    title: 'How do you want to fuel strength?',
    sub: 'More fuel = more energy to push heavy weights',
    options: [
      { id: 'maintain',   emoji: '⚖️', label: 'Maintenance',      desc: 'Stay lean, get strong',    calAdj: 0,    recommended: false },
      { id: 'slight',     emoji: '📈', label: 'Slight Surplus',   desc: 'Fuel your lifts',          calAdj: 250,  recommended: true  },
      { id: 'bulk',       emoji: '💪', label: 'Performance Bulk', desc: 'Maximum power gains',      calAdj: 450,  recommended: false },
    ],
  },
  improve_fitness: {
    title: 'What pace works best for you?',
    sub: 'Pick what fits your lifestyle and energy levels',
    options: [
      { id: 'easy',       emoji: '🌱', label: 'Easy Mode',    desc: 'Gentle deficit, tone up',  calAdj: -100, recommended: false },
      { id: 'balanced',   emoji: '⚡', label: 'Balanced',     desc: 'Maintain & get fitter',    calAdj: 0,    recommended: true  },
      { id: 'athletic',   emoji: '🏃', label: 'Athletic',     desc: 'Fuel for peak training',   calAdj: 150,  recommended: false },
    ],
  },
  maintain_weight: {
    title: 'How do you want to maintain?',
    sub: 'You can still improve your body composition',
    options: [
      { id: 'standard',   emoji: '🔄', label: 'Standard',       desc: 'Classic maintenance',         calAdj: 0,    recommended: true  },
      { id: 'recomp',     emoji: '⚡', label: 'Body Recomp',    desc: 'Swap fat for muscle slowly',  calAdj: -100, recommended: false },
      { id: 'active',     emoji: '🏃', label: 'Active Maint.',  desc: 'Fuel active days more',       calAdj: 100,  recommended: false },
    ],
  },
  build_habits: {
    title: 'How committed are you to change?',
    sub: 'Start where you are — consistency beats intensity',
    options: [
      { id: 'easy',       emoji: '🌱', label: 'Easy Start',     desc: 'Small steps, big results',    calAdj: -100, recommended: false },
      { id: 'balanced',   emoji: '⚖️', label: 'Balanced',       desc: 'Steady, sustainable progress',calAdj: -200, recommended: true  },
      { id: 'committed',  emoji: '🎯', label: 'Full Commitment', desc: 'Serious transformation',     calAdj: -350, recommended: false },
    ],
  },
};

// ─── Activity levels ──────────────────────────────────────────────────────────

const ACTIVITY_LEVELS = [
  { id: 'sedentary',   label: 'Sedentary',         desc: 'Desk job, little or no exercise',    icon: 'laptop-outline',  multiplier: 1.2   },
  { id: 'light',       label: 'Lightly Active',    desc: 'Light exercise 1–3 days/week',       icon: 'walk-outline',    multiplier: 1.375 },
  { id: 'moderate',    label: 'Moderately Active', desc: 'Moderate exercise 3–5 days/week',    icon: 'bicycle-outline', multiplier: 1.55  },
  { id: 'active',      label: 'Very Active',       desc: 'Hard exercise 6–7 days/week',        icon: 'fitness-outline', multiplier: 1.725 },
  { id: 'very_active', label: 'Athlete',           desc: 'Twice daily or physical job',        icon: 'trophy-outline',  multiplier: 1.9   },
];

const GENDERS = [
  { id: 'male',   label: 'Male',   icon: 'male-outline' },
  { id: 'female', label: 'Female', icon: 'female-outline' },
  { id: 'other',  label: 'Other',  icon: 'person-outline' },
];

// ─── Calculation ──────────────────────────────────────────────────────────────

const PROT_FACTORS = {
  lose_fat: 2.2, build_muscle: 2.0, get_stronger: 2.2,
  improve_fitness: 1.8, maintain_weight: 1.6, build_habits: 1.6,
};

function calcTargets({ weight, height, age, gender, activityLevel, goals, intensityCalAdj }) {
  const w = parseFloat(weight) || 70;
  const h = parseFloat(height) || 170;
  const a = parseInt(age) || 25;
  const offset = gender === 'male' ? 5 : gender === 'female' ? -161 : -78;
  const bmr = 10 * w + 6.25 * h - 5 * a + offset;
  const activity = ACTIVITY_LEVELS.find(x => x.id === activityLevel) || ACTIVITY_LEVELS[1];
  const tdee = bmr * activity.multiplier;

  const protFactor = Math.max(...(goals.length ? goals : ['maintain_weight']).map(g => PROT_FACTORS[g] || 1.6));

  const targetCalories = Math.max(1200, Math.round(tdee + (intensityCalAdj || 0)));
  const targetProtein = Math.round(w * protFactor);
  const targetWater = Math.round(w * 35);

  return { targetCalories, targetProtein, targetWater };
}

// ─── Main component ───────────────────────────────────────────────────────────

// Steps: 0=Welcome 1=Name 2=Stats 3=Goals 4=Intensity 5=Activity 6=Review
const TOTAL_STEPS = 7;
const CONTENT_STEPS = 5; // steps 1–5 shown in progress bar

export default function OnboardingScreen({ onComplete }) {
  const [step, setStep] = useState(0);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [gender, setGender] = useState('');
  const [age, setAge] = useState('');
  const [height, setHeight] = useState('');
  const [weight, setWeight] = useState('');
  const [goals, setGoals] = useState([]);        // array, max 2
  const [intensity, setIntensity] = useState(''); // selected intensity option id
  const [activityLevel, setActivityLevel] = useState('');
  const [targets, setTargets] = useState(null);
  const [saving, setSaving] = useState(false);

  const slideAnim = useRef(new Animated.Value(0)).current;

  const primaryGoal = goals[0] || 'maintain_weight';
  const intensityData = GOAL_INTENSITIES[primaryGoal];
  const selectedIntensityOpt = intensityData?.options.find(o => o.id === intensity);
  const intensityCalAdj = selectedIntensityOpt?.calAdj ?? 0;

  const animateNext = (cb) => {
    Animated.timing(slideAnim, { toValue: -W, duration: 220, useNativeDriver: true }).start(() => {
      slideAnim.setValue(W);
      cb();
      Animated.timing(slideAnim, { toValue: 0, duration: 220, useNativeDriver: true }).start();
    });
  };

  const animateBack = (cb) => {
    Animated.timing(slideAnim, { toValue: W, duration: 220, useNativeDriver: true }).start(() => {
      slideAnim.setValue(-W);
      cb();
      Animated.timing(slideAnim, { toValue: 0, duration: 220, useNativeDriver: true }).start();
    });
  };

  const goNext = () => {
    if (step === 3) setIntensity(''); // reset when goals might have changed
    if (step === 5) {
      const t = calcTargets({ weight, height, age, gender, activityLevel, goals, intensityCalAdj });
      setTargets(t);
    }
    animateNext(() => setStep(s => s + 1));
  };

  const goBack = () => {
    animateBack(() => setStep(s => s - 1));
  };

  const toggleGoal = (id) => {
    setGoals(prev => {
      if (prev.includes(id)) return prev.filter(g => g !== id);
      if (prev.length >= 2) return prev; // max 2
      return [...prev, id];
    });
  };

  const finish = async () => {
    setSaving(true);
    const t = targets || calcTargets({ weight, height, age, gender, activityLevel, goals, intensityCalAdj });
    const profile = {
      name: name.trim(),
      email: email.trim().toLowerCase(),
      gender,
      age: parseInt(age) || 25,
      height: parseFloat(height) || 170,
      weight: parseFloat(weight) || 70,
      goals,
      primaryGoal: goals[0] || 'maintain_weight',
      goal: goals[0] || 'maintain_weight', // backwards compat
      activityLevel,
      intensity,
      intensityCalAdj,
      targetCalories: t.targetCalories,
      targetProtein: t.targetProtein,
      targetWater: t.targetWater,
    };
    await saveData('userProfile', profile);
    await saveData('onboardingComplete', true);
    onComplete();
  };

  const canProceed = [
    true,                                                              // 0 welcome
    name.trim().length > 0 && email.trim().length > 0,                // 1 name+email
    height.length > 0 && weight.length > 0,                           // 2 stats
    goals.length > 0,                         // 3 goals
    !!intensity,                              // 4 intensity
    !!activityLevel,                          // 5 activity
    true,                                     // 6 review
  ][step] ?? true;

  // Progress bar: step 1 = 1/5, step 5 = 5/5
  const progress = step > 0 ? step / CONTENT_STEPS : 0;

  return (
    <SafeAreaView style={s.container}>
      {step > 0 && step < TOTAL_STEPS - 1 && (
        <View style={s.progressWrap}>
          {step > 1 && (
            <TouchableOpacity onPress={goBack} style={s.backBtn} hitSlop={8}>
              <Ionicons name="arrow-back" size={22} color={C.primary} />
            </TouchableOpacity>
          )}
          <View style={s.progressTrack}>
            <View style={[s.progressFill, { width: `${Math.min(progress, 1) * 100}%` }]} />
          </View>
          <Text style={s.stepCount}>{step}/{CONTENT_STEPS}</Text>
        </View>
      )}

      <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : 'height'}>
        <ScrollView
          contentContainerStyle={s.scroll}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          <Animated.View style={{ transform: [{ translateX: slideAnim }] }}>
            {step === 0 && <StepWelcome onNext={goNext} />}
            {step === 1 && <StepName name={name} setName={setName} email={email} setEmail={setEmail} canProceed={canProceed} onNext={goNext} />}
            {step === 2 && (
              <StepStats
                gender={gender} setGender={setGender}
                age={age} setAge={setAge}
                height={height} setHeight={setHeight}
                weight={weight} setWeight={setWeight}
                canProceed={canProceed} onNext={goNext}
              />
            )}
            {step === 3 && (
              <StepGoals goals={goals} toggleGoal={toggleGoal} canProceed={canProceed} onNext={goNext} />
            )}
            {step === 4 && (
              <StepIntensity
                intensityData={intensityData}
                primaryGoal={primaryGoal}
                intensity={intensity}
                setIntensity={setIntensity}
                canProceed={canProceed}
                onNext={goNext}
              />
            )}
            {step === 5 && (
              <StepActivity activityLevel={activityLevel} setActivityLevel={setActivityLevel} canProceed={canProceed} onNext={goNext} />
            )}
            {step === 6 && (
              <StepReview
                name={name} goals={goals}
                intensityOpt={selectedIntensityOpt}
                activityLevel={activityLevel}
                targets={targets}
                saving={saving}
                onFinish={finish}
              />
            )}
          </Animated.View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

// ─── Step 0: Welcome ──────────────────────────────────────────────────────────

function StepWelcome({ onNext }) {
  return (
    <View style={s.stepWrap}>
      <View style={s.welcomeIconWrap}>
        <View style={s.welcomeIcon}>
          <Ionicons name="barbell" size={52} color="#fff" />
        </View>
        <View style={s.welcomeIconRing} />
      </View>
      <Text style={s.welcomeTitle}>Welcome to FitTrack</Text>
      <Text style={s.welcomeSub}>
        Your personal coach for workouts, nutrition, and daily habits — all in one place.
      </Text>
      <View style={s.featureList}>
        <Feature icon="barbell-outline"   color={C.primary} text="Log workouts & track personal records" />
        <Feature icon="nutrition-outline" color={C.teal}    text="Track meals and hit your macro goals" />
        <Feature icon="trophy-outline"    color="#FF9500"   text="Earn XP, level up, and complete challenges" />
        <Feature icon="flame-outline"     color="#FF6B6B"   text="Build streaks and stay consistent" />
      </View>
      <TouchableOpacity style={s.primaryBtn} onPress={onNext}>
        <Text style={s.primaryBtnTxt}>Get Started</Text>
        <Ionicons name="arrow-forward" size={18} color="#fff" style={{ marginLeft: 8 }} />
      </TouchableOpacity>
      <Text style={s.welcomeNote}>Takes about 2 minutes to set up</Text>
    </View>
  );
}

function Feature({ icon, color, text }) {
  return (
    <View style={s.featureRow}>
      <View style={[s.featureIcon, { backgroundColor: color + '22' }]}>
        <Ionicons name={icon} size={18} color={color} />
      </View>
      <Text style={s.featureTxt}>{text}</Text>
    </View>
  );
}

// ─── Step 1: Name ─────────────────────────────────────────────────────────────

function StepName({ name, setName, email, setEmail, canProceed, onNext }) {
  const emailRef = React.useRef(null);
  return (
    <View style={s.stepWrap}>
      <StepHeader emoji="👋" title="Let's get to know you" sub="Tell us a bit about yourself" />

      <Text style={s.fieldLabel}>YOUR NAME</Text>
      <TextInput
        style={s.nameInput}
        placeholder="e.g. Alex"
        placeholderTextColor={C.sub}
        value={name}
        onChangeText={setName}
        autoFocus
        autoCapitalize="words"
        returnKeyType="next"
        onSubmitEditing={() => emailRef.current?.focus()}
      />

      <Text style={[s.fieldLabel, { marginTop: 20 }]}>EMAIL ADDRESS</Text>
      <View style={s.emailInputRow}>
        <Ionicons name="mail-outline" size={18} color={C.sub} style={{ marginRight: 10 }} />
        <TextInput
          ref={emailRef}
          style={s.emailInput}
          placeholder="you@example.com"
          placeholderTextColor={C.sub}
          value={email}
          onChangeText={setEmail}
          keyboardType="email-address"
          autoCapitalize="none"
          autoCorrect={false}
          returnKeyType="done"
          onSubmitEditing={() => canProceed && onNext()}
        />
      </View>
      <Text style={s.emailNote}>Used to identify your account locally. No emails are sent.</Text>

      <NextBtn disabled={!canProceed} onPress={onNext} />
    </View>
  );
}

// ─── Step 2: Stats ────────────────────────────────────────────────────────────

function StepStats({ gender, setGender, age, setAge, height, setHeight, weight, setWeight, canProceed, onNext }) {
  return (
    <View style={s.stepWrap}>
      <StepHeader emoji="📏" title="Tell us about you" sub="Used to calculate your personalized targets" />

      <Text style={s.fieldLabel}>GENDER</Text>
      <View style={s.pillRow}>
        {GENDERS.map(g => (
          <TouchableOpacity
            key={g.id}
            style={[s.pill, gender === g.id && s.pillActive]}
            onPress={() => setGender(g.id)}
          >
            <Ionicons name={g.icon} size={16} color={gender === g.id ? '#fff' : C.sub} />
            <Text style={[s.pillTxt, gender === g.id && s.pillTxtActive]}>{g.label}</Text>
          </TouchableOpacity>
        ))}
      </View>

      <View style={s.statsRow}>
        <StatInput label="AGE" placeholder="25" value={age} onChangeText={setAge} unit="yrs" />
        <StatInput label="HEIGHT" placeholder="175" value={height} onChangeText={setHeight} unit="cm" />
        <StatInput label="WEIGHT" placeholder="75" value={weight} onChangeText={setWeight} unit="kg" />
      </View>

      <NextBtn disabled={!canProceed} onPress={onNext} />
    </View>
  );
}

function StatInput({ label, placeholder, value, onChangeText, unit }) {
  return (
    <View style={s.statInputWrap}>
      <Text style={s.fieldLabel}>{label}</Text>
      <View style={s.statInputRow}>
        <TextInput
          style={s.statInput}
          placeholder={placeholder}
          placeholderTextColor={C.sub}
          keyboardType="decimal-pad"
          value={value}
          onChangeText={onChangeText}
        />
        <Text style={s.statUnit}>{unit}</Text>
      </View>
    </View>
  );
}

// ─── Step 3: Goals (multi-select, max 2) ──────────────────────────────────────

function StepGoals({ goals, toggleGoal, canProceed, onNext }) {
  const count = goals.length;
  return (
    <View style={s.stepWrap}>
      <StepHeader
        emoji="🎯"
        title="What are your goals?"
        sub="Pick up to 2 — we'll build your plan around them"
      />

      <View style={s.selectionBadgeRow}>
        {count === 0 && <Text style={s.selectionHint}>Tap a goal to select it</Text>}
        {count > 0 && (
          <View style={s.selectionBadge}>
            <Text style={s.selectionBadgeTxt}>{count}/2 selected</Text>
          </View>
        )}
        {count === 2 && <Text style={s.selectionHint}>  Max reached</Text>}
      </View>

      <View style={s.optionGrid}>
        {GOALS.map((g, i) => {
          const selected = goals.includes(g.id);
          const disabled = !selected && count >= 2;
          const order = selected ? goals.indexOf(g.id) + 1 : null;
          return (
            <TouchableOpacity
              key={g.id}
              style={[
                s.goalCard,
                selected && { borderColor: g.color, borderWidth: 2 },
                disabled && s.goalCardDisabled,
              ]}
              onPress={() => !disabled && toggleGoal(g.id)}
              activeOpacity={disabled ? 1 : 0.75}
            >
              <View style={[s.goalIconBox, { backgroundColor: selected ? g.color : g.bg }]}>
                <Ionicons name={g.icon} size={24} color={selected ? '#fff' : g.color} />
              </View>
              <Text style={[s.goalLabel, selected && { color: g.color }, disabled && { color: C.sub }]}>
                {g.label}
              </Text>
              {selected && (
                <View style={[s.goalOrderBadge, { backgroundColor: g.color }]}>
                  <Text style={s.goalOrderTxt}>{order}</Text>
                </View>
              )}
            </TouchableOpacity>
          );
        })}
      </View>

      <NextBtn disabled={!canProceed} onPress={onNext} label="Continue" />
    </View>
  );
}

// ─── Step 4: Intensity ────────────────────────────────────────────────────────

function StepIntensity({ intensityData, primaryGoal, intensity, setIntensity, canProceed, onNext }) {
  const goalMeta = GOALS.find(g => g.id === primaryGoal);

  return (
    <View style={s.stepWrap}>
      <View style={s.stepHeaderWrap}>
        <View style={[s.intensityGoalPill, { backgroundColor: goalMeta?.bg }]}>
          <Ionicons name={goalMeta?.icon} size={14} color={goalMeta?.color} />
          <Text style={[s.intensityGoalPillTxt, { color: goalMeta?.color }]}>{goalMeta?.label}</Text>
        </View>
        <Text style={s.stepTitle}>{intensityData?.title}</Text>
        <Text style={s.stepSub}>{intensityData?.sub}</Text>
      </View>

      <View style={s.intensityList}>
        {intensityData?.options.map(opt => {
          const selected = intensity === opt.id;
          const adjText = opt.calAdj === 0 ? '±0 kcal/day'
            : opt.calAdj > 0 ? `+${opt.calAdj} kcal/day`
            : `${opt.calAdj} kcal/day`;
          const adjColor = opt.calAdj > 0 ? '#00A887' : opt.calAdj < 0 ? '#FF6B6B' : C.sub;
          const adjBg = opt.calAdj > 0 ? '#E6FFF9' : opt.calAdj < 0 ? '#FFF0F0' : '#F2F4F8';

          return (
            <TouchableOpacity
              key={opt.id}
              style={[s.intensityCard, selected && s.intensityCardActive]}
              onPress={() => setIntensity(opt.id)}
              activeOpacity={0.75}
            >
              <Text style={s.intensityEmoji}>{opt.emoji}</Text>
              <View style={s.intensityInfo}>
                <View style={s.intensityLabelRow}>
                  <Text style={[s.intensityLabel, selected && { color: C.primary }]}>{opt.label}</Text>
                  {opt.recommended && (
                    <View style={s.recommendedBadge}>
                      <Text style={s.recommendedTxt}>Recommended</Text>
                    </View>
                  )}
                </View>
                <Text style={s.intensityDesc}>{opt.desc}</Text>
              </View>
              <View style={[s.calAdjBadge, { backgroundColor: adjBg }]}>
                <Text style={[s.calAdjTxt, { color: adjColor }]}>{adjText}</Text>
              </View>
            </TouchableOpacity>
          );
        })}
      </View>

      <NextBtn disabled={!canProceed} onPress={onNext} label="Continue" />
    </View>
  );
}

// ─── Step 5: Activity ─────────────────────────────────────────────────────────

function StepActivity({ activityLevel, setActivityLevel, canProceed, onNext }) {
  return (
    <View style={s.stepWrap}>
      <StepHeader emoji="⚡" title="How active are you?" sub="We'll factor this into your daily calorie needs" />
      {ACTIVITY_LEVELS.map(a => (
        <TouchableOpacity
          key={a.id}
          style={[s.activityCard, activityLevel === a.id && s.activityCardActive]}
          onPress={() => setActivityLevel(a.id)}
          activeOpacity={0.75}
        >
          <View style={[s.activityIcon, activityLevel === a.id && s.activityIconActive]}>
            <Ionicons name={a.icon} size={22} color={activityLevel === a.id ? '#fff' : C.primary} />
          </View>
          <View style={{ flex: 1 }}>
            <Text style={[s.activityLabel, activityLevel === a.id && { color: C.primary }]}>{a.label}</Text>
            <Text style={s.activityDesc}>{a.desc}</Text>
          </View>
          {activityLevel === a.id && <Ionicons name="checkmark-circle" size={22} color={C.primary} />}
        </TouchableOpacity>
      ))}
      <NextBtn disabled={!canProceed} onPress={onNext} label="Calculate My Plan" />
    </View>
  );
}

// ─── Step 6: Review ───────────────────────────────────────────────────────────

function StepReview({ name, goals, intensityOpt, activityLevel, targets, saving, onFinish }) {
  const actMeta = ACTIVITY_LEVELS.find(a => a.id === activityLevel) || ACTIVITY_LEVELS[1];

  return (
    <View style={s.stepWrap}>
      <View style={s.reviewHeader}>
        <View style={s.reviewAvatar}>
          <Text style={s.reviewAvatarTxt}>{name ? name[0].toUpperCase() : '?'}</Text>
        </View>
        <Text style={s.reviewTitle}>You're all set, {name}!</Text>
        <Text style={s.reviewSub}>Here's your personalized plan</Text>
      </View>

      {/* Targets card */}
      <View style={s.planCard}>
        <Text style={s.planCardTitle}>DAILY TARGETS</Text>
        <View style={s.planRow}>
          <PlanStat icon="flame-outline"   color="#FF9500"   label="Calories" value={`${targets?.targetCalories ?? '—'} kcal`} />
          <PlanStat icon="fitness-outline" color={C.primary} label="Protein"  value={`${targets?.targetProtein ?? '—'}g`} />
          <PlanStat icon="water-outline"   color="#5B9FE9"   label="Water"    value={`${targets ? (targets.targetWater / 1000).toFixed(1) : '—'}L`} />
        </View>
      </View>

      {/* Goals */}
      <View style={s.reviewSection}>
        <Text style={s.reviewSectionTitle}>YOUR GOALS</Text>
        <View style={s.reviewGoalsRow}>
          {goals.map(gid => {
            const g = GOALS.find(x => x.id === gid);
            if (!g) return null;
            return (
              <View key={gid} style={[s.reviewGoalChip, { backgroundColor: g.bg, borderColor: g.color }]}>
                <Ionicons name={g.icon} size={14} color={g.color} />
                <Text style={[s.reviewGoalChipTxt, { color: g.color }]}>{g.label}</Text>
              </View>
            );
          })}
        </View>
      </View>

      {/* Details */}
      <View style={s.reviewDetails}>
        {intensityOpt && (
          <ReviewDetail
            left={<Text style={s.intensityEmojiSm}>{intensityOpt.emoji}</Text>}
            label="Approach"
            value={`${intensityOpt.label} · ${intensityOpt.calAdj === 0 ? '±0' : intensityOpt.calAdj > 0 ? `+${intensityOpt.calAdj}` : intensityOpt.calAdj} kcal/day`}
          />
        )}
        <ReviewDetail
          left={<Ionicons name={actMeta.icon} size={18} color={C.primary} />}
          leftBg="#EEF0FF"
          label="Activity Level"
          value={actMeta.label}
        />
      </View>

      <Text style={s.reviewNote}>
        Targets are calculated from your stats. Adjust anytime in your Profile.
      </Text>

      <TouchableOpacity
        style={[s.primaryBtn, saving && { opacity: 0.7 }]}
        onPress={onFinish}
        disabled={saving}
      >
        <Ionicons name="rocket-outline" size={20} color="#fff" style={{ marginRight: 8 }} />
        <Text style={s.primaryBtnTxt}>{saving ? 'Setting up…' : "Let's Go!"}</Text>
      </TouchableOpacity>
    </View>
  );
}

function PlanStat({ icon, color, label, value }) {
  return (
    <View style={s.planStat}>
      <View style={[s.planStatIcon, { backgroundColor: color + '28' }]}>
        <Ionicons name={icon} size={18} color={color} />
      </View>
      <Text style={[s.planStatVal, { color }]}>{value}</Text>
      <Text style={s.planStatLbl}>{label}</Text>
    </View>
  );
}

function ReviewDetail({ left, leftBg, label, value }) {
  return (
    <View style={s.reviewDetailRow}>
      <View style={[s.reviewDetailIcon, leftBg && { backgroundColor: leftBg }]}>
        {left}
      </View>
      <View>
        <Text style={s.reviewDetailLbl}>{label}</Text>
        <Text style={s.reviewDetailVal}>{value}</Text>
      </View>
    </View>
  );
}

// ─── Shared ───────────────────────────────────────────────────────────────────

function StepHeader({ emoji, title, sub }) {
  return (
    <View style={s.stepHeaderWrap}>
      <Text style={s.stepEmoji}>{emoji}</Text>
      <Text style={s.stepTitle}>{title}</Text>
      <Text style={s.stepSub}>{sub}</Text>
    </View>
  );
}

function NextBtn({ onPress, disabled, label = 'Continue' }) {
  return (
    <TouchableOpacity
      style={[s.primaryBtn, disabled && s.primaryBtnDisabled]}
      onPress={onPress}
      disabled={disabled}
      activeOpacity={0.8}
    >
      <Text style={s.primaryBtnTxt}>{label}</Text>
      <Ionicons name="arrow-forward" size={18} color="#fff" style={{ marginLeft: 8 }} />
    </TouchableOpacity>
  );
}

// ─── Styles ───────────────────────────────────────────────────────────────────

const s = StyleSheet.create({
  container: { flex: 1, backgroundColor: C.bg },

  progressWrap: {
    flexDirection: 'row', alignItems: 'center', gap: 10,
    paddingHorizontal: 20, paddingVertical: 12,
  },
  backBtn: { padding: 4 },
  progressTrack: { flex: 1, height: 4, backgroundColor: C.border, borderRadius: 2 },
  progressFill: { height: 4, backgroundColor: C.primary, borderRadius: 2 },
  stepCount: { fontSize: 12, color: C.sub, fontWeight: '600', minWidth: 28, textAlign: 'right' },

  scroll: { flexGrow: 1, paddingBottom: 40 },
  stepWrap: { paddingHorizontal: 24, paddingTop: 16 },

  // Welcome
  welcomeIconWrap: { alignItems: 'center', marginBottom: 28, marginTop: 16 },
  welcomeIcon: {
    width: 100, height: 100, borderRadius: 30,
    backgroundColor: C.primary, alignItems: 'center', justifyContent: 'center',
    shadowColor: C.primary, shadowOpacity: 0.35, shadowRadius: 20, elevation: 8,
  },
  welcomeIconRing: {
    position: 'absolute', width: 130, height: 130, borderRadius: 40,
    borderWidth: 2, borderColor: C.primary + '30',
  },
  welcomeTitle: { fontSize: 32, fontWeight: '800', color: C.text, textAlign: 'center', marginBottom: 10 },
  welcomeSub: { fontSize: 16, color: C.sub, textAlign: 'center', lineHeight: 24, marginBottom: 32 },
  featureList: { gap: 14, marginBottom: 36 },
  featureRow: { flexDirection: 'row', alignItems: 'center', gap: 14 },
  featureIcon: { width: 40, height: 40, borderRadius: 11, alignItems: 'center', justifyContent: 'center' },
  featureTxt: { fontSize: 15, color: C.text, flex: 1, fontWeight: '500' },
  welcomeNote: { fontSize: 13, color: C.sub, textAlign: 'center', marginTop: 14 },

  // Step header
  stepHeaderWrap: { alignItems: 'center', marginBottom: 24, marginTop: 8 },
  stepEmoji: { fontSize: 48, marginBottom: 12 },
  stepTitle: { fontSize: 24, fontWeight: '800', color: C.text, textAlign: 'center', marginBottom: 8 },
  stepSub: { fontSize: 15, color: C.sub, textAlign: 'center', lineHeight: 22 },

  // Name + Email
  nameInput: {
    borderWidth: 1, borderColor: C.border, borderRadius: 14,
    padding: 16, fontSize: 18, fontWeight: '600', color: C.text,
    backgroundColor: C.card,
  },
  emailInputRow: {
    flexDirection: 'row', alignItems: 'center',
    borderWidth: 1, borderColor: C.border, borderRadius: 14,
    paddingHorizontal: 16, backgroundColor: C.card,
  },
  emailInput: {
    flex: 1, paddingVertical: 16, fontSize: 16, color: C.text,
  },
  emailNote: { fontSize: 12, color: C.sub, marginTop: 8, marginBottom: 28 },

  // Stats
  fieldLabel: { fontSize: 11, color: C.sub, fontWeight: '700', marginBottom: 8, marginTop: 4, letterSpacing: 0.8 },
  pillRow: { flexDirection: 'row', gap: 10, marginBottom: 20 },
  pill: {
    flexDirection: 'row', alignItems: 'center', gap: 6,
    paddingHorizontal: 16, paddingVertical: 10, borderRadius: 20,
    borderWidth: 1, borderColor: C.border, backgroundColor: C.card,
  },
  pillActive: { backgroundColor: C.primary, borderColor: C.primary },
  pillTxt: { fontSize: 14, color: C.sub, fontWeight: '600' },
  pillTxtActive: { color: '#fff' },
  statsRow: { flexDirection: 'row', gap: 12, marginBottom: 28 },
  statInputWrap: { flex: 1 },
  statInputRow: {
    flexDirection: 'row', alignItems: 'center',
    borderWidth: 1, borderColor: C.border, borderRadius: 12,
    backgroundColor: C.card, paddingHorizontal: 12, paddingVertical: 10,
  },
  statInput: { flex: 1, fontSize: 18, fontWeight: '700', color: C.text, textAlign: 'center' },
  statUnit: { fontSize: 12, color: C.sub, fontWeight: '600' },

  // Goals
  selectionBadgeRow: { flexDirection: 'row', alignItems: 'center', marginBottom: 14 },
  selectionBadge: {
    backgroundColor: C.primary + '18', borderRadius: 20, paddingHorizontal: 12, paddingVertical: 5,
  },
  selectionBadgeTxt: { fontSize: 13, fontWeight: '700', color: C.primary },
  selectionHint: { fontSize: 13, color: C.sub },
  optionGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 12, marginBottom: 24 },
  goalCard: {
    width: (W - 48 - 12) / 2, backgroundColor: C.card, borderRadius: 16,
    padding: 16, alignItems: 'center', gap: 10,
    borderWidth: 1, borderColor: C.border,
    shadowColor: '#000', shadowOpacity: 0.05, shadowRadius: 8, elevation: 2,
  },
  goalCardDisabled: { opacity: 0.4 },
  goalIconBox: { width: 50, height: 50, borderRadius: 13, alignItems: 'center', justifyContent: 'center' },
  goalLabel: { fontSize: 13, fontWeight: '700', color: C.text, textAlign: 'center' },
  goalOrderBadge: {
    position: 'absolute', top: 10, right: 10,
    width: 20, height: 20, borderRadius: 10, alignItems: 'center', justifyContent: 'center',
  },
  goalOrderTxt: { fontSize: 11, fontWeight: '800', color: '#fff' },

  // Intensity
  intensityGoalPill: {
    flexDirection: 'row', alignItems: 'center', gap: 6,
    paddingHorizontal: 12, paddingVertical: 6, borderRadius: 20, marginBottom: 12,
  },
  intensityGoalPillTxt: { fontSize: 13, fontWeight: '700' },
  intensityList: { gap: 12, marginBottom: 24 },
  intensityCard: {
    flexDirection: 'row', alignItems: 'center', gap: 14,
    backgroundColor: C.card, borderRadius: 16, padding: 16,
    borderWidth: 1, borderColor: C.border,
    shadowColor: '#000', shadowOpacity: 0.04, shadowRadius: 6, elevation: 1,
  },
  intensityCardActive: { borderColor: C.primary, borderWidth: 2 },
  intensityEmoji: { fontSize: 28, width: 36, textAlign: 'center' },
  intensityInfo: { flex: 1 },
  intensityLabelRow: { flexDirection: 'row', alignItems: 'center', gap: 8, flexWrap: 'wrap' },
  intensityLabel: { fontSize: 16, fontWeight: '700', color: C.text },
  intensityDesc: { fontSize: 12, color: C.sub, marginTop: 3 },
  recommendedBadge: {
    backgroundColor: '#E6FFF9', borderRadius: 6, paddingHorizontal: 7, paddingVertical: 2,
  },
  recommendedTxt: { fontSize: 10, fontWeight: '700', color: '#00A887' },
  calAdjBadge: { borderRadius: 10, paddingHorizontal: 10, paddingVertical: 6, alignItems: 'center' },
  calAdjTxt: { fontSize: 12, fontWeight: '800' },

  // Activity
  activityCard: {
    flexDirection: 'row', alignItems: 'center', gap: 14,
    backgroundColor: C.card, borderRadius: 14, padding: 14, marginBottom: 10,
    borderWidth: 1, borderColor: C.border,
    shadowColor: '#000', shadowOpacity: 0.04, shadowRadius: 6, elevation: 1,
  },
  activityCardActive: { borderColor: C.primary, borderWidth: 2 },
  activityIcon: {
    width: 44, height: 44, borderRadius: 11,
    backgroundColor: '#EEF0FF', alignItems: 'center', justifyContent: 'center',
  },
  activityIconActive: { backgroundColor: C.primary },
  activityLabel: { fontSize: 15, fontWeight: '700', color: C.text },
  activityDesc: { fontSize: 12, color: C.sub, marginTop: 2 },

  // Review
  reviewHeader: { alignItems: 'center', marginBottom: 20, marginTop: 8 },
  reviewAvatar: {
    width: 76, height: 76, borderRadius: 38,
    backgroundColor: C.primary, alignItems: 'center', justifyContent: 'center', marginBottom: 14,
    shadowColor: C.primary, shadowOpacity: 0.3, shadowRadius: 12, elevation: 5,
  },
  reviewAvatarTxt: { fontSize: 32, fontWeight: '800', color: '#fff' },
  reviewTitle: { fontSize: 24, fontWeight: '800', color: C.text, textAlign: 'center' },
  reviewSub: { fontSize: 15, color: C.sub, marginTop: 6 },

  planCard: { backgroundColor: C.dark, borderRadius: 20, padding: 20, marginBottom: 14 },
  planCardTitle: { fontSize: 11, fontWeight: '700', color: '#ffffff60', marginBottom: 16, letterSpacing: 1 },
  planRow: { flexDirection: 'row', justifyContent: 'space-around' },
  planStat: { alignItems: 'center', gap: 6 },
  planStatIcon: { width: 40, height: 40, borderRadius: 10, alignItems: 'center', justifyContent: 'center' },
  planStatVal: { fontSize: 15, fontWeight: '800' },
  planStatLbl: { fontSize: 11, color: '#ffffff50' },

  reviewSection: { marginBottom: 12 },
  reviewSectionTitle: { fontSize: 11, fontWeight: '700', color: C.sub, letterSpacing: 1, marginBottom: 8 },
  reviewGoalsRow: { flexDirection: 'row', gap: 8, flexWrap: 'wrap' },
  reviewGoalChip: {
    flexDirection: 'row', alignItems: 'center', gap: 6,
    paddingHorizontal: 12, paddingVertical: 8, borderRadius: 20, borderWidth: 1,
  },
  reviewGoalChipTxt: { fontSize: 13, fontWeight: '700' },

  reviewDetails: { gap: 10, marginBottom: 16 },
  reviewDetailRow: {
    flexDirection: 'row', alignItems: 'center', gap: 14,
    backgroundColor: C.card, borderRadius: 14, padding: 14,
    borderWidth: 1, borderColor: C.border,
  },
  reviewDetailIcon: {
    width: 40, height: 40, borderRadius: 10,
    backgroundColor: '#F2F4F8', alignItems: 'center', justifyContent: 'center',
  },
  reviewDetailLbl: { fontSize: 11, color: C.sub, fontWeight: '700', letterSpacing: 0.5 },
  reviewDetailVal: { fontSize: 15, fontWeight: '700', color: C.text, marginTop: 2 },
  intensityEmojiSm: { fontSize: 20 },
  reviewNote: { fontSize: 13, color: C.sub, textAlign: 'center', lineHeight: 20, marginBottom: 20 },

  // Shared
  primaryBtn: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'center',
    backgroundColor: C.primary, borderRadius: 16, padding: 18, marginTop: 4,
    shadowColor: C.primary, shadowOpacity: 0.35, shadowRadius: 12, elevation: 5,
  },
  primaryBtnDisabled: { backgroundColor: C.border, shadowOpacity: 0 },
  primaryBtnTxt: { fontSize: 17, fontWeight: '700', color: '#fff' },
});
