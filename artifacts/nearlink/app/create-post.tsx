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
import { useFeed } from '@/context/AppContext';
import type { PostType } from '@/types';

const POST_TYPES: Array<{ type: PostType; label: string; color: string; desc: string }> = [
  { type: 'opportunity', label: 'Opportunity', color: '#4F8EF7', desc: 'Jobs, collabs, projects' },
  { type: 'event', label: 'Event', color: '#F59E0B', desc: 'Meetups, shows, sessions' },
  { type: 'question', label: 'Question', color: '#FFD700', desc: 'Ask the crowd nearby' },
  { type: 'post', label: 'Post', color: '#8A94A6', desc: 'Share anything' },
];

const TAGS = ['Technology', 'Design', 'Startup', 'Art', 'Music', 'Sports', 'Travel', 'Food', 'Gaming', 'Education', 'Finance', 'Healthcare'];

export default function CreatePostScreen() {
  const insets = useSafeAreaInsets();
  const topPad = Platform.OS === 'web' ? 67 : insets.top;
  const { createPost } = useFeed();
  const [postType, setPostType] = useState<PostType>('post');
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [selectedTags, setSelectedTags] = useState<string[]>([]);
  const [saving, setSaving] = useState(false);

  const needsTitle = postType !== 'post';
  const canSubmit = content.trim().length > 0 && (!needsTitle || title.trim().length > 0);

  function toggleTag(tag: string) {
    setSelectedTags((prev) =>
      prev.includes(tag) ? prev.filter((t) => t !== tag) : prev.length < 3 ? [...prev, tag] : prev
    );
  }

  async function handlePost() {
    if (!canSubmit) return;
    if (Platform.OS !== 'web') Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    setSaving(true);
    try {
      await createPost({
        type: postType,
        title: title.trim() || undefined,
        content: content.trim(),
        tags: selectedTags,
      });
      router.back();
    } finally {
      setSaving(false);
    }
  }

  const selectedType = POST_TYPES.find((t) => t.type === postType)!;

  return (
    <KeyboardAvoidingView style={styles.container} behavior={Platform.OS === 'ios' ? 'padding' : 'height'}>
      <View style={[styles.header, { paddingTop: topPad + 8 }]}>
        <TouchableOpacity onPress={() => router.back()} style={styles.cancelBtn}>
          <Text style={styles.cancelText}>Cancel</Text>
        </TouchableOpacity>
        <Text style={styles.headerTitle}>New Post</Text>
        <TouchableOpacity
          style={[styles.postBtn, (!canSubmit || saving) && styles.postBtnDisabled]}
          onPress={handlePost}
          disabled={!canSubmit || saving}
        >
          {saving ? (
            <ActivityIndicator size="small" color="#FFFFFF" />
          ) : (
            <Text style={styles.postBtnText}>Post</Text>
          )}
        </TouchableOpacity>
      </View>

      <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
        <View style={styles.typeRow}>
          {POST_TYPES.map((t) => (
            <TouchableOpacity
              key={t.type}
              style={[styles.typeBtn, postType === t.type && { backgroundColor: t.color + '22', borderColor: t.color }]}
              onPress={() => setPostType(t.type)}
            >
              <Text style={[styles.typeLabel, postType === t.type && { color: t.color }]}>{t.label}</Text>
            </TouchableOpacity>
          ))}
        </View>

        {needsTitle && (
          <TextInput
            style={styles.titleInput}
            value={title}
            onChangeText={setTitle}
            placeholder={`${selectedType.label} title...`}
            placeholderTextColor="#4A5568"
            maxLength={80}
            fontFamily="Inter_600SemiBold"
          />
        )}

        <TextInput
          style={styles.contentInput}
          value={content}
          onChangeText={setContent}
          placeholder="What do you want to share with people nearby?"
          placeholderTextColor="#4A5568"
          multiline
          maxLength={2000}
          autoFocus={!needsTitle}
          textAlignVertical="top"
        />

        <View style={styles.tagsSection}>
          <Text style={styles.tagsLabel}>Tags (up to 3)</Text>
          <View style={styles.tagsList}>
            {TAGS.map((tag) => {
              const sel = selectedTags.includes(tag);
              return (
                <TouchableOpacity
                  key={tag}
                  onPress={() => toggleTag(tag)}
                  style={[styles.tag, sel && styles.tagSelected]}
                >
                  <Text style={[styles.tagText, sel && styles.tagTextSelected]}>{tag}</Text>
                </TouchableOpacity>
              );
            })}
          </View>
        </View>

        <View style={styles.infoRow}>
          <Feather name="map-pin" size={14} color="#8A94A6" />
          <Text style={styles.infoText}>Visible to people within 1km</Text>
          <Feather name="radio" size={14} color="#4F8EF7" />
          <Text style={styles.infoTextBt}>via Bluetooth mesh</Text>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#0A0E1A' },
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 16, paddingBottom: 12, borderBottomWidth: 1, borderBottomColor: '#252D3D' },
  cancelBtn: { padding: 4 },
  cancelText: { fontSize: 16, fontFamily: 'Inter_400Regular', color: '#8A94A6' },
  headerTitle: { fontSize: 17, fontFamily: 'Inter_600SemiBold', color: '#FFFFFF' },
  postBtn: { backgroundColor: '#4F8EF7', borderRadius: 20, paddingHorizontal: 18, paddingVertical: 8 },
  postBtnDisabled: { opacity: 0.4 },
  postBtnText: { fontSize: 14, fontFamily: 'Inter_700Bold', color: '#FFFFFF' },
  content: { padding: 16, gap: 20, paddingBottom: 40 },
  typeRow: { flexDirection: 'row', gap: 8, flexWrap: 'wrap' },
  typeBtn: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 20,
    backgroundColor: '#141829',
    borderWidth: 1.5,
    borderColor: '#252D3D',
  },
  typeLabel: { fontSize: 13, fontFamily: 'Inter_500Medium', color: '#8A94A6' },
  titleInput: {
    fontSize: 20,
    fontFamily: 'Inter_600SemiBold',
    color: '#FFFFFF',
    paddingVertical: 4,
    borderBottomWidth: 1,
    borderBottomColor: '#252D3D',
  },
  contentInput: {
    fontSize: 16,
    fontFamily: 'Inter_400Regular',
    color: '#FFFFFF',
    minHeight: 150,
    lineHeight: 24,
  },
  tagsSection: { gap: 10 },
  tagsLabel: { fontSize: 13, fontFamily: 'Inter_600SemiBold', color: '#8A94A6', textTransform: 'uppercase', letterSpacing: 0.5 },
  tagsList: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  tag: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 16,
    backgroundColor: '#141829',
    borderWidth: 1,
    borderColor: '#252D3D',
  },
  tagSelected: { backgroundColor: '#4F8EF722', borderColor: '#4F8EF7' },
  tagText: { fontSize: 13, fontFamily: 'Inter_500Medium', color: '#8A94A6' },
  tagTextSelected: { color: '#4F8EF7' },
  infoRow: { flexDirection: 'row', alignItems: 'center', gap: 6, paddingTop: 8 },
  infoText: { fontSize: 13, fontFamily: 'Inter_400Regular', color: '#8A94A6' },
  infoTextBt: { fontSize: 13, fontFamily: 'Inter_400Regular', color: '#4F8EF7' },
});
