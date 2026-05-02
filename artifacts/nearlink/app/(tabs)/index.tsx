import React, { useState } from 'react';
import {
  ActivityIndicator,
  FlatList,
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
import Animated, { FadeIn } from 'react-native-reanimated';
import RadarView from '@/components/RadarView';
import PeerCard from '@/components/PeerCard';
import { useNearby, useConversations, useAuth } from '@/context/AppContext';
import { getTransportDisplayLabel } from '@/services/transport';
import type { DiscoveredPeer } from '@/types';

interface QuickProfileSheetProps {
  peer: DiscoveredPeer;
  onClose: () => void;
  onMessage: () => void;
}

function QuickProfileSheet({ peer, onClose, onMessage }: QuickProfileSheetProps) {
  const initials = peer.displayName.split(' ').map((n) => n[0]).join('').substring(0, 2);
  const distLabel = peer.distanceMeters < 10
    ? `~${Math.round(peer.distanceMeters)}m away`
    : `~${Math.round(peer.distanceMeters / 5) * 5}m away`;

  return (
    <View style={styles.sheetOverlay}>
      <TouchableOpacity style={styles.sheetBackdrop} onPress={onClose} />
      <Animated.View entering={FadeIn.duration(200)} style={styles.sheet}>
        <View style={styles.sheetHandle} />
        <View style={[styles.sheetAvatar, { backgroundColor: peer.avatarColor + '22', borderColor: peer.avatarColor }]}>
          <Text style={[styles.sheetInitials, { color: peer.avatarColor }]}>{initials}</Text>
          {peer.isVerified && (
            <View style={styles.sheetVerified}>
              <Feather name="check" size={10} color="#00E5A0" />
            </View>
          )}
        </View>
        <Text style={styles.sheetName}>{peer.displayName}</Text>
        <Text style={styles.sheetUsername}>@{peer.username}</Text>
        <View style={styles.sheetDistRow}>
          <Feather name="map-pin" size={12} color="#00E5A0" />
          <Text style={styles.sheetDist}>{distLabel}</Text>
          <Text style={styles.sheetTransport}>via {peer.transport === 'bluetooth' ? 'Bluetooth' : 'WiFi'}</Text>
        </View>
        {peer.bio ? <Text style={styles.sheetBio} numberOfLines={2}>{peer.bio}</Text> : null}
        <View style={styles.sheetTags}>
          {peer.tags.slice(0, 3).map((tag) => (
            <View key={tag} style={styles.sheetTag}>
              <Text style={styles.sheetTagText}>{tag}</Text>
            </View>
          ))}
        </View>
        <View style={styles.sheetActions}>
          <TouchableOpacity style={styles.sheetMessageBtn} onPress={onMessage}>
            <Feather name="message-circle" size={18} color="#FFFFFF" />
            <Text style={styles.sheetMessageBtnText}>Message</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={styles.sheetProfileBtn}
            onPress={() => { onClose(); router.push({ pathname: '/view-profile/[id]', params: { id: peer.userId } }); }}
          >
            <Text style={styles.sheetProfileBtnText}>View Profile</Text>
          </TouchableOpacity>
        </View>
      </Animated.View>
    </View>
  );
}

export default function NearbyScreen() {
  const insets = useSafeAreaInsets();
  const topPad = Platform.OS === 'web' ? 67 : insets.top;
  const bottomPad = Platform.OS === 'web' ? 34 : insets.bottom;
  const { peers, isScanning, transportStatus } = useNearby();
  const { createConversation } = useConversations();
  const [selectedPeer, setSelectedPeer] = useState<DiscoveredPeer | null>(null);

  function handlePeerPress(peer: DiscoveredPeer) {
    setSelectedPeer(peer);
  }

  function handleMessage(peer: DiscoveredPeer) {
    setSelectedPeer(null);
    const conv = createConversation(peer);
    router.push({ pathname: '/chat/[id]', params: { id: conv.id } });
  }

  const transportLabel = getTransportDisplayLabel(transportStatus);
  const isFullyConnected = transportStatus.bluetooth !== 'disabled' && transportStatus.cloud === 'connected';
  const statusColor = isFullyConnected ? '#00E5A0' : transportStatus.bluetooth !== 'disabled' ? '#4F8EF7' : '#8A94A6';

  return (
    <View style={[styles.container, { paddingTop: topPad }]}>
      <View style={styles.header}>
        <Text style={styles.title}>People Nearby</Text>
        <TouchableOpacity style={[styles.statusPill, { borderColor: statusColor + '44' }]}>
          <View style={[styles.statusDot, { backgroundColor: statusColor }, isScanning && styles.pulseDot]} />
          <Text style={[styles.statusText, { color: statusColor }]}>{transportLabel}</Text>
        </TouchableOpacity>
      </View>

      <ScrollView
        style={styles.scroll}
        contentContainerStyle={[styles.scrollContent, { paddingBottom: bottomPad + 100 }]}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.radarSection}>
          {isScanning ? (
            <View style={styles.radarLoading}>
              <ActivityIndicator size="large" color="#4F8EF7" />
              <Text style={styles.scanningText}>Scanning nearby...</Text>
            </View>
          ) : (
            <RadarView peers={peers} onPeerPress={handlePeerPress} />
          )}
        </View>

        {peers.length > 0 && (
          <View style={styles.listSection}>
            <Text style={styles.sectionTitle}>{peers.length} people nearby</Text>
            {peers
              .slice()
              .sort((a, b) => a.distanceMeters - b.distanceMeters)
              .map((peer) => (
                <PeerCard
                  key={peer.userId}
                  peer={peer}
                  onPress={handlePeerPress}
                  onMessage={(p) => handleMessage(p)}
                />
              ))}
          </View>
        )}

        {!isScanning && peers.length === 0 && (
          <View style={styles.emptyState}>
            <Feather name="radio" size={40} color="#252D3D" />
            <Text style={styles.emptyTitle}>Nobody nearby</Text>
            <Text style={styles.emptyDesc}>Move around or try again in a moment.</Text>
          </View>
        )}
      </ScrollView>

      {selectedPeer && (
        <QuickProfileSheet
          peer={selectedPeer}
          onClose={() => setSelectedPeer(null)}
          onMessage={() => handleMessage(selectedPeer)}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#0A0E1A' },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#1C2235',
  },
  title: { fontSize: 22, fontFamily: 'Inter_700Bold', color: '#FFFFFF' },
  statusPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: '#141829',
    borderRadius: 20,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderWidth: 1,
  },
  statusDot: { width: 8, height: 8, borderRadius: 4 },
  pulseDot: { opacity: 0.7 },
  statusText: { fontSize: 12, fontFamily: 'Inter_500Medium' },
  scroll: { flex: 1 },
  scrollContent: { gap: 0 },
  radarSection: {
    alignItems: 'center',
    paddingVertical: 24,
    minHeight: 330,
    justifyContent: 'center',
  },
  radarLoading: { alignItems: 'center', gap: 16 },
  scanningText: { fontSize: 14, fontFamily: 'Inter_400Regular', color: '#8A94A6' },
  listSection: { gap: 0, paddingTop: 8 },
  sectionTitle: {
    fontSize: 13,
    fontFamily: 'Inter_600SemiBold',
    color: '#4A5568',
    textTransform: 'uppercase',
    letterSpacing: 0.8,
    paddingHorizontal: 20,
    paddingVertical: 8,
  },
  emptyState: { alignItems: 'center', gap: 12, paddingVertical: 60 },
  emptyTitle: { fontSize: 18, fontFamily: 'Inter_600SemiBold', color: '#4A5568' },
  emptyDesc: { fontSize: 14, fontFamily: 'Inter_400Regular', color: '#4A5568' },
  sheetOverlay: { ...StyleSheet.absoluteFillObject, zIndex: 100 },
  sheetBackdrop: { ...StyleSheet.absoluteFillObject, backgroundColor: 'rgba(0,0,0,0.65)' },
  sheet: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: '#141829',
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    padding: 24,
    alignItems: 'center',
    gap: 10,
    borderWidth: 1,
    borderColor: '#252D3D',
  },
  sheetHandle: { width: 36, height: 4, borderRadius: 2, backgroundColor: '#252D3D', marginBottom: 8 },
  sheetAvatar: {
    width: 80,
    height: 80,
    borderRadius: 40,
    borderWidth: 3,
    alignItems: 'center',
    justifyContent: 'center',
  },
  sheetInitials: { fontSize: 28, fontFamily: 'Inter_700Bold' },
  sheetVerified: {
    position: 'absolute',
    bottom: 2,
    right: 2,
    backgroundColor: '#0A0E1A',
    borderRadius: 10,
    width: 20,
    height: 20,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1.5,
    borderColor: '#00E5A0',
  },
  sheetName: { fontSize: 20, fontFamily: 'Inter_700Bold', color: '#FFFFFF' },
  sheetUsername: { fontSize: 14, fontFamily: 'Inter_400Regular', color: '#8A94A6' },
  sheetDistRow: { flexDirection: 'row', alignItems: 'center', gap: 5 },
  sheetDist: { fontSize: 13, fontFamily: 'Inter_500Medium', color: '#00E5A0' },
  sheetTransport: { fontSize: 12, fontFamily: 'Inter_400Regular', color: '#4A5568' },
  sheetBio: { fontSize: 14, fontFamily: 'Inter_400Regular', color: '#8A94A6', textAlign: 'center', lineHeight: 20 },
  sheetTags: { flexDirection: 'row', gap: 8, flexWrap: 'wrap', justifyContent: 'center' },
  sheetTag: { backgroundColor: '#1C2235', borderRadius: 8, paddingHorizontal: 10, paddingVertical: 4 },
  sheetTagText: { fontSize: 12, fontFamily: 'Inter_400Regular', color: '#8A94A6' },
  sheetActions: { flexDirection: 'row', gap: 10, marginTop: 8, width: '100%' },
  sheetMessageBtn: {
    flex: 1,
    backgroundColor: '#4F8EF7',
    borderRadius: 12,
    paddingVertical: 14,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  sheetMessageBtnText: { fontSize: 15, fontFamily: 'Inter_600SemiBold', color: '#FFFFFF' },
  sheetProfileBtn: {
    flex: 1,
    backgroundColor: '#1C2235',
    borderRadius: 12,
    paddingVertical: 14,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: '#252D3D',
  },
  sheetProfileBtnText: { fontSize: 15, fontFamily: 'Inter_600SemiBold', color: '#8A94A6' },
});
