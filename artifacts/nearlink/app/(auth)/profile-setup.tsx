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
import { router, useLocalSearchParams } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Feather } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import { useAuth } from '@/context/AppContext';

const ALL_TAGS = [
  'Technology', 'Design', 'Startup', 'Art', 'Music', 'Sports',
  'Travel', 'Food', 'Gaming', 'Education', 'Finance', 'Healthcare',
];

const AVATAR_COLORS = [
  '#4F8EF7', '#00E5A0', '#A78BFA', '#F59E0B',
  '#FF4757', '#FF6B9D', '#54C8E8', '#FFD700',
];

export default function ProfileSetupScreen() {
  const { username: paramUsername, anonymous } = useLocalSearchParams<{ username?: string; anonymous?: string }>();
  const insets = useSafeAreaInsets();
  const topPad = Platform.OS === 'web' ? 67 : insets.top;
  const { login } = useAuth();

  const [displayName, setDisplayName] = useState('');
  const [bio, setBio] = useState('');
  const [selectedTags, setSelectedTags] = useState<string[]>([]);
  const [avatarColor, setAvatarColor] = useState(AVATAR_COLORS[0]);
  const [discoverable, setDiscoverable] = useState(true);
  const [saving, setSaving] = useState(false);

  const initials = displayName.trim().split(' ').filter(Boolean).map((n) => n[0]).join('').substring(0, 2).toUpperCase() || '?';
  const isVerified = anonymous !== '1';

  function toggleTag(tag: string) {
    setSelectedTags((prev) =>
      prev.includes(tag)
        ? prev.filter((t) => t !== tag)
        : prev.length < 5 ? [...prev, tag] : prev
    );
  }

  async function handleFinish() {
    if (!displayName.trim()) return;
    if (Platform.OS !== 'web') Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    setSaving(true);
    try {
      await login(
        {
          username: paramUsername ?? displayName.toLowerCase().replace(/\s+/g, '_'),
          displayName: displayName.trim(),
          bio: bio.trim(),
          avatarColor,
          tags: selectedTags,
          isDiscoverable: discoverable,
        },
        isVerified,
      );
      router.replace('/(tabs)');
    } finally {
      setSaving(false);
    }
  }

  return (
    <KeyboardAvoidingView style={styles.container} behavior={Platform.OS === 'ios' ? 'padding' : 'height'}>
      <ScrollView contentContainerStyle={[styles.content, { paddingTop: topPad + 16 }]} keyboardShouldPersistTaps="handled">
        <View style={styles.header}>
          <Text style={styles.title}>Set up your profile</Text>
          <Text style={styles.subtitle}>You can change this any time.</Text>
        </View>

        <View style={styles.avatarSection}>
          <View style={[styles.avatar, { backgroundColor: avatarColor + '33', borderColor: avatarColor }]}>
            <Text style={[styles.avatarInitials, { color: avatarColor }]}>{initials}</Text>
          </View>
          <View style={styles.colorPicker}>
            {AVATAR_COLORS.map((c) => (
              <TouchableOpacity
                key={c}
                onPress={() => setAvatarColor(c)}
                style={[styles.colorDot, { backgroundColor: c }, avatarColor === c && styles.colorDotSelected]}
              />
            ))}
          </View>
        </View>

        <View style={styles.field}>
          <Text style={styles.label}>Display Name *</Text>
          <TextInput
            style={styles.input}
            value={displayName}
            onChangeText={setDisplayName}
            placeholder="Your name"
            placeholderTextColor="#4A5568"
            maxLength={40}
          />
        </View>

        <View style={styles.field}>
          <View style={styles.labelRow}>
            <Text style={styles.label}>Bio</Text>
            <Text style={styles.charCount}>{bio.length}/160</Text>
          </View>
          <TextInput
            style={[styles.input, styles.bioInput]}
            value={bio}
            onChangeText={(t) => setBio(t.slice(0, 160))}
            placeholder="Tell people what you're about..."
            placeholderTextColor="#4A5568"
            multiline
            numberOfLines={3}
          />
        </View>

        <View style={styles.field}>
          <Text style={styles.label}>Interests (up to 5)</Text>
          <View style={styles.tags}>
            {ALL_TAGS.map((tag) => {
              const selected = selectedTags.includes(tag);
              return (
                <TouchableOpacity
                  key={tag}
                  onPress={() => toggleTag(tag)}
                  style={[styles.tag, selected && styles.tagSelected]}
                >
                  <Text style={[styles.tagText, selected && styles.tagTextSelected]}>{tag}</Text>
                </TouchableOpacity>
              );
            })}
          </View>
        </View>

        <TouchableOpacity style={styles.discoverRow} onPress={() => setDiscoverable((v) => !v)}>
          <View style={styles.discoverInfo}>
            <Text style={styles.discoverTitle}>Discoverable to nearby people</Text>
            <Text style={styles.discoverDesc}>Others can see you on their radar</Text>
          </View>
          <View style={[styles.toggle, discoverable && styles.toggleOn]}>
            <View style={[styles.toggleKnob, discoverable && styles.toggleKnobOn]} />
          </View>
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.finishBtn, (!displayName.trim() || saving) && styles.finishBtnDisabled]}
          onPress={handleFinish}
          disabled={!displayName.trim() || saving}
          activeOpacity={0.85}
        >
          {saving ? (
            <ActivityIndicator color="#FFFFFF" />
          ) : (
            <Text style={styles.finishBtnText}>Let's go!</Text>
          )}
        </TouchableOpacity>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#0A0E1A' },
  content: { paddingHorizontal: 24, paddingBottom: 40, gap: 24 },
  header: { gap: 6 },
  title: { fontSize: 28, fontFamily: 'Inter_700Bold', color: '#FFFFFF' },
  subtitle: { fontSize: 14, fontFamily: 'Inter_400Regular', color: '#8A94A6' },
  avatarSection: { alignItems: 'center', gap: 16 },
  avatar: {
    width: 88,
    height: 88,
    borderRadius: 44,
    borderWidth: 3,
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarInitials: { fontSize: 32, fontFamily: 'Inter_700Bold' },
  colorPicker: { flexDirection: 'row', gap: 10, flexWrap: 'wrap', justifyContent: 'center' },
  colorDot: { width: 28, height: 28, borderRadius: 14 },
  colorDotSelected: { borderWidth: 3, borderColor: '#FFFFFF' },
  field: { gap: 8 },
  labelRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  label: { fontSize: 14, fontFamily: 'Inter_600SemiBold', color: '#8A94A6', textTransform: 'uppercase', letterSpacing: 0.5 },
  charCount: { fontSize: 12, fontFamily: 'Inter_400Regular', color: '#4A5568' },
  input: {
    backgroundColor: '#141829',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#252D3D',
    paddingHorizontal: 16,
    paddingVertical: 14,
    fontSize: 16,
    fontFamily: 'Inter_400Regular',
    color: '#FFFFFF',
  },
  bioInput: { height: 90, textAlignVertical: 'top' },
  tags: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  tag: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 20,
    backgroundColor: '#141829',
    borderWidth: 1,
    borderColor: '#252D3D',
  },
  tagSelected: { backgroundColor: '#4F8EF7', borderColor: '#4F8EF7' },
  tagText: { fontSize: 14, fontFamily: 'Inter_500Medium', color: '#8A94A6' },
  tagTextSelected: { color: '#FFFFFF' },
  discoverRow: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#141829',
    borderRadius: 12,
    padding: 16,
    gap: 12,
    borderWidth: 1,
    borderColor: '#252D3D',
  },
  discoverInfo: { flex: 1 },
  discoverTitle: { fontSize: 15, fontFamily: 'Inter_600SemiBold', color: '#FFFFFF' },
  discoverDesc: { fontSize: 13, fontFamily: 'Inter_400Regular', color: '#8A94A6', marginTop: 2 },
  toggle: {
    width: 48,
    height: 28,
    borderRadius: 14,
    backgroundColor: '#252D3D',
    padding: 3,
  },
  toggleOn: { backgroundColor: '#00E5A0' },
  toggleKnob: {
    width: 22,
    height: 22,
    borderRadius: 11,
    backgroundColor: '#8A94A6',
  },
  toggleKnobOn: { backgroundColor: '#FFFFFF', alignSelf: 'flex-end' },
  finishBtn: {
    backgroundColor: '#4F8EF7',
    borderRadius: 14,
    paddingVertical: 16,
    alignItems: 'center',
    shadowColor: '#4F8EF7',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.35,
    shadowRadius: 12,
  },
  finishBtnDisabled: { opacity: 0.4, shadowOpacity: 0 },
  finishBtnText: { fontSize: 16, fontFamily: 'Inter_700Bold', color: '#FFFFFF' },
});
