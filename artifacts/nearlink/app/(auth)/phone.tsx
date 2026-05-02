import React, { useState } from 'react';
import {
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

const COUNTRY_CODE = '+91';

export default function PhoneScreen() {
  const insets = useSafeAreaInsets();
  const [phone, setPhone] = useState('');
  const [focused, setFocused] = useState(false);

  const isValid = phone.replace(/\D/g, '').length === 10;

  function handlePhone(text: string) {
    const digits = text.replace(/\D/g, '').slice(0, 10);
    setPhone(digits);
  }

  function handleSend() {
    if (!isValid) return;
    if (Platform.OS !== 'web') Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    router.push({ pathname: '/(auth)/otp', params: { phone: COUNTRY_CODE + phone } });
  }

  const topPad = Platform.OS === 'web' ? 67 : insets.top;

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
    >
      <ScrollView
        contentContainerStyle={[styles.content, { paddingTop: topPad + 16 }]}
        keyboardShouldPersistTaps="handled"
      >
        <TouchableOpacity style={styles.back} onPress={() => router.back()}>
          <Feather name="arrow-left" size={24} color="#FFFFFF" />
        </TouchableOpacity>

        <View style={styles.header}>
          <Text style={styles.title}>Your phone number</Text>
          <Text style={styles.subtitle}>
            We'll send a one-time code. Your number stays private.
          </Text>
        </View>

        <View style={styles.inputGroup}>
          <View style={styles.countryCode}>
            <Text style={styles.flag}>🇮🇳</Text>
            <Text style={styles.code}>{COUNTRY_CODE}</Text>
          </View>
          <View style={[styles.phoneInput, focused && styles.phoneInputFocused]}>
            <TextInput
              style={styles.input}
              value={phone}
              onChangeText={handlePhone}
              onFocus={() => setFocused(true)}
              onBlur={() => setFocused(false)}
              placeholder="10-digit number"
              placeholderTextColor="#4A5568"
              keyboardType="number-pad"
              maxLength={10}
              autoFocus
            />
          </View>
        </View>

        <View style={styles.infoCard}>
          <Feather name="info" size={14} color="#8A94A6" />
          <Text style={styles.infoText}>
            Only used for verification. Hidden from other users. Never sold.
          </Text>
        </View>

        <TouchableOpacity
          style={[styles.sendBtn, !isValid && styles.sendBtnDisabled]}
          onPress={handleSend}
          disabled={!isValid}
          activeOpacity={0.85}
        >
          <Text style={styles.sendBtnText}>Send OTP</Text>
          <Feather name="arrow-right" size={18} color="#FFFFFF" />
        </TouchableOpacity>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#0A0E1A' },
  content: { paddingHorizontal: 24, paddingBottom: 40, gap: 24 },
  back: { alignSelf: 'flex-start', padding: 4, marginBottom: 8 },
  header: { gap: 8 },
  title: { fontSize: 28, fontFamily: 'Inter_700Bold', color: '#FFFFFF' },
  subtitle: { fontSize: 15, fontFamily: 'Inter_400Regular', color: '#8A94A6', lineHeight: 22 },
  inputGroup: { flexDirection: 'row', gap: 10, alignItems: 'stretch' },
  countryCode: {
    backgroundColor: '#141829',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#252D3D',
    paddingHorizontal: 14,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  flag: { fontSize: 20 },
  code: { fontSize: 16, fontFamily: 'Inter_600SemiBold', color: '#FFFFFF' },
  phoneInput: {
    flex: 1,
    backgroundColor: '#141829',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#252D3D',
  },
  phoneInputFocused: { borderColor: '#4F8EF7' },
  input: {
    paddingHorizontal: 16,
    paddingVertical: 16,
    fontSize: 18,
    fontFamily: 'Inter_500Medium',
    color: '#FFFFFF',
    letterSpacing: 2,
  },
  infoCard: {
    flexDirection: 'row',
    gap: 10,
    backgroundColor: '#141829',
    borderRadius: 10,
    padding: 14,
    borderWidth: 1,
    borderColor: '#252D3D',
    alignItems: 'center',
  },
  infoText: { flex: 1, fontSize: 13, fontFamily: 'Inter_400Regular', color: '#8A94A6', lineHeight: 18 },
  sendBtn: {
    backgroundColor: '#4F8EF7',
    borderRadius: 14,
    paddingVertical: 16,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    shadowColor: '#4F8EF7',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.35,
    shadowRadius: 12,
    elevation: 6,
  },
  sendBtnDisabled: { opacity: 0.45, shadowOpacity: 0 },
  sendBtnText: { fontSize: 16, fontFamily: 'Inter_700Bold', color: '#FFFFFF' },
});
