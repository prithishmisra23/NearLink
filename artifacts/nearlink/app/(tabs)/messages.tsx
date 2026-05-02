import React, { useState } from 'react';
import {
  FlatList,
  Platform,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { router } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Feather } from '@expo/vector-icons';
import ConversationItem from '@/components/ConversationItem';
import { useConversations, useNearby, useAuth } from '@/context/AppContext';
import type { Conversation } from '@/types';

const MOCK_PEER_MAP: Record<string, { displayName: string; avatarColor: string; username: string }> = {
  peer_arjun: { displayName: 'Arjun Sharma', avatarColor: '#4F8EF7', username: 'arjun_cse' },
  peer_priya: { displayName: 'Priya Nair', avatarColor: '#FF6B9D', username: 'priya_design' },
  peer_kaito: { displayName: 'Kaito Mura', avatarColor: '#00E5A0', username: 'kaito_dev' },
  peer_meera: { displayName: 'Meera Krishnan', avatarColor: '#A78BFA', username: 'meera_music' },
  peer_raj: { displayName: 'Raj Patel', avatarColor: '#F59E0B', username: 'raj_fitness' },
  peer_ana: { displayName: 'Ana García', avatarColor: '#54C8E8', username: 'ana_travel' },
};

export default function MessagesScreen() {
  const insets = useSafeAreaInsets();
  const topPad = Platform.OS === 'web' ? 67 : insets.top;
  const bottomPad = Platform.OS === 'web' ? 34 : insets.bottom;
  const { conversations } = useConversations();
  const { peers } = useNearby();
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState<'all' | 'unread' | 'nearby'>('all');

  const nearbyIds = new Set(peers.map((p) => p.userId));

  const filtered = conversations
    .filter((c) => {
      if (filter === 'unread') return c.unreadCount > 0;
      if (filter === 'nearby') {
        const otherParticipant = c.participantIds.find((id) => id !== 'self' && !id.startsWith('self_'));
        return otherParticipant ? nearbyIds.has(otherParticipant) : false;
      }
      return true;
    })
    .filter((c) => {
      if (!search) return true;
      const otherParticipant = c.participantIds.find((id) => id !== 'self' && !id.startsWith('self_'));
      const peer = otherParticipant ? MOCK_PEER_MAP[otherParticipant] : undefined;
      return peer?.displayName.toLowerCase().includes(search.toLowerCase()) ?? false;
    })
    .sort((a, b) => (b.lastMessageAt ?? 0) - (a.lastMessageAt ?? 0));

  function getPeer(conv: Conversation) {
    const otherId = conv.participantIds.find((id) => id !== 'self' && !id.startsWith('self_'));
    return otherId ? MOCK_PEER_MAP[otherId] : undefined;
  }

  function isNearby(conv: Conversation): boolean {
    const otherId = conv.participantIds.find((id) => id !== 'self' && !id.startsWith('self_'));
    return otherId ? nearbyIds.has(otherId) : false;
  }

  return (
    <View style={[styles.container, { paddingTop: topPad }]}>
      <View style={styles.header}>
        <Text style={styles.title}>Messages</Text>
      </View>

      <View style={styles.searchRow}>
        <View style={styles.searchInput}>
          <Feather name="search" size={16} color="#4A5568" />
          <TextInput
            style={styles.searchText}
            value={search}
            onChangeText={setSearch}
            placeholder="Search conversations..."
            placeholderTextColor="#4A5568"
          />
          {search.length > 0 && (
            <TouchableOpacity onPress={() => setSearch('')}>
              <Feather name="x" size={16} color="#4A5568" />
            </TouchableOpacity>
          )}
        </View>
      </View>

      <View style={styles.filterRow}>
        {(['all', 'unread', 'nearby'] as const).map((f) => (
          <TouchableOpacity
            key={f}
            style={[styles.filterBtn, filter === f && styles.filterBtnActive]}
            onPress={() => setFilter(f)}
          >
            <Text style={[styles.filterText, filter === f && styles.filterTextActive]}>
              {f.charAt(0).toUpperCase() + f.slice(1)}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      <FlatList
        data={filtered}
        keyExtractor={(c) => c.id}
        renderItem={({ item }) => (
          <ConversationItem
            conversation={item}
            peer={getPeer(item)}
            isNearby={isNearby(item)}
            onPress={() => router.push({ pathname: '/chat/[id]', params: { id: item.id } })}
          />
        )}
        contentContainerStyle={{ paddingBottom: bottomPad + 90 }}
        ListEmptyComponent={
          <View style={styles.empty}>
            <Feather name="message-circle" size={40} color="#252D3D" />
            <Text style={styles.emptyTitle}>No messages yet</Text>
            <Text style={styles.emptyDesc}>Find people nearby and start a conversation.</Text>
          </View>
        }
        scrollEnabled={!!filtered.length}
      />

      <TouchableOpacity
        style={[styles.fab, { bottom: bottomPad + (Platform.OS === 'web' ? 84 : 72) }]}
        onPress={() => router.push('/(tabs)')}
      >
        <Feather name="edit" size={22} color="#FFFFFF" />
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#0A0E1A' },
  header: { paddingHorizontal: 20, paddingVertical: 12 },
  title: { fontSize: 22, fontFamily: 'Inter_700Bold', color: '#FFFFFF' },
  searchRow: { paddingHorizontal: 16, paddingBottom: 12 },
  searchInput: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#141829',
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: 12,
    gap: 10,
    borderWidth: 1,
    borderColor: '#252D3D',
  },
  searchText: { flex: 1, fontSize: 15, fontFamily: 'Inter_400Regular', color: '#FFFFFF' },
  filterRow: { flexDirection: 'row', paddingHorizontal: 16, gap: 8, marginBottom: 8 },
  filterBtn: {
    paddingHorizontal: 16,
    paddingVertical: 7,
    borderRadius: 20,
    backgroundColor: '#141829',
    borderWidth: 1,
    borderColor: '#252D3D',
  },
  filterBtnActive: { backgroundColor: '#4F8EF7', borderColor: '#4F8EF7' },
  filterText: { fontSize: 13, fontFamily: 'Inter_500Medium', color: '#8A94A6' },
  filterTextActive: { color: '#FFFFFF' },
  empty: { alignItems: 'center', gap: 12, paddingVertical: 80, paddingHorizontal: 32 },
  emptyTitle: { fontSize: 18, fontFamily: 'Inter_600SemiBold', color: '#4A5568' },
  emptyDesc: { fontSize: 14, fontFamily: 'Inter_400Regular', color: '#4A5568', textAlign: 'center', lineHeight: 20 },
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
