import React, { useEffect, useRef } from 'react';
import { View, StyleSheet, Dimensions, Animated } from 'react-native';

const { width, height } = Dimensions.get('window');

const AnimatedBackground = () => {
  const pulse1 = useRef(new Animated.Value(0)).current;
  const pulse2 = useRef(new Animated.Value(0)).current;
  const pulse3 = useRef(new Animated.Value(0)).current;
  const float1 = useRef(new Animated.Value(0)).current;
  const float2 = useRef(new Animated.Value(0)).current;
  const float3 = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    // Pulse animations
    const createPulseAnimation = (value: Animated.Value, delay: number) => {
      return Animated.sequence([
        Animated.delay(delay),
        Animated.loop(
          Animated.sequence([
            Animated.timing(value, {
              toValue: 1,
              duration: 4000,
              useNativeDriver: true,
            }),
            Animated.timing(value, {
              toValue: 0,
              duration: 4000,
              useNativeDriver: true,
            }),
          ])
        ),
      ]);
    };

    // Floating animations
    const createFloatAnimation = (value: Animated.Value, startDelay: number) => {
      return Animated.sequence([
        Animated.delay(startDelay),
        Animated.loop(
          Animated.sequence([
            Animated.timing(value, {
              toValue: 1,
              duration: 8000,
              useNativeDriver: true,
            }),
            Animated.timing(value, {
              toValue: 0,
              duration: 8000,
              useNativeDriver: true,
            }),
          ])
        ),
      ]);
    };

    Animated.parallel([
      createPulseAnimation(pulse1, 0),
      createPulseAnimation(pulse2, 1300),
      createPulseAnimation(pulse3, 2600),
      createFloatAnimation(float1, 0),
      createFloatAnimation(float2, 2000),
      createFloatAnimation(float3, 4000),
    ]).start();
  }, []);

  const getPulseStyle = (animValue: Animated.Value, size: number, left: number, top: number) => ({
    position: 'absolute' as const,
    width: size,
    height: size,
    borderRadius: size / 2,
    left,
    top,
    backgroundColor: '#ff850b',
    opacity: animValue.interpolate({
      inputRange: [0, 1],
      outputRange: [0.08, 0.03],
    }),
    transform: [
      {
        scale: animValue.interpolate({
          inputRange: [0, 1],
          outputRange: [1, 2.5],
        }),
      },
    ],
  });

  const getFloatStyle = (animValue: Animated.Value, size: number, startX: number, startY: number, distance: number) => ({
    position: 'absolute' as const,
    width: size,
    height: size,
    borderRadius: size / 2,
    left: startX,
    top: startY,
    backgroundColor: '#ff850b',
    opacity: 0.1,
    transform: [
      {
        translateY: animValue.interpolate({
          inputRange: [0, 1],
          outputRange: [0, -distance],
        }),
      },
    ],
  });

  return (
    <View style={styles.container}>
      {/* Static Background Gradient */}
      <View style={styles.backgroundGradient} />
      
      {/* Floating Particles */}
      <Animated.View
        style={getFloatStyle(float1, 8, width * 0.2, height * 0.8, 100)}
      />
      <Animated.View
        style={getFloatStyle(float2, 12, width * 0.7, height * 0.6, 150)}
      />
      <Animated.View
        style={getFloatStyle(float3, 6, width * 0.9, height * 0.3, 80)}
      />
      
      {/* Pulsing Orbs */}
      <Animated.View
        style={getPulseStyle(pulse1, 200, width * 0.8, height * 0.1)}
      />
      <Animated.View
        style={getPulseStyle(pulse2, 150, width * 0.1, height * 0.6)}
      />
      <Animated.View
        style={getPulseStyle(pulse3, 100, width * 0.7, height * 0.7)}
      />

      {/* Grid Pattern */}
      <View style={styles.grid}>
        {Array.from({ length: 20 }).map((_, i) => (
          <View key={i} style={styles.gridLine} />
        ))}
      </View>

      {/* Corner Accents */}
      <View style={[styles.cornerAccent, styles.cornerTopLeft]} />
      <View style={[styles.cornerAccent, styles.cornerTopRight]} />
      <View style={[styles.cornerAccent, styles.cornerBottomLeft]} />
      <View style={[styles.cornerAccent, styles.cornerBottomRight]} />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: '#073737',
    overflow: 'hidden',
  },
  backgroundGradient: {
    ...StyleSheet.absoluteFillObject,
    background: 'linear-gradient(135deg, #073737 0%, #0A3638 50%, #052525 100%)',
  },
  grid: {
    ...StyleSheet.absoluteFillObject,
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    opacity: 0.03,
  },
  gridLine: {
    width: 1,
    backgroundColor: '#fff',
    height: '100%',
    marginHorizontal: width / 20,
  },
  cornerAccent: {
    position: 'absolute',
    width: 200,
    height: 200,
    borderRadius: 100,
    backgroundColor: '#ff850b',
    opacity: 0.02,
  },
  cornerTopLeft: {
    top: -100,
    left: -100,
  },
  cornerTopRight: {
    top: -100,
    right: -100,
  },
  cornerBottomLeft: {
    bottom: -100,
    left: -100,
  },
  cornerBottomRight: {
    bottom: -100,
    right: -100,
  },
});

export default AnimatedBackground;