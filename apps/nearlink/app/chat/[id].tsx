import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  FlatList,
  Platform,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { KeyboardAvoidingView } from 'react-native-keyboard-controller';
import { Feather } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import MessageBubble from '@/components/MessageBubble';
import { useConversations, useNearby, useApp } from '@/context/AppContext';
import type { Message } from '@/types';

const MOCK_PEER_MAP: Record<string, { displayName: string; avatarColor: string; username: string }> = {
  peer_arjun: { displayName: 'Arjun Sharma', avatarColor: '#4F8EF7', username: 'arjun_cse' },
  peer_priya: { displayName: 'Priya Nair', avatarColor: '#FF6B9D', username: 'priya_design' },
  peer_kaito: { displayName: 'Kaito Mura', avatarColor: '#00E5A0', username: 'kaito_dev' },
  peer_meera: { displayName: 'Meera Krishnan', avatarColor: '#A78BFA', username: 'meera_music' },
  peer_raj: { displayName: 'Raj Patel', avatarColor: '#F59E0B', username: 'raj_fitness' },
  peer_ana: { displayName: 'Ana García', avatarColor: '#54C8E8', username: 'ana_travel' },
};

export default function ChatScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const insets = useSafeAreaInsets();
  const bottomPad = Platform.OS === 'web' ? 34 : insets.bottom;
  const { conversations, messages, sendMessage, markRead } = useConversations();
  const { auth } = useApp();
  const { peers } = useNearby();

  const conversation = conversations.find((c) => c.id === id);
  const convMessages = (messages[id ?? ''] ?? []).slice().sort((a, b) => a.createdAt - b.createdAt);

  const otherId = conversation?.participantIds.find((p) => p !== 'self' && !p.startsWith('self_'));
  const peer = otherId ? MOCK_PEER_MAP[otherId] : undefined;
  const isNearby = peers.some((p) => p.userId === otherId);

  const [text, setText] = useState('');
  const [showTimestamps, setShowTimestamps] = useState(false);
  const listRef = useRef<FlatList>(null);

  useEffect(() => {
    if (id) markRead(id);
  }, [id, markRead]);

  async function handleSend() {
    if (!text.trim() || !id) return;
    const content = text.trim();
    setText('');
    if (Platform.OS !== 'web') Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    await sendMessage(id, content);
    setTimeout(() => listRef.current?.scrollToEnd({ animated: true }), 100);
  }

  const renderItem = useCallback(({ item }: { item: Message }) => {
    const isMe =
      item.senderId === 'self' ||
      item.senderId.startsWith('self_') ||
      (auth.user !== null && item.senderId === auth.user.id);
    return (
      <MessageBubble message={item} isMe={isMe} showTimestamp={showTimestamps} />
    );
  }, [showTimestamps, auth.user]);

  const initials = peer?.displayName.split(' ').map((n) => n[0]).join('').substring(0, 2) ?? '??';
  const headerColor = peer?.avatarColor ?? '#4F8EF7';

  return (
    <View style={styles.container}>
      <View style={[styles.header, { paddingTop: Platform.OS === 'web' ? 67 : insets.top }]}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backBtn}>
          <Feather name="arrow-left" size={22} color="#FFFFFF" />
        </TouchableOpacity>
        <TouchableOpacity
          style={styles.headerPeer}
          onPress={() =>
            otherId && router.push({ pathname: '/view-profile/[id]', params: { id: otherId } })
          }
        >
          <View style={[styles.headerAvatar, { backgroundColor: headerColor + '22', borderColor: headerColor + '55' }]}>
            <Text style={[styles.headerInitials, { color: headerColor }]}>{initials}</Text>
          </View>
          <View style={styles.headerInfo}>
            <Text style={styles.headerName}>{peer?.displayName ?? conversation?.name ?? 'Chat'}</Text>
            <Text style={[styles.headerSub, isNearby && styles.headerSubNearby]}>
              {isNearby ? 'Nearby — Bluetooth available' : 'Via cloud'}
            </Text>
          </View>
        </TouchableOpacity>
        <TouchableOpacity onPress={() => setShowTimestamps((v) => !v)} style={styles.headerAction}>
          <Feather name="info" size={20} color={showTimestamps ? '#4F8EF7' : '#8A94A6'} />
        </TouchableOpacity>
      </View>

      <View style={styles.encryptionBanner}>
        <Feather name="lock" size={11} color="#8A94A6" />
        <Text style={styles.encryptionText}>Messages are end-to-end encrypted</Text>
      </View>

      <KeyboardAvoidingView style={styles.flex} behavior="padding" keyboardVerticalOffset={0}>
        <FlatList
          ref={listRef}
          data={convMessages}
          keyExtractor={(m) => m.id}
          renderItem={renderItem}
          contentContainerStyle={styles.messageList}
          onContentSizeChange={() => listRef.current?.scrollToEnd({ animated: false })}
          onLayout={() => listRef.current?.scrollToEnd({ animated: false })}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
          ListEmptyComponent={
            <View style={styles.emptyChat}>
              <Feather name="lock" size={28} color="#252D3D" />
              <Text style={styles.emptyChatText}>Start a conversation{'\n'}Everything is encrypted</Text>
            </View>
          }
        />

        <View style={[styles.inputBar, { paddingBottom: Math.max(bottomPad, 12) }]}>
          <TouchableOpacity style={styles.emojiBtn}>
            <Feather name="smile" size={22} color="#8A94A6" />
          </TouchableOpacity>
          <TextInput
            style={styles.input}
            value={text}
            onChangeText={setText}
            placeholder="Message (end-to-end encrypted)"
            placeholderTextColor="#4A5568"
            multiline
            maxLength={4096}
            returnKeyType="default"
          />
          <TouchableOpacity
            style={[styles.sendBtn, !text.trim() && styles.sendBtnDisabled]}
            onPress={handleSend}
            disabled={!text.trim()}
          >
            <Feather name="send" size={18} color="#FFFFFF" />
          </TouchableOpacity>
        </View>
      </KeyboardAvoidingView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#0A0E1A' },
  flex: { flex: 1 },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingBottom: 10,
    backgroundColor: '#141829',
    borderBottomWidth: 1,
    borderBottomColor: '#252D3D',
    gap: 8,
  },
  backBtn: { padding: 6 },
  headerPeer: { flex: 1, flexDirection: 'row', alignItems: 'center', gap: 10 },
  headerAvatar: { width: 38, height: 38, borderRadius: 19, borderWidth: 1.5, alignItems: 'center', justifyContent: 'center' },
  headerInitials: { fontSize: 13, fontFamily: 'Inter_700Bold' },
  headerInfo: { gap: 1 },
  headerName: { fontSize: 16, fontFamily: 'Inter_600SemiBold', color: '#FFFFFF' },
  headerSub: { fontSize: 11, fontFamily: 'Inter_400Regular', color: '#8A94A6' },
  headerSubNearby: { color: '#00E5A0' },
  headerAction: { padding: 6 },
  encryptionBanner: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 5, paddingVertical: 5, backgroundColor: '#0D1121' },
  encryptionText: { fontSize: 11, fontFamily: 'Inter_400Regular', color: '#4A5568' },
  messageList: { paddingVertical: 12, gap: 4, flexGrow: 1, justifyContent: 'flex-end' },
  emptyChat: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 12, paddingVertical: 60 },
  emptyChatText: { fontSize: 14, fontFamily: 'Inter_400Regular', color: '#4A5568', textAlign: 'center', lineHeight: 20 },
  inputBar: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    backgroundColor: '#141829',
    borderTopWidth: 1,
    borderTopColor: '#252D3D',
    paddingHorizontal: 12,
    paddingTop: 10,
    gap: 8,
  },
  emojiBtn: { padding: 4, paddingBottom: 8 },
  input: {
    flex: 1,
    backgroundColor: '#1C2235',
    borderRadius: 20,
    paddingHorizontal: 16,
    paddingVertical: 10,
    fontSize: 15,
    fontFamily: 'Inter_400Regular',
    color: '#FFFFFF',
    maxHeight: 100,
    borderWidth: 1,
    borderColor: '#252D3D',
  },
  sendBtn: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#4F8EF7',
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#4F8EF7',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.4,
    shadowRadius: 6,
  },
  sendBtnDisabled: { backgroundColor: '#252D3D', shadowOpacity: 0 },
});
