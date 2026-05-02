import React, { useState } from 'react';
import {
  FlatList,
  Platform,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
  RefreshControl,
} from 'react-native';
import { router } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Feather } from '@expo/vector-icons';
import FeedCard from '@/components/FeedCard';
import { useFeed } from '@/context/AppContext';
import type { FeedPost } from '@/types';

const FILTERS: Array<{ key: FeedPost['type'] | 'all'; label: string }> = [
  { key: 'all', label: 'All' },
  { key: 'opportunity', label: 'Opportunities' },
  { key: 'event', label: 'Events' },
  { key: 'question', label: 'Questions' },
  { key: 'post', label: 'Posts' },
];

const RADIUS_OPTIONS = [
  { label: '100m', value: 100 },
  { label: '1km', value: 1000 },
  { label: '5km', value: 5000 },
  { label: 'City', value: 50000 },
];

export default function FeedScreen() {
  const insets = useSafeAreaInsets();
  const topPad = Platform.OS === 'web' ? 67 : insets.top;
  const bottomPad = Platform.OS === 'web' ? 34 : insets.bottom;
  const { posts } = useFeed();
  const [activeFilter, setActiveFilter] = useState<FeedPost['type'] | 'all'>('all');
  const [radius, setRadius] = useState(1000);
  const [refreshing, setRefreshing] = useState(false);

  const filtered = posts
    .filter((p) => activeFilter === 'all' || p.type === activeFilter)
    .filter((p) => p.distanceMeters <= radius || p.authorId.startsWith('self'));

  async function onRefresh() {
    setRefreshing(true);
    await new Promise((r) => setTimeout(r, 1200));
    setRefreshing(false);
  }

  return (
    <View style={[styles.container, { paddingTop: topPad }]}>
      <View style={styles.header}>
        <Text style={styles.title}>Local Feed</Text>
        <View style={styles.radiusRow}>
          {RADIUS_OPTIONS.map((opt) => (
            <TouchableOpacity
              key={opt.value}
              style={[styles.radiusBtn, radius === opt.value && styles.radiusBtnActive]}
              onPress={() => setRadius(opt.value)}
            >
              <Text style={[styles.radiusBtnText, radius === opt.value && styles.radiusBtnTextActive]}>
                {opt.label}
              </Text>
            </TouchableOpacity>
          ))}
        </View>
      </View>

      <FlatList
        data={filtered}
        keyExtractor={(p) => p.id}
        renderItem={({ item }) => <FeedCard post={item} />}
        contentContainerStyle={[styles.list, { paddingBottom: bottomPad + 90 }]}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor="#4F8EF7" />}
        ListHeaderComponent={
          <FlatList
            horizontal
            data={FILTERS}
            keyExtractor={(f) => f.key}
            renderItem={({ item }) => (
              <TouchableOpacity
                style={[styles.filterChip, activeFilter === item.key && styles.filterChipActive]}
                onPress={() => setActiveFilter(item.key)}
              >
                <Text style={[styles.filterChipText, activeFilter === item.key && styles.filterChipTextActive]}>
                  {item.label}
                </Text>
              </TouchableOpacity>
            )}
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.filterRow}
          />
        }
        ListEmptyComponent={
          <View style={styles.empty}>
            <Feather name="rss" size={40} color="#252D3D" />
            <Text style={styles.emptyTitle}>No posts in this area</Text>
            <Text style={styles.emptyDesc}>Be the first to post something nearby.</Text>
          </View>
        }
        showsVerticalScrollIndicator={false}
      />

      <TouchableOpacity
        style={[styles.fab, { bottom: bottomPad + (Platform.OS === 'web' ? 84 : 72) }]}
        onPress={() => router.push('/create-post')}
      >
        <Feather name="plus" size={24} color="#FFFFFF" />
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#0A0E1A' },
  header: { paddingHorizontal: 20, paddingBottom: 10, gap: 10 },
  title: { fontSize: 22, fontFamily: 'Inter_700Bold', color: '#FFFFFF', paddingTop: 12 },
  radiusRow: { flexDirection: 'row', gap: 8 },
  radiusBtn: {
    paddingHorizontal: 12,
    paddingVertical: 5,
    borderRadius: 14,
    backgroundColor: '#141829',
    borderWidth: 1,
    borderColor: '#252D3D',
  },
  radiusBtnActive: { backgroundColor: '#1C2235', borderColor: '#4F8EF7' },
  radiusBtnText: { fontSize: 12, fontFamily: 'Inter_500Medium', color: '#8A94A6' },
  radiusBtnTextActive: { color: '#4F8EF7' },
  filterRow: { paddingHorizontal: 16, paddingBottom: 8, gap: 8 },
  filterChip: {
    paddingHorizontal: 16,
    paddingVertical: 7,
    borderRadius: 20,
    backgroundColor: '#141829',
    borderWidth: 1,
    borderColor: '#252D3D',
  },
  filterChipActive: { backgroundColor: '#4F8EF7', borderColor: '#4F8EF7' },
  filterChipText: { fontSize: 13, fontFamily: 'Inter_500Medium', color: '#8A94A6' },
  filterChipTextActive: { color: '#FFFFFF' },
  list: { gap: 0, paddingTop: 4 },
  empty: { alignItems: 'center', gap: 12, paddingVertical: 80 },
  emptyTitle: { fontSize: 18, fontFamily: 'Inter_600SemiBold', color: '#4A5568' },
  emptyDesc: { fontSize: 14, fontFamily: 'Inter_400Regular', color: '#4A5568', textAlign: 'center' },
  fab: {
    position: 'absolute',
    right: 20,
    width: 52,
    height: 52,
    borderRadius: 26,
    backgroundColor: '#4F8EF7',
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#4F8EF7',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.4,
    shadowRadius: 12,
    elevation: 6,
  },
});
