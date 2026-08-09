import React from 'react';
import {
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { router } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Feather } from '@expo/vector-icons';
import { useSettings } from '@/context/AppContext';
import type { PermissionLevel } from '@/types';

const PERMISSION_OPTIONS: Array<{ level: PermissionLevel; title: string; desc: string; icon: string }> = [
  { level: 'open', title: 'Open', desc: 'Anyone can message you directly', icon: 'unlock' },
  { level: 'request', title: 'Request-based', desc: 'New people must send a request first', icon: 'mail' },
  { level: 'private', title: 'Private', desc: 'Only your approved contacts can message you', icon: 'lock' },
];

const DISTANCE_OPTIONS: Array<{ key: 'exact' | 'approximate' | 'hidden'; label: string }> = [
  { key: 'exact', label: 'Exact' },
  { key: 'approximate', label: 'Approximate' },
  { key: 'hidden', label: 'Hidden' },
];

export default function PrivacyScreen() {
  const insets = useSafeAreaInsets();
  const topPad = Platform.OS === 'web' ? 67 : insets.top;
  const { settings, updateSettings } = useSettings();

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={[styles.content, { paddingTop: topPad + 8 }]}
      showsVerticalScrollIndicator={false}
    >
      <View style={styles.topBar}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backBtn}>
          <Feather name="arrow-left" size={22} color="#FFFFFF" />
        </TouchableOpacity>
        <Text style={styles.title}>Privacy</Text>
        <View style={{ width: 34 }} />
      </View>

      <View style={styles.section}>
        <TouchableOpacity
          style={styles.bigToggle}
          onPress={() => updateSettings({ isDiscoverable: !settings.isDiscoverable })}
          activeOpacity={0.8}
        >
          <View style={styles.bigToggleInfo}>
            <Text style={styles.bigToggleTitle}>Discoverable</Text>
            <Text style={styles.bigToggleDesc}>
              {settings.isDiscoverable
                ? 'Others can see you on their radar and peer list'
                : 'OFF — No one can see you in People Nearby'}
            </Text>
          </View>
          <View style={[styles.toggle, settings.isDiscoverable && styles.toggleOn]}>
            <View style={[styles.knob, settings.isDiscoverable && styles.knobOn]} />
          </View>
        </TouchableOpacity>
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Messaging Permission</Text>
        {PERMISSION_OPTIONS.map((opt) => {
          const active = settings.permissionLevel === opt.level;
          const isRecommended = opt.level === 'request';
          return (
            <TouchableOpacity
              key={opt.level}
              style={[styles.permOption, active && styles.permOptionActive]}
              onPress={() => updateSettings({ permissionLevel: opt.level })}
              activeOpacity={0.75}
            >
              <View style={[styles.permIcon, active && styles.permIconActive]}>
                <Feather name={opt.icon as any} size={18} color={active ? '#4F8EF7' : '#8A94A6'} />
              </View>
              <View style={styles.permInfo}>
                <View style={styles.permTitleRow}>
                  <Text style={[styles.permTitle, active && styles.permTitleActive]}>{opt.title}</Text>
                  {isRecommended && <View style={styles.recommendedBadge}><Text style={styles.recommendedText}>Recommended</Text></View>}
                </View>
                <Text style={styles.permDesc}>{opt.desc}</Text>
              </View>
              {active && <Feather name="check-circle" size={18} color="#4F8EF7" />}
            </TouchableOpacity>
          );
        })}
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Distance Accuracy</Text>
        <View style={styles.segmented}>
          {DISTANCE_OPTIONS.map((opt) => (
            <TouchableOpacity
              key={opt.key}
              style={[styles.segment, settings.showDistanceAccuracy === opt.key && styles.segmentActive]}
              onPress={() => updateSettings({ showDistanceAccuracy: opt.key })}
            >
              <Text style={[styles.segmentText, settings.showDistanceAccuracy === opt.key && styles.segmentTextActive]}>
                {opt.label}
              </Text>
            </TouchableOpacity>
          ))}
        </View>
      </View>

      <View style={styles.section}>
        <TouchableOpacity
          style={styles.stealthRow}
          onPress={() => updateSettings({ stealthMode: !settings.stealthMode })}
          activeOpacity={0.8}
        >
          <View style={styles.stealthInfo}>
            <Text style={styles.stealthTitle}>Stealth Mode</Text>
            <Text style={styles.stealthDesc}>See others without being seen yourself</Text>
            {settings.stealthMode && (
              <Text style={styles.stealthWarning}>You cannot receive offline messages in stealth mode</Text>
            )}
          </View>
          <View style={[styles.toggle, settings.stealthMode && styles.toggleOn]}>
            <View style={[styles.knob, settings.stealthMode && styles.knobOn]} />
          </View>
        </TouchableOpacity>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#0A0E1A' },
  content: { paddingHorizontal: 16, paddingBottom: 40, gap: 20 },
  topBar: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingVertical: 8 },
  backBtn: { padding: 6 },
  title: { fontSize: 20, fontFamily: 'Inter_700Bold', color: '#FFFFFF' },
  section: { gap: 10 },
  sectionTitle: { fontSize: 13, fontFamily: 'Inter_600SemiBold', color: '#8A94A6', textTransform: 'uppercase', letterSpacing: 0.6, paddingHorizontal: 4 },
  bigToggle: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#141829',
    borderRadius: 14,
    padding: 18,
    gap: 14,
    borderWidth: 1,
    borderColor: '#252D3D',
  },
  bigToggleInfo: { flex: 1, gap: 4 },
  bigToggleTitle: { fontSize: 17, fontFamily: 'Inter_600SemiBold', color: '#FFFFFF' },
  bigToggleDesc: { fontSize: 13, fontFamily: 'Inter_400Regular', color: '#8A94A6', lineHeight: 18 },
  toggle: { width: 50, height: 28, borderRadius: 14, backgroundColor: '#252D3D', padding: 3 },
  toggleOn: { backgroundColor: '#00E5A0' },
  knob: { width: 22, height: 22, borderRadius: 11, backgroundColor: '#8A94A6' },
  knobOn: { backgroundColor: '#FFFFFF', alignSelf: 'flex-end' },
  permOption: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#141829',
    borderRadius: 12,
    padding: 14,
    gap: 12,
    borderWidth: 1.5,
    borderColor: '#252D3D',
  },
  permOptionActive: { borderColor: '#4F8EF7', backgroundColor: '#4F8EF708' },
  permIcon: { width: 38, height: 38, borderRadius: 10, backgroundColor: '#1C2235', alignItems: 'center', justifyContent: 'center' },
  permIconActive: { backgroundColor: '#4F8EF715' },
  permInfo: { flex: 1, gap: 2 },
  permTitleRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  permTitle: { fontSize: 15, fontFamily: 'Inter_600SemiBold', color: '#8A94A6' },
  permTitleActive: { color: '#FFFFFF' },
  recommendedBadge: { backgroundColor: '#4F8EF722', borderRadius: 6, paddingHorizontal: 7, paddingVertical: 2 },
  recommendedText: { fontSize: 10, fontFamily: 'Inter_600SemiBold', color: '#4F8EF7' },
  permDesc: { fontSize: 13, fontFamily: 'Inter_400Regular', color: '#4A5568' },
  segmented: { flexDirection: 'row', backgroundColor: '#141829', borderRadius: 12, padding: 4, borderWidth: 1, borderColor: '#252D3D' },
  segment: { flex: 1, paddingVertical: 10, alignItems: 'center', borderRadius: 9 },
  segmentActive: { backgroundColor: '#4F8EF7' },
  segmentText: { fontSize: 14, fontFamily: 'Inter_500Medium', color: '#8A94A6' },
  segmentTextActive: { color: '#FFFFFF' },
  stealthRow: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#141829', borderRadius: 14, padding: 16, gap: 14, borderWidth: 1, borderColor: '#252D3D' },
  stealthInfo: { flex: 1, gap: 3 },
  stealthTitle: { fontSize: 16, fontFamily: 'Inter_600SemiBold', color: '#FFFFFF' },
  stealthDesc: { fontSize: 13, fontFamily: 'Inter_400Regular', color: '#8A94A6' },
  stealthWarning: { fontSize: 12, fontFamily: 'Inter_400Regular', color: '#FFA502', marginTop: 4 },
});
