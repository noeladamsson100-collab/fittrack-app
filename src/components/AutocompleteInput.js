import React, { useState } from 'react';
import {
  View, Text, TextInput, TouchableOpacity, StyleSheet, ScrollView, ActivityIndicator,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';

const C = {
  text: '#1C1C2E',
  sub: '#8B8FA8',
  border: '#E8EAF0',
  card: '#FFFFFF',
  bg: '#FAFBFC',
  purple: '#5B4FE9',
  teal: '#00C9A7',
};

// ─── Exercise Autocomplete ─────────────────────────────────────────────────────
// suggestions: string[]
// onSelect: (name: string) => void
export function ExerciseAutocomplete({ value, onChangeText, onSelect, suggestions, placeholder, style }) {
  const [focused, setFocused] = useState(false);
  const show = focused && suggestions.length > 0;

  return (
    <View style={s.wrapper}>
      <View style={[s.inputRow, style, focused && s.inputFocused]}>
        <Ionicons name="barbell-outline" size={18} color={C.sub} style={s.inputIcon} />
        <TextInput
          style={s.input}
          value={value}
          onChangeText={onChangeText}
          placeholder={placeholder || 'Exercise name (e.g. Bench Press)'}
          placeholderTextColor={C.sub}
          onFocus={() => setFocused(true)}
          onBlur={() => setTimeout(() => setFocused(false), 150)}
          returnKeyType="next"
          autoCapitalize="words"
        />
        {value.length > 0 && (
          <TouchableOpacity onPress={() => { onChangeText(''); }} hitSlop={8}>
            <Ionicons name="close-circle" size={18} color={C.sub} />
          </TouchableOpacity>
        )}
      </View>

      {show && (
        <View style={s.list}>
          {suggestions.map((name, i) => (
            <TouchableOpacity
              key={i}
              style={[s.item, i < suggestions.length - 1 && s.itemBorder]}
              onPress={() => { onSelect(name); setFocused(false); }}
              activeOpacity={0.7}
            >
              <View style={s.exerciseIconBox}>
                <Ionicons name="barbell" size={14} color={C.purple} />
              </View>
              <Text style={s.itemText} numberOfLines={1}>{name}</Text>
              <Ionicons name="arrow-up-outline" size={14} color={C.sub} style={{ transform: [{ rotate: '45deg' }] }} />
            </TouchableOpacity>
          ))}
        </View>
      )}
    </View>
  );
}

// ─── Food Autocomplete ────────────────────────────────────────────────────────
// suggestions: Array<{ name, calories, protein, carbs, fat, serving }>
// onSelect: (food) => void
export function FoodAutocomplete({ value, onChangeText, onSelect, suggestions, isLoading, placeholder, style }) {
  const [focused, setFocused] = useState(false);
  const show = focused && (suggestions.length > 0 || isLoading);

  return (
    <View style={s.wrapper}>
      <View style={[s.inputRow, style, focused && s.inputFocused]}>
        <Ionicons name="search-outline" size={18} color={C.sub} style={s.inputIcon} />
        <TextInput
          style={s.input}
          value={value}
          onChangeText={onChangeText}
          placeholder={placeholder || 'Search food or brand (e.g. Oatmeal, Whey)'}
          placeholderTextColor={C.sub}
          onFocus={() => setFocused(true)}
          onBlur={() => setTimeout(() => setFocused(false), 150)}
          returnKeyType="next"
          autoCapitalize="words"
        />
        {isLoading
          ? <ActivityIndicator size="small" color={C.teal} style={{ marginLeft: 4 }} />
          : value.length > 0 && (
            <TouchableOpacity onPress={() => { onChangeText(''); }} hitSlop={8}>
              <Ionicons name="close-circle" size={18} color={C.sub} />
            </TouchableOpacity>
          )
        }
      </View>

      {show && (
        <View style={s.list}>
          {isLoading && suggestions.length === 0 ? (
            <View style={s.loadingRow}>
              <ActivityIndicator size="small" color={C.teal} />
              <Text style={s.loadingTxt}>Searching products...</Text>
            </View>
          ) : (
            suggestions.map((food, i) => (
              <TouchableOpacity
                key={i}
                style={[s.item, i < suggestions.length - 1 && s.itemBorder]}
                onPress={() => { onSelect(food); setFocused(false); }}
                activeOpacity={0.7}
              >
                <View style={s.foodIconBox}>
                  <Ionicons name={food.brand ? 'storefront-outline' : 'nutrition'} size={14} color={C.teal} />
                </View>
                <View style={s.foodInfo}>
                  <Text style={s.itemText} numberOfLines={1}>{food.name}</Text>
                  <Text style={s.foodMeta} numberOfLines={1}>
                    {food.brand ? food.brand + ' · ' : ''}{food.serving} · {food.calories} kcal · {food.protein}g protein
                  </Text>
                </View>
                <View style={s.calBadge}>
                  <Text style={s.calBadgeTxt}>{food.calories}</Text>
                  <Text style={s.calBadgeLbl}>kcal</Text>
                </View>
              </TouchableOpacity>
            ))
          )}
        </View>
      )}
    </View>
  );
}

const s = StyleSheet.create({
  wrapper: { marginBottom: 12 },

  inputRow: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: C.border,
    borderRadius: 12,
    backgroundColor: C.bg,
    paddingHorizontal: 12,
    paddingVertical: 2,
  },
  inputFocused: {
    borderColor: '#5B4FE9',
    backgroundColor: '#FAFCFF',
  },
  inputIcon: { marginRight: 8 },
  input: {
    flex: 1,
    fontSize: 16,
    color: C.text,
    paddingVertical: 12,
  },

  list: {
    backgroundColor: C.card,
    borderWidth: 1,
    borderColor: C.border,
    borderRadius: 12,
    marginTop: 4,
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOpacity: 0.08,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: 4 },
    elevation: 4,
  },
  item: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 14,
    paddingVertical: 11,
    gap: 10,
  },
  itemBorder: {
    borderBottomWidth: 1,
    borderBottomColor: '#F0F0F5',
  },
  itemText: {
    fontSize: 15,
    color: C.text,
    fontWeight: '500',
    flex: 1,
  },

  exerciseIconBox: {
    width: 28,
    height: 28,
    borderRadius: 7,
    backgroundColor: '#EEF0FF',
    alignItems: 'center',
    justifyContent: 'center',
  },

  foodIconBox: {
    width: 28,
    height: 28,
    borderRadius: 7,
    backgroundColor: '#E6FFF9',
    alignItems: 'center',
    justifyContent: 'center',
  },
  foodInfo: { flex: 1 },
  foodMeta: { fontSize: 12, color: C.sub, marginTop: 1 },

  calBadge: { alignItems: 'center' },
  calBadgeTxt: { fontSize: 14, fontWeight: '700', color: '#FF9500' },
  calBadgeLbl: { fontSize: 10, color: C.sub },

  loadingRow: {
    flexDirection: 'row', alignItems: 'center', gap: 10,
    paddingHorizontal: 14, paddingVertical: 14,
  },
  loadingTxt: { fontSize: 14, color: C.sub },
});
