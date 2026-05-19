import React, { useState, useEffect } from 'react';
import {
  View, Text, StyleSheet, TouchableOpacity, Modal,
  ScrollView, Dimensions,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { SPLITS, getFocusColor } from '../constants/splits';

const { width: W } = Dimensions.get('window');

const C = {
  primary: '#5B4FE9',
  bg: '#F2F4F8',
  card: '#FFFFFF',
  text: '#1C1C2E',
  sub: '#8B8FA8',
  border: '#E8EAF0',
  dark: '#1C1C2E',
};

const DAYS = [1, 2, 3, 4, 5, 6, 7];

export default function SplitPickerModal({ visible, currentSplit, onSelect, onClose }) {
  const [selectedDays, setSelectedDays] = useState(null);

  useEffect(() => {
    if (visible) {
      setSelectedDays(currentSplit?.days ?? null);
    }
  }, [visible]);

  const handleSelect = (splitDef) => {
    onSelect({
      name: splitDef.name,
      days: selectedDays,
      schedule: splitDef.schedule,
      dayIndex: 0,
    });
  };

  const splits = selectedDays ? (SPLITS[selectedDays] || []) : [];

  return (
    <Modal visible={visible} transparent animationType="slide" onRequestClose={onClose}>
      <View style={s.overlay}>
        <View style={s.sheet}>
          {/* Handle */}
          <View style={s.handle} />

          {/* Header */}
          <View style={s.header}>
            <View>
              <Text style={s.title}>Training Split</Text>
              <Text style={s.sub}>Pick a plan that fits your schedule</Text>
            </View>
            <TouchableOpacity style={s.closeBtn} onPress={onClose} hitSlop={8}>
              <Ionicons name="close" size={20} color={C.sub} />
            </TouchableOpacity>
          </View>

          <ScrollView
            showsVerticalScrollIndicator={false}
            keyboardShouldPersistTaps="handled"
            contentContainerStyle={s.scroll}
          >
            {/* Day selector */}
            <Text style={s.sectionLabel}>DAYS PER WEEK</Text>
            <View style={s.daysRow}>
              {DAYS.map(d => (
                <TouchableOpacity
                  key={d}
                  style={[s.dayBtn, selectedDays === d && s.dayBtnActive]}
                  onPress={() => setSelectedDays(d)}
                  activeOpacity={0.75}
                >
                  <Text style={[s.dayBtnNum, selectedDays === d && s.dayBtnNumActive]}>{d}</Text>
                  <Text style={[s.dayBtnLbl, selectedDays === d && s.dayBtnLblActive]}>
                    {d === 1 ? 'day' : 'days'}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>

            {/* Split list */}
            {selectedDays && (
              <>
                <Text style={s.sectionLabel}>{selectedDays}-DAY SPLITS</Text>
                {splits.map((split, i) => {
                  const isActive = currentSplit?.name === split.name && currentSplit?.days === selectedDays;
                  return (
                    <TouchableOpacity
                      key={i}
                      style={[s.splitCard, isActive && s.splitCardActive]}
                      onPress={() => handleSelect(split)}
                      activeOpacity={0.75}
                    >
                      <View style={s.splitCardTop}>
                        <Text style={[s.splitName, isActive && { color: C.primary }]}>
                          {split.name}
                        </Text>
                        {isActive
                          ? <View style={s.activeBadge}>
                              <Ionicons name="checkmark" size={12} color={C.primary} />
                              <Text style={s.activeBadgeTxt}>Active</Text>
                            </View>
                          : <Ionicons name="chevron-forward" size={16} color={C.sub} />
                        }
                      </View>
                      <View style={s.scheduleRow}>
                        {split.schedule.map((focus, j) => {
                          const { color, bg } = getFocusColor(focus);
                          return (
                            <View key={j} style={[s.focusChip, { backgroundColor: bg }]}>
                              <Text style={[s.focusChipDay, { color }]}>D{j + 1}</Text>
                              <Text style={[s.focusChipTxt, { color }]} numberOfLines={1}>
                                {focus}
                              </Text>
                            </View>
                          );
                        })}
                      </View>
                    </TouchableOpacity>
                  );
                })}
              </>
            )}

            {!selectedDays && (
              <View style={s.placeholder}>
                <Ionicons name="calendar-outline" size={48} color={C.border} />
                <Text style={s.placeholderTxt}>Select how many days{'\n'}per week you train</Text>
              </View>
            )}

            <View style={{ height: 20 }} />
          </ScrollView>
        </View>
      </View>
    </Modal>
  );
}

const s = StyleSheet.create({
  overlay: {
    flex: 1, justifyContent: 'flex-end', backgroundColor: 'rgba(0,0,0,0.45)',
  },
  sheet: {
    backgroundColor: C.card, borderTopLeftRadius: 28, borderTopRightRadius: 28,
    paddingTop: 12, maxHeight: '90%',
  },
  handle: {
    width: 36, height: 4, borderRadius: 2,
    backgroundColor: C.border, alignSelf: 'center', marginBottom: 16,
  },
  header: {
    flexDirection: 'row', alignItems: 'flex-start', justifyContent: 'space-between',
    paddingHorizontal: 24, marginBottom: 20,
  },
  title: { fontSize: 20, fontWeight: '800', color: C.text },
  sub: { fontSize: 13, color: C.sub, marginTop: 3 },
  closeBtn: {
    width: 32, height: 32, borderRadius: 16,
    backgroundColor: C.bg, alignItems: 'center', justifyContent: 'center',
  },

  scroll: { paddingHorizontal: 20 },
  sectionLabel: {
    fontSize: 11, fontWeight: '700', color: C.sub,
    letterSpacing: 1, marginBottom: 12, marginTop: 4,
  },

  // Day selector
  daysRow: {
    flexDirection: 'row', gap: 8, marginBottom: 24,
  },
  dayBtn: {
    flex: 1, alignItems: 'center', paddingVertical: 12,
    borderRadius: 14, borderWidth: 1.5, borderColor: C.border,
    backgroundColor: C.bg,
  },
  dayBtnActive: {
    backgroundColor: C.primary, borderColor: C.primary,
  },
  dayBtnNum: { fontSize: 18, fontWeight: '800', color: C.sub },
  dayBtnNumActive: { color: '#fff' },
  dayBtnLbl: { fontSize: 9, color: C.sub, marginTop: 2, fontWeight: '600' },
  dayBtnLblActive: { color: 'rgba(255,255,255,0.7)' },

  // Split cards
  splitCard: {
    backgroundColor: '#FAFBFC', borderRadius: 16, padding: 16, marginBottom: 10,
    borderWidth: 1.5, borderColor: C.border,
  },
  splitCardActive: {
    borderColor: C.primary, backgroundColor: '#F5F4FF',
  },
  splitCardTop: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
    marginBottom: 12,
  },
  splitName: { fontSize: 15, fontWeight: '700', color: C.text, flex: 1, marginRight: 8 },
  activeBadge: {
    flexDirection: 'row', alignItems: 'center', gap: 4,
    backgroundColor: '#EEF0FF', borderRadius: 8, paddingHorizontal: 8, paddingVertical: 3,
  },
  activeBadgeTxt: { fontSize: 11, fontWeight: '700', color: C.primary },

  scheduleRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 6 },
  focusChip: {
    flexDirection: 'row', alignItems: 'center', gap: 4,
    borderRadius: 8, paddingHorizontal: 8, paddingVertical: 5,
  },
  focusChipDay: { fontSize: 10, fontWeight: '700' },
  focusChipTxt: { fontSize: 11, fontWeight: '600', maxWidth: 90 },

  // Placeholder
  placeholder: { alignItems: 'center', paddingVertical: 40, gap: 12 },
  placeholderTxt: { fontSize: 15, color: C.sub, textAlign: 'center', lineHeight: 22 },
});
