import React, { useEffect } from 'react';
import {
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
  Platform,
} from 'react-native';
import { router } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Animated, {
  FadeIn,
  FadeInDown,
  FadeInUp,
} from 'react-native-reanimated';
import * as Haptics from 'expo-haptics';
import MeshBackground from '@/components/MeshBackground';

const FEATURES = [
  { icon: '📡', title: 'Works Offline', desc: 'Bluetooth mesh keeps you connected without internet' },
  { icon: '👤', title: 'Real People Nearby', desc: 'Discover actual profiles within meters of you' },
  { icon: '🔒', title: 'Private by Design', desc: 'End-to-end encrypted, always — zero plaintext stored' },
];

export default function WelcomeScreen() {
  const insets = useSafeAreaInsets();
  const topPad = Platform.OS === 'web' ? 67 : insets.top;
  const bottomPad = Platform.OS === 'web' ? 34 : insets.bottom;

  return (
    <View style={styles.container}>
      <MeshBackground dotCount={20} connectionDistance={90} />

      <View style={[styles.content, { paddingTop: topPad + 20, paddingBottom: bottomPad + 20 }]}>
        <Animated.View entering={FadeInDown.delay(100).duration(700)} style={styles.logoContainer}>
          <View style={styles.logoIcon}>
            <Text style={styles.logoN}>N</Text>
          </View>
          <Text style={styles.logoText}>NearLink</Text>
          <Animated.Text entering={FadeIn.delay(800).duration(600)} style={styles.tagline}>
            Connect with people around you.{'\n'}Even without internet.
          </Animated.Text>
        </Animated.View>

        <View style={styles.features}>
          {FEATURES.map((f, i) => (
            <Animated.View
              key={f.title}
              entering={FadeInUp.delay(600 + i * 180).duration(500)}
              style={styles.featureCard}
            >
              <Text style={styles.featureIcon}>{f.icon}</Text>
              <View style={styles.featureText}>
                <Text style={styles.featureTitle}>{f.title}</Text>
                <Text style={styles.featureDesc}>{f.desc}</Text>
              </View>
            </Animated.View>
          ))}
        </View>

        <Animated.View entering={FadeInUp.delay(1300).duration(500)} style={styles.actions}>
          <TouchableOpacity
            style={styles.primaryBtn}
            onPress={() => {
              if (Platform.OS !== 'web') Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
              router.push('/(auth)/phone');
            }}
            activeOpacity={0.85}
          >
            <Text style={styles.primaryBtnText}>Verify with Phone</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.secondaryBtn}
            onPress={() => {
              if (Platform.OS !== 'web') Haptics.selectionAsync();
              router.push('/(auth)/anonymous');
            }}
            activeOpacity={0.75}
          >
            <Text style={styles.secondaryBtnText}>Continue Anonymously</Text>
          </TouchableOpacity>

          <Text style={styles.privacy}>Your location is never stored on our servers.</Text>
        </Animated.View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#0A0E1A',
  },
  content: {
    flex: 1,
    paddingHorizontal: 24,
    justifyContent: 'space-between',
  },
  logoContainer: {
    alignItems: 'center',
    gap: 12,
  },
  logoIcon: {
    width: 64,
    height: 64,
    borderRadius: 20,
    backgroundColor: '#4F8EF7',
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#4F8EF7',
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.6,
    shadowRadius: 20,
    elevation: 8,
  },
  logoN: {
    fontSize: 36,
    fontFamily: 'Inter_700Bold',
    color: '#FFFFFF',
  },
  logoText: {
    fontSize: 34,
    fontFamily: 'Inter_700Bold',
    color: '#FFFFFF',
    letterSpacing: -0.5,
  },
  tagline: {
    fontSize: 16,
    fontFamily: 'Inter_400Regular',
    color: '#8A94A6',
    textAlign: 'center',
    lineHeight: 24,
    marginTop: 4,
  },
  features: {
    gap: 12,
  },
  featureCard: {
    flexDirection: 'row',
    backgroundColor: 'rgba(20, 24, 41, 0.85)',
    borderRadius: 14,
    padding: 16,
    gap: 14,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#252D3D',
  },
  featureIcon: {
    fontSize: 24,
  },
  featureText: {
    flex: 1,
    gap: 2,
  },
  featureTitle: {
    fontSize: 15,
    fontFamily: 'Inter_600SemiBold',
    color: '#FFFFFF',
  },
  featureDesc: {
    fontSize: 13,
    fontFamily: 'Inter_400Regular',
    color: '#8A94A6',
    lineHeight: 18,
  },
  actions: {
    gap: 12,
    alignItems: 'center',
  },
  primaryBtn: {
    width: '100%',
    backgroundColor: '#4F8EF7',
    borderRadius: 14,
    paddingVertical: 16,
    alignItems: 'center',
    shadowColor: '#4F8EF7',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.35,
    shadowRadius: 12,
    elevation: 6,
  },
  primaryBtnText: {
    fontSize: 16,
    fontFamily: 'Inter_700Bold',
    color: '#FFFFFF',
  },
  secondaryBtn: {
    width: '100%',
    borderRadius: 14,
    paddingVertical: 16,
    alignItems: 'center',
    borderWidth: 1.5,
    borderColor: '#2E3A52',
  },
  secondaryBtnText: {
    fontSize: 16,
    fontFamily: 'Inter_600SemiBold',
    color: '#8A94A6',
  },
  privacy: {
    fontSize: 12,
    fontFamily: 'Inter_400Regular',
    color: '#4A5568',
    textAlign: 'center',
    marginTop: 4,
  },
});
