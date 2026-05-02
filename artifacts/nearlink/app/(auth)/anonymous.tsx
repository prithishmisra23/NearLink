import React, { useState } from 'react';
import {
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { router } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Feather } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import QRCode from 'react-native-qrcode-svg';

export default function AnonymousScreen() {
  const insets = useSafeAreaInsets();
  const topPad = Platform.OS === 'web' ? 67 : insets.top;
  const [username, setUsername] = useState('');
  const [checking, setChecking] = useState(false);
  const [status, setStatus] = useState<'idle' | 'available' | 'taken'>('idle');

  const MIN = 3;
  const MAX = 30;
  const isValid = username.length >= MIN && /^[a-zA-Z0-9_]+$/.test(username) && status === 'available';

  function handleUsername(text: string) {
    const cleaned = text.replace(/[^a-zA-Z0-9_]/g, '').slice(0, MAX);
    setUsername(cleaned);
    setStatus('idle');
    if (cleaned.length >= MIN) {
      setChecking(true);
      setTimeout(() => {
        const taken = ['admin', 'nearlink', 'system', 'test'].includes(cleaned.toLowerCase());
        setStatus(taken ? 'taken' : 'available');
        setChecking(false);
      }, 600);
    }
  }

  function handleContinue() {
    if (!isValid) return;
    if (Platform.OS !== 'web') Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    router.push({ pathname: '/(auth)/profile-setup', params: { username, anonymous: '1' } });
  }

  const qrData = username.length >= MIN ? JSON.stringify({ username, version: 1 }) : '{}';

  return (
    <KeyboardAvoidingView style={styles.container} behavior={Platform.OS === 'ios' ? 'padding' : 'height'}>
      <ScrollView contentContainerStyle={[styles.content, { paddingTop: topPad + 16 }]} keyboardShouldPersistTaps="handled">
        <TouchableOpacity style={styles.back} onPress={() => router.back()}>
          <Feather name="arrow-left" size={24} color="#FFFFFF" />
        </TouchableOpacity>

        <View style={styles.header}>
          <Text style={styles.title}>Choose a username</Text>
          <Text style={styles.subtitle}>This is how others will find you. No phone required.</Text>
        </View>

        <View style={styles.inputWrapper}>
          <View style={[styles.inputRow, username.length >= MIN && status !== 'idle' && (status === 'available' ? styles.inputAvailable : styles.inputTaken)]}>
            <Text style={styles.at}>@</Text>
            <TextInput
              style={styles.input}
              value={username}
              onChangeText={handleUsername}
              placeholder="username"
              placeholderTextColor="#4A5568"
              autoCapitalize="none"
              autoCorrect={false}
              maxLength={MAX}
              autoFocus
            />
            {checking && <ActivityIndicator size="small" color="#8A94A6" />}
            {!checking && status === 'available' && <Feather name="check-circle" size={18} color="#00E5A0" />}
            {!checking && status === 'taken' && <Feather name="x-circle" size={18} color="#FF4757" />}
          </View>
          {status === 'taken' && <Text style={styles.errorText}>Username taken. Try another.</Text>}
          {status === 'available' && <Text style={styles.successText}>Available!</Text>}
        </View>

        {username.length >= MIN && (
          <View style={styles.qrPreview}>
            <Text style={styles.qrLabel}>Your identity card preview</Text>
            <View style={styles.qrCard}>
              <QRCode value={qrData} size={120} color="#4F8EF7" backgroundColor="#141829" />
              <Text style={styles.qrUsername}>@{username}</Text>
            </View>
          </View>
        )}

        <View style={styles.bottom}>
          <TouchableOpacity
            style={[styles.continueBtn, !isValid && styles.continueBtnDisabled]}
            onPress={handleContinue}
            disabled={!isValid}
            activeOpacity={0.85}
          >
            <Text style={styles.continueBtnText}>Continue</Text>
          </TouchableOpacity>
          <TouchableOpacity onPress={() => router.push('/(auth)/phone')}>
            <Text style={styles.upgradeLink}>Upgrade to verified later →</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#0A0E1A' },
  content: { paddingHorizontal: 24, paddingBottom: 40, gap: 24 },
  back: { alignSelf: 'flex-start', padding: 4 },
  header: { gap: 8 },
  title: { fontSize: 28, fontFamily: 'Inter_700Bold', color: '#FFFFFF' },
  subtitle: { fontSize: 15, fontFamily: 'Inter_400Regular', color: '#8A94A6', lineHeight: 22 },
  inputWrapper: { gap: 6 },
  inputRow: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#141829',
    borderRadius: 12,
    borderWidth: 1.5,
    borderColor: '#252D3D',
    paddingHorizontal: 16,
    gap: 8,
  },
  inputAvailable: { borderColor: '#00E5A0' },
  inputTaken: { borderColor: '#FF4757' },
  at: { fontSize: 18, fontFamily: 'Inter_600SemiBold', color: '#4F8EF7' },
  input: {
    flex: 1,
    fontSize: 18,
    fontFamily: 'Inter_500Medium',
    color: '#FFFFFF',
    paddingVertical: 16,
  },
  errorText: { fontSize: 13, color: '#FF4757', fontFamily: 'Inter_400Regular' },
  successText: { fontSize: 13, color: '#00E5A0', fontFamily: 'Inter_400Regular' },
  qrPreview: { alignItems: 'center', gap: 12 },
  qrLabel: { fontSize: 13, fontFamily: 'Inter_400Regular', color: '#8A94A6' },
  qrCard: {
    backgroundColor: '#141829',
    borderRadius: 16,
    padding: 24,
    alignItems: 'center',
    gap: 12,
    borderWidth: 1,
    borderColor: '#4F8EF7',
  },
  qrUsername: { fontSize: 16, fontFamily: 'Inter_600SemiBold', color: '#FFFFFF' },
  bottom: { gap: 16, alignItems: 'center' },
  continueBtn: {
    width: '100%',
    backgroundColor: '#4F8EF7',
    borderRadius: 14,
    paddingVertical: 16,
    alignItems: 'center',
    shadowColor: '#4F8EF7',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.35,
    shadowRadius: 12,
  },
  continueBtnDisabled: { opacity: 0.4, shadowOpacity: 0 },
  continueBtnText: { fontSize: 16, fontFamily: 'Inter_700Bold', color: '#FFFFFF' },
  upgradeLink: { fontSize: 14, fontFamily: 'Inter_500Medium', color: '#4F8EF7' },
});
