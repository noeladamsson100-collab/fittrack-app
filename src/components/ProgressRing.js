import React, { useRef, useEffect } from 'react';
import { View, Text, Animated } from 'react-native';
import Svg, { Circle, G } from 'react-native-svg';

const AnimatedCircle = Animated.createAnimatedComponent(Circle);

export default function ProgressRing({
  size = 80,
  strokeWidth = 8,
  progress = 0,
  color = '#5B4FE9',
  trackColor = '#E8EAF0',
  valueText,
  label,
  valueFontSize,
}) {
  const clampedProgress = Math.min(Math.max(progress, 0), 1);
  const radius = (size - strokeWidth) / 2;
  const cx = size / 2;
  const cy = size / 2;
  const circumference = 2 * Math.PI * radius;

  const anim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.timing(anim, {
      toValue: clampedProgress,
      duration: 900,
      useNativeDriver: false,
    }).start();
  }, [clampedProgress]);

  const strokeDashoffset = anim.interpolate({
    inputRange: [0, 1],
    outputRange: [circumference, 0],
  });

  const fs = valueFontSize ?? (size < 70 ? 13 : 16);

  return (
    <View style={{ alignItems: 'center' }}>
      <View style={{ width: size, height: size, alignItems: 'center', justifyContent: 'center' }}>
        <Svg width={size} height={size} style={{ position: 'absolute' }}>
          <G rotation="-90" origin={`${cx},${cy}`}>
            <Circle
              cx={cx} cy={cy} r={radius}
              stroke={trackColor}
              strokeWidth={strokeWidth}
              fill="none"
            />
            <AnimatedCircle
              cx={cx} cy={cy} r={radius}
              stroke={color}
              strokeWidth={strokeWidth}
              fill="none"
              strokeDasharray={[circumference, circumference]}
              strokeDashoffset={strokeDashoffset}
              strokeLinecap="round"
            />
          </G>
        </Svg>
        {valueText ? (
          <Text style={{ fontSize: fs, fontWeight: '700', color: '#1C1C2E', textAlign: 'center' }}>
            {valueText}
          </Text>
        ) : null}
      </View>
      {label ? (
        <Text style={{ fontSize: 11, color: '#8B8FA8', marginTop: 5, textAlign: 'center', lineHeight: 16 }}>
          {label}
        </Text>
      ) : null}
    </View>
  );
}
