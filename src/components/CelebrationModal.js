import React, { useRef, useEffect } from 'react';
import { View, Text, Animated, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

export default function CelebrationModal({ visible, icon, iconColor, title, subtitle, xp, onHide }) {
  const slide = useRef(new Animated.Value(120)).current;
  const opacity = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    if (!visible) return;

    Animated.parallel([
      Animated.spring(slide, { toValue: 0, tension: 60, friction: 8, useNativeDriver: true }),
      Animated.timing(opacity, { toValue: 1, duration: 200, useNativeDriver: true }),
    ]).start();

    const timer = setTimeout(() => {
      Animated.parallel([
        Animated.timing(slide, { toValue: 120, duration: 280, useNativeDriver: true }),
        Animated.timing(opacity, { toValue: 0, duration: 280, useNativeDriver: true }),
      ]).start(() => onHide?.());
    }, 2800);

    return () => clearTimeout(timer);
  }, [visible]);

  if (!visible) return null;

  const ic = iconColor || '#5B4FE9';

  return (
    <Animated.View style={[s.banner, { transform: [{ translateY: slide }], opacity }]}>
      <View style={[s.iconBox, { backgroundColor: ic + '25' }]}>
        <Ionicons name={icon || 'star'} size={22} color={ic} />
      </View>
      <View style={s.textBox}>
        <Text style={s.title}>{title}</Text>
        {subtitle ? <Text style={s.sub}>{subtitle}</Text> : null}
      </View>
      {xp ? (
        <View style={s.xpBadge}>
          <Text style={s.xpText}>+{xp}</Text>
          <Text style={s.xpLabel}>XP</Text>
        </View>
      ) : null}
    </Animated.View>
  );
}

const s = StyleSheet.create({
  banner: {
    position: 'absolute',
    bottom: 110,
    left: 16,
    right: 16,
    backgroundColor: '#1C1C2E',
    borderRadius: 18,
    padding: 14,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    shadowColor: '#000',
    shadowOpacity: 0.35,
    shadowRadius: 20,
    shadowOffset: { width: 0, height: 6 },
    elevation: 12,
    zIndex: 1000,
  },
  iconBox: {
    width: 44,
    height: 44,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  textBox: { flex: 1 },
  title: { color: '#FFFFFF', fontSize: 15, fontWeight: '700' },
  sub: { color: '#9BA3B8', fontSize: 12, marginTop: 2 },
  xpBadge: {
    backgroundColor: '#5B4FE9',
    borderRadius: 20,
    paddingHorizontal: 10,
    paddingVertical: 5,
    alignItems: 'center',
  },
  xpText: { color: '#FFFFFF', fontSize: 14, fontWeight: '800' },
  xpLabel: { color: '#BDB8FF', fontSize: 10, fontWeight: '600' },
});
