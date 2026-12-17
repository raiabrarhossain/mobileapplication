// src/screens/SplashScreen.js
import { useEffect, useRef } from 'react';
import { Animated, Easing, StatusBar, StyleSheet, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { MotiText, MotiView } from 'moti';
import * as ExpoSplashScreen from 'expo-splash-screen';
import { Image } from 'expo-image';

export default function SplashScreen({ navigation }) {
  const logoScale = useRef(new Animated.Value(0.25)).current;
  const logoOpacity = useRef(new Animated.Value(0)).current;
  const logoSpin = useRef(new Animated.Value(-14)).current;
  const glowPulse = useRef(new Animated.Value(0.92)).current;
  const glowOpacity = useRef(new Animated.Value(0.45)).current;
  const orbitRotate = useRef(new Animated.Value(0)).current;
  const ring1Anim = useRef(new Animated.Value(0)).current;
  const ring2Anim = useRef(new Animated.Value(0)).current;
  const shineAnim = useRef(new Animated.Value(-160)).current;

  useEffect(() => {
    // Dismiss native Android loading splash overlay immediately
    ExpoSplashScreen.hideAsync().catch(() => {});

    // 1. Entrance pop-in + metallic settle + diagonal gleam sweep + gentle breath
    const entrance = Animated.sequence([
      Animated.parallel([
        Animated.timing(logoOpacity, {
          toValue: 1,
          duration: 500,
          easing: Easing.out(Easing.cubic),
          useNativeDriver: true,
        }),
        Animated.spring(logoScale, {
          toValue: 1.0,
          friction: 5,
          tension: 55,
          useNativeDriver: true,
        }),
        Animated.timing(logoSpin, {
          toValue: 0,
          duration: 850,
          easing: Easing.out(Easing.back(1.3)),
          useNativeDriver: true,
        }),
      ]),
      // Glossy diagonal light sweep across the emblem
      Animated.timing(shineAnim, {
        toValue: 220,
        duration: 950,
        easing: Easing.inOut(Easing.ease),
        useNativeDriver: true,
      }),
    ]);

    // 2. Continuous orbital rotation for outer glowing halo
    const orbitLoop = Animated.loop(
      Animated.timing(orbitRotate, {
        toValue: 1,
        duration: 6000,
        easing: Easing.linear,
        useNativeDriver: true,
      })
    );

    // 3. Expanding atomic pulse rings
    const ring1Loop = Animated.loop(
      Animated.sequence([
        Animated.timing(ring1Anim, {
          toValue: 1,
          duration: 1800,
          easing: Easing.out(Easing.cubic),
          useNativeDriver: true,
        }),
        Animated.timing(ring1Anim, {
          toValue: 0,
          duration: 0,
          useNativeDriver: true,
        }),
      ])
    );

    const ring2Loop = Animated.loop(
      Animated.sequence([
        Animated.delay(750),
        Animated.timing(ring2Anim, {
          toValue: 1,
          duration: 1800,
          easing: Easing.out(Easing.cubic),
          useNativeDriver: true,
        }),
        Animated.timing(ring2Anim, {
          toValue: 0,
          duration: 0,
          useNativeDriver: true,
        }),
      ])
    );

    // 4. Soft breathing aura behind emblem
    const glowLoop = Animated.loop(
      Animated.sequence([
        Animated.parallel([
          Animated.timing(glowPulse, {
            toValue: 1.08,
            duration: 1100,
            easing: Easing.inOut(Easing.sin),
            useNativeDriver: true,
          }),
          Animated.timing(glowOpacity, {
            toValue: 0.85,
            duration: 1100,
            easing: Easing.inOut(Easing.sin),
            useNativeDriver: true,
          }),
        ]),
        Animated.parallel([
          Animated.timing(glowPulse, {
            toValue: 0.94,
            duration: 1100,
            easing: Easing.inOut(Easing.sin),
            useNativeDriver: true,
          }),
          Animated.timing(glowOpacity, {
            toValue: 0.45,
            duration: 1100,
            easing: Easing.inOut(Easing.sin),
            useNativeDriver: true,
          }),
        ]),
      ])
    );

    entrance.start();
    orbitLoop.start();
    ring1Loop.start();
    ring2Loop.start();
    glowLoop.start();

    // Navigate to Home screen after splash showcase completes
    const timer = setTimeout(() => {
      navigation.replace('Home');
    }, 3600);

    return () => {
      clearTimeout(timer);
      entrance.stop();
      orbitLoop.stop();
      ring1Loop.stop();
      ring2Loop.stop();
      glowLoop.stop();
    };
  }, [navigation, logoOpacity, logoScale, logoSpin, glowPulse, glowOpacity, orbitRotate, ring1Anim, ring2Anim, shineAnim]);

  const spinInterpolate = orbitRotate.interpolate({
    inputRange: [0, 1],
    outputRange: ['0deg', '360deg'],
  });

  const emblemTilt = logoSpin.interpolate({
    inputRange: [-14, 0],
    outputRange: ['-14deg', '0deg'],
  });

  const ring1Scale = ring1Anim.interpolate({
    inputRange: [0, 1],
    outputRange: [0.92, 1.58],
  });
  const ring1Opacity = ring1Anim.interpolate({
    inputRange: [0, 0.25, 1],
    outputRange: [0, 0.72, 0],
  });

  const ring2Scale = ring2Anim.interpolate({
    inputRange: [0, 1],
    outputRange: [0.92, 1.48],
  });
  const ring2Opacity = ring2Anim.interpolate({
    inputRange: [0, 0.25, 1],
    outputRange: [0, 0.58, 0],
  });

  return (
    <LinearGradient
      colors={['#1E7CC8', '#5249C9', '#8E44AD']}
      style={styles.container}
      start={{ x: 0, y: 0 }}
      end={{ x: 1, y: 1 }}
    >
      <StatusBar hidden />

      {/* 1. Bismillah calligraphic artwork at the top */}
      <MotiView
        from={{ opacity: 0, translateY: -20 }}
        animate={{ opacity: 1, translateY: 0 }}
        transition={{ type: 'timing', duration: 900, delay: 150 }}
        style={styles.bismillahContainer}
      >
        <Image
          source={require('../assets/bismillah.png')}
          style={styles.bismillahImage}
          contentFit="contain"
          tintColor="#FFFFFF"
        />
      </MotiView>

      {/* 2. Showcase Logo Stage (Aura + Pulse Ripples + Orbital Ring + Metallic Emblem + Gleam) */}
      <View style={styles.logoStage}>
        {/* Expanding Ripple Wave 1 */}
        <Animated.View
          pointerEvents="none"
          style={[
            styles.pulseRing,
            {
              opacity: ring1Opacity,
              transform: [{ scale: ring1Scale }],
            },
          ]}
        />

        {/* Expanding Ripple Wave 2 */}
        <Animated.View
          pointerEvents="none"
          style={[
            styles.pulseRing,
            styles.pulseRingSecondary,
            {
              opacity: ring2Opacity,
              transform: [{ scale: ring2Scale }],
            },
          ]}
        />

        {/* Rotating Orbital Halo with Glowing Nodes */}
        <Animated.View
          pointerEvents="none"
          style={[
            styles.orbitalHalo,
            {
              transform: [{ rotate: spinInterpolate }],
            },
          ]}
        >
          <View style={styles.orbitalDotTop} />
          <View style={styles.orbitalDotBottom} />
        </Animated.View>

        {/* Breathing Soft Glow Corona */}
        <Animated.View
          pointerEvents="none"
          style={[
            styles.glowCorona,
            {
              opacity: glowOpacity,
              transform: [{ scale: glowPulse }],
            },
          ]}
        />

        {/* Main 3D Circular Emblem */}
        <Animated.View
          style={[
            styles.logoContainer,
            {
              opacity: logoOpacity,
              transform: [{ scale: logoScale }, { rotate: emblemTilt }],
            },
          ]}
        >
          <View style={styles.logoClip}>
            <Image
              source={require('../assets/pinum_logo.png')}
              style={styles.logo}
              contentFit="contain"
            />
            {/* Diagonal Light Gleam Sweep */}
            <Animated.View
              pointerEvents="none"
              style={[
                styles.shineStreak,
                {
                  transform: [{ translateX: shineAnim }, { rotate: '28deg' }],
                },
              ]}
            />
          </View>
        </Animated.View>
      </View>

      {/* 3. PINUM Hospital Title */}
      <MotiText
        from={{ opacity: 0, translateY: 16 }}
        animate={{ opacity: 1, translateY: 0 }}
        transition={{ type: 'timing', duration: 800, delay: 800 }}
        style={styles.title}
      >
        PINUM HOSPITAL
      </MotiText>

      {/* 4. Khushamdeed */}
      <MotiText
        from={{ opacity: 0, scale: 0.85 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ type: 'spring', damping: 14, delay: 1150 }}
        style={styles.khushamdeed}
      >
        خوش آمدید
      </MotiText>

      {/* 5. Subtitle */}
      <MotiText
        from={{ opacity: 0 }}
        animate={{ opacity: 0.92 }}
        transition={{ type: 'timing', duration: 800, delay: 1500 }}
        style={styles.subtitle}
      >
        Excellence in Nuclear Medicine &amp; Cancer Care
      </MotiText>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 20,
  },
  bismillahContainer: {
    height: 44,
    width: 260,
    marginBottom: 28,
    justifyContent: 'center',
    alignItems: 'center',
  },
  bismillahImage: {
    width: '100%',
    height: '100%',
  },
  logoStage: {
    width: 220,
    height: 220,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 24,
  },
  pulseRing: {
    position: 'absolute',
    width: 172,
    height: 172,
    borderRadius: 86,
    borderWidth: 2,
    borderColor: 'rgba(255, 255, 255, 0.72)',
  },
  pulseRingSecondary: {
    borderColor: 'rgba(135, 224, 255, 0.65)',
  },
  orbitalHalo: {
    position: 'absolute',
    width: 198,
    height: 198,
    borderRadius: 99,
    borderWidth: 1.5,
    borderColor: 'rgba(255, 255, 255, 0.35)',
    borderStyle: 'dashed',
    justifyContent: 'center',
    alignItems: 'center',
  },
  orbitalDotTop: {
    position: 'absolute',
    top: -5,
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: '#FFFFFF',
    shadowColor: '#8BE9FF',
    shadowOpacity: 1,
    shadowRadius: 8,
    elevation: 6,
  },
  orbitalDotBottom: {
    position: 'absolute',
    bottom: -4,
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: '#9CEBFF',
    shadowColor: '#FFFFFF',
    shadowOpacity: 0.9,
    shadowRadius: 6,
    elevation: 5,
  },
  glowCorona: {
    position: 'absolute',
    width: 184,
    height: 184,
    borderRadius: 92,
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    shadowColor: '#9CEBFF',
    shadowOpacity: 0.85,
    shadowRadius: 24,
    elevation: 12,
  },
  logoContainer: {
    width: 172,
    height: 172,
    borderRadius: 86,
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#0A1A3A',
    shadowOpacity: 0.42,
    shadowRadius: 18,
    shadowOffset: { width: 0, height: 8 },
    elevation: 14,
  },
  logoClip: {
    width: 172,
    height: 172,
    borderRadius: 86,
    overflow: 'hidden',
    justifyContent: 'center',
    alignItems: 'center',
  },
  logo: {
    width: '100%',
    height: '100%',
  },
  shineStreak: {
    position: 'absolute',
    top: -40,
    width: 48,
    height: 260,
    backgroundColor: 'rgba(255, 255, 255, 0.38)',
  },
  title: {
    fontSize: 28,
    fontWeight: 'bold',
    color: 'white',
    letterSpacing: 1.8,
    textShadowColor: 'rgba(0,0,0,0.2)',
    textShadowOffset: { width: 1, height: 1 },
    textShadowRadius: 4,
    textAlign: 'center',
  },
  khushamdeed: {
    fontSize: 32,
    fontWeight: 'bold',
    color: 'white',
    textAlign: 'center',
    marginTop: 14,
    lineHeight: 44,
    textShadowColor: 'rgba(0,0,0,0.22)',
    textShadowOffset: { width: 1, height: 1 },
    textShadowRadius: 4,
  },
  subtitle: {
    color: '#E3F2FD',
    marginTop: 14,
    fontSize: 14,
    letterSpacing: 1,
    opacity: 0.92,
    textAlign: 'center',
    paddingHorizontal: 10,
  },
});
