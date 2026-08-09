import React, { useState } from 'react';
import {
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
  Alert,
} from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Feather } from '@expo/vector-icons';
import TransportBadge from '@/components/TransportBadge';
import { useNearby, useConversations } from '@/context/AppContext';
import { formatFingerprint, generateShortAuthString } from '@/services/crypto';

const MOCK_PEER_DATA: Record<string, { displayName: string; avatarColor: string; username: string; bio: string; isVerified: boolean; tags: string[]; publicKey: string; reputationScore: number; permissionLevel: 'open' | 'request' | 'private' }> = {
  peer_arjun: { displayName: 'Arjun Sharma', avatarColor: '#4F8EF7', username: 'arjun_cse', bio: '3rd year CSE. Building a fintech startup. Looking for co-founders.', isVerified: true, tags: ['Startup', 'Technology', 'Finance'], publicKey: 'A1B2C3D4E5F60718', reputationScore: 42, permissionLevel: 'open' },
  peer_priya: { displayName: 'Priya Nair', avatarColor: '#FF6B9D', username: 'priya_design', bio: 'Product designer at a stealth startup. Into design systems & coffee.', isVerified: false, tags: ['Design', 'Technology', 'Art'], publicKey: 'B2C3D4E5F6A11827', reputationScore: 28, permissionLevel: 'request' },
  peer_kaito: { displayName: 'Kaito Mura', avatarColor: '#00E5A0', username: 'kaito_dev', bio: 'Full-stack engineer. Open source contributor. Building in public.', isVerified: true, tags: ['Technology', 'Startup'], publicKey: 'C3D4E5F60718A1B2', reputationScore: 67, permissionLevel: 'open' },
  peer_meera: { displayName: 'Meera Krishnan', avatarColor: '#A78BFA', username: 'meera_music', bio: 'Indie musician & audio engineer. Looking for bandmates.', isVerified: false, tags: ['Music', 'Art'], publicKey: 'D4E5F6A11827B2C3', reputationScore: 19, permissionLevel: 'request' },
  peer_raj: { displayName: 'Raj Patel', avatarColor: '#F59E0B', username: 'raj_fitness', bio: 'Personal trainer. Sports enthusiast. Diet & fitness coach.', isVerified: true, tags: ['Sports', 'Healthcare'], publicKey: 'E5F60718A1B2C3D4', reputationScore: 31, permissionLevel: 'open' },
  peer_ana: { displayName: 'Ana García', avatarColor: '#54C8E8', username: 'ana_travel', bio: 'Travel photographer. Currently exploring India. Always moving.', isVerified: false, tags: ['Travel', 'Art', 'Food'], publicKey: 'F6A11827B2C3D4E5', reputationScore: 22, permissionLevel: 'request' },
};

export default function ViewProfileScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const insets = useSafeAreaInsets();
  const topPad = Platform.OS === 'web' ? 67 : insets.top;
  const { peers } = useNearby();
  const { createConversation } = useConversations();
  const [connectionState, setConnectionState] = useState<'none' | 'pending' | 'connected'>('none');
  const [showSAS, setShowSAS] = useState(false);

  const profileData = id ? MOCK_PEER_DATA[id] : undefined;
  const nearbyPeer = peers.find((p) => p.userId === id);
  const profile = profileData ?? (nearbyPeer ? {
    displayName: nearbyPeer.displayName,
    avatarColor: nearbyPeer.avatarColor,
    username: nearbyPeer.username,
    bio: nearbyPeer.bio,
    isVerified: nearbyPeer.isVerified,
    tags: nearbyPeer.tags,
    publicKey: nearbyPeer.publicKeyFingerprint,
    reputationScore: 0,
    permissionLevel: nearbyPeer.permissionLevel,
  } : undefined);

  if (!profile) {
    return (
      <View style={[styles.container, { paddingTop: topPad }]}>
        <TouchableOpacity style={styles.backBtn} onPress={() => router.back()}>
          <Feather name="arrow-left" size={22} color="#FFFFFF" />
        </TouchableOpacity>
        <View style={styles.notFound}>
          <Text style={styles.notFoundText}>Profile not found</Text>
        </View>
      </View>
    );
  }

  const initials = profile.displayName.split(' ').map((n) => n[0]).join('').substring(0, 2);
  const fingerprint = formatFingerprint(profile.publicKey.substring(0, 16));
  const sasString = generateShortAuthString(profile.publicKey, 'mykey');

  function handleMessage() {
    if (!id) return;
    const peer = nearbyPeer ?? {
      userId: id,
      username: profile.username,
      displayName: profile.displayName,
      bio: profile.bio,
      avatarColor: profile.avatarColor,
      isVerified: profile.isVerified,
      tags: profile.tags,
      distanceMeters: 50,
      transport: 'bluetooth' as const,
      hopCount: 0,
      rssi: -65,
      lastSeen: Date.now(),
      publicKeyFingerprint: profile.publicKey,
      permissionLevel: profile.permissionLevel,
    };
    const conv = createConversation(peer);
    router.push({ pathname: '/chat/[id]', params: { id: conv.id } });
  }

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={[styles.content, { paddingTop: topPad + 8 }]}
      showsVerticalScrollIndicator={false}
    >
      <View style={styles.topBar}>
        <TouchableOpacity style={styles.backBtn} onPress={() => router.back()}>
          <Feather name="arrow-left" size={22} color="#FFFFFF" />
        </TouchableOpacity>
        <TouchableOpacity style={styles.moreBtn}>
          <Feather name="more-vertical" size={22} color="#8A94A6" />
        </TouchableOpacity>
      </View>

      <View style={styles.profileHeader}>
        <View style={[styles.avatar, { backgroundColor: profile.avatarColor + '22', borderColor: profile.avatarColor }]}>
          <Text style={[styles.initials, { color: profile.avatarColor }]}>{initials}</Text>
        </View>
        <Text style={styles.displayName}>{profile.displayName}</Text>
        <View style={styles.usernameRow}>
          <Text style={styles.username}>@{profile.username}</Text>
          {profile.isVerified && (
            <View style={styles.verifiedBadge}>
              <Feather name="check" size={10} color="#00E5A0" />
              <Text style={styles.verifiedText}>Verified</Text>
            </View>
          )}
        </View>
        {profile.bio ? <Text style={styles.bio}>{profile.bio}</Text> : null}
        <View style={styles.tags}>
          {profile.tags.map((tag) => (
            <View key={tag} style={styles.tag}>
              <Text style={styles.tagText}>{tag}</Text>
            </View>
          ))}
        </View>

        {nearbyPeer && (
          <TransportBadge
            transport={nearbyPeer.transport === 'bluetooth' ? 'bt_direct' : 'wifi_lan'}
            hopCount={nearbyPeer.hopCount}
            size="md"
          />
        )}
      </View>

      <View style={styles.statsRow}>
        <View style={styles.stat}>
          <Text style={styles.statValue}>{profile.reputationScore}</Text>
          <Text style={styles.statLabel}>Reputation</Text>
        </View>
        <View style={styles.statDivider} />
        <View style={styles.stat}>
          <Text style={styles.statValue}>{nearbyPeer ? `~${Math.round(nearbyPeer.distanceMeters)}m` : '—'}</Text>
          <Text style={styles.statLabel}>Distance</Text>
        </View>
        <View style={styles.statDivider} />
        <View style={styles.stat}>
          <Text style={styles.statValue}>{profile.permissionLevel}</Text>
          <Text style={styles.statLabel}>Messaging</Text>
        </View>
      </View>

      <View style={styles.securityCard}>
        <Text style={styles.secLabel}>Key Fingerprint</Text>
        <Text style={styles.fingerprint}>{fingerprint}</Text>
        <TouchableOpacity style={styles.verifyBtn} onPress={() => setShowSAS((v) => !v)}>
          <Feather name="shield" size={14} color="#4F8EF7" />
          <Text style={styles.verifyBtnText}>Verify in person</Text>
        </TouchableOpacity>
        {showSAS && (
          <View style={styles.sasBox}>
            <Text style={styles.sasLabel}>Compare this code in person</Text>
            <Text style={styles.sasString}>{sasString}</Text>
            <Text style={styles.sasDesc}>If your codes match, the connection is secure and uncompromised.</Text>
          </View>
        )}
      </View>

      <View style={styles.actions}>
        <TouchableOpacity style={styles.messageBtn} onPress={handleMessage}>
          <Feather name="message-circle" size={18} color="#FFFFFF" />
          <Text style={styles.messageBtnText}>
            {profile.permissionLevel === 'open' ? 'Message' : profile.permissionLevel === 'request' ? 'Send Request' : 'Messages Restricted'}
          </Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.connectBtn, connectionState !== 'none' && styles.connectBtnActive]}
          onPress={() => setConnectionState((s) => s === 'none' ? 'pending' : s === 'pending' ? 'connected' : 'none')}
        >
          <Text style={[styles.connectBtnText, connectionState !== 'none' && styles.connectBtnTextActive]}>
            {connectionState === 'none' ? 'Connect' : connectionState === 'pending' ? 'Pending' : 'Connected'}
          </Text>
        </TouchableOpacity>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#0A0E1A' },
  content: { paddingHorizontal: 20, paddingBottom: 40, gap: 16 },
  topBar: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingVertical: 4 },
  backBtn: { padding: 6 },
  moreBtn: { padding: 6 },
  notFound: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  notFoundText: { color: '#8A94A6', fontSize: 16, fontFamily: 'Inter_400Regular' },
  profileHeader: { alignItems: 'center', gap: 8, paddingTop: 8 },
  avatar: { width: 100, height: 100, borderRadius: 50, borderWidth: 3, alignItems: 'center', justifyContent: 'center' },
  initials: { fontSize: 36, fontFamily: 'Inter_700Bold' },
  displayName: { fontSize: 24, fontFamily: 'Inter_700Bold', color: '#FFFFFF', marginTop: 4 },
  usernameRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  username: { fontSize: 15, fontFamily: 'Inter_400Regular', color: '#8A94A6' },
  verifiedBadge: { flexDirection: 'row', alignItems: 'center', gap: 4, backgroundColor: '#00E5A022', borderRadius: 8, paddingHorizontal: 8, paddingVertical: 3, borderWidth: 1, borderColor: '#00E5A044' },
  verifiedText: { fontSize: 11, fontFamily: 'Inter_600SemiBold', color: '#00E5A0' },
  bio: { fontSize: 15, fontFamily: 'Inter_400Regular', color: '#8A94A6', textAlign: 'center', lineHeight: 22 },
  tags: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, justifyContent: 'center' },
  tag: { backgroundColor: '#1C2235', borderRadius: 8, paddingHorizontal: 12, paddingVertical: 5 },
  tagText: { fontSize: 13, fontFamily: 'Inter_400Regular', color: '#8A94A6' },
  statsRow: { flexDirection: 'row', backgroundColor: '#141829', borderRadius: 12, padding: 16, alignItems: 'center', borderWidth: 1, borderColor: '#252D3D' },
  stat: { flex: 1, alignItems: 'center', gap: 3 },
  statValue: { fontSize: 16, fontFamily: 'Inter_700Bold', color: '#FFFFFF' },
  statLabel: { fontSize: 11, fontFamily: 'Inter_400Regular', color: '#8A94A6' },
  statDivider: { width: 1, height: 28, backgroundColor: '#252D3D' },
  securityCard: { backgroundColor: '#141829', borderRadius: 12, padding: 16, gap: 8, borderWidth: 1, borderColor: '#4F8EF722' },
  secLabel: { fontSize: 12, fontFamily: 'Inter_600SemiBold', color: '#8A94A6', textTransform: 'uppercase', letterSpacing: 0.5 },
  fingerprint: { fontSize: 16, fontFamily: 'Inter_700Bold', color: '#4F8EF7' },
  verifyBtn: { flexDirection: 'row', alignItems: 'center', gap: 6, alignSelf: 'flex-start' },
  verifyBtnText: { fontSize: 13, fontFamily: 'Inter_500Medium', color: '#4F8EF7' },
  sasBox: { backgroundColor: '#1C2235', borderRadius: 10, padding: 14, gap: 6, borderWidth: 1, borderColor: '#00E5A033' },
  sasLabel: { fontSize: 12, fontFamily: 'Inter_500Medium', color: '#8A94A6' },
  sasString: { fontSize: 24, textAlign: 'center', letterSpacing: 4 },
  sasDesc: { fontSize: 12, fontFamily: 'Inter_400Regular', color: '#8A94A6', lineHeight: 17 },
  actions: { gap: 10 },
  messageBtn: { backgroundColor: '#4F8EF7', borderRadius: 14, paddingVertical: 15, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8, shadowColor: '#4F8EF7', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.35, shadowRadius: 10 },
  messageBtnText: { fontSize: 16, fontFamily: 'Inter_700Bold', color: '#FFFFFF' },
  connectBtn: { borderRadius: 14, paddingVertical: 14, alignItems: 'center', borderWidth: 1.5, borderColor: '#2E3A52' },
  connectBtnActive: { borderColor: '#00E5A0', backgroundColor: '#00E5A011' },
  connectBtnText: { fontSize: 15, fontFamily: 'Inter_600SemiBold', color: '#8A94A6' },
  connectBtnTextActive: { color: '#00E5A0' },
});
