import React from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { Feather } from '@expo/vector-icons';
import TransportBadge from './TransportBadge';
import type { DiscoveredPeer } from '@/types';

interface Props {
  peer: DiscoveredPeer;
  onPress: (peer: DiscoveredPeer) => void;
  onMessage: (peer: DiscoveredPeer) => void;
}

export default function PeerCard({ peer, onPress, onMessage }: Props) {
  const initials = peer.displayName.split(' ').map((n) => n[0]).join('').substring(0, 2);
  const distLabel = peer.distanceMeters < 10
    ? `~${Math.round(peer.distanceMeters)}m`
    : peer.distanceMeters < 100
    ? `~${Math.round(peer.distanceMeters / 5) * 5}m`
    : `~${Math.round(peer.distanceMeters / 10) * 10}m`;

  return (
    <TouchableOpacity style={styles.card} onPress={() => onPress(peer)} activeOpacity={0.75}>
      <View style={[styles.avatar, { backgroundColor: peer.avatarColor + '22', borderColor: peer.avatarColor + '55' }]}>
        <Text style={[styles.initials, { color: peer.avatarColor }]}>{initials}</Text>
        {peer.isVerified && (
          <View style={styles.verifiedBadge}>
            <Feather name="check" size={8} color="#00E5A0" />
          </View>
        )}
      </View>
      <View style={styles.info}>
        <View style={styles.nameRow}>
          <Text style={styles.name} numberOfLines={1}>{peer.displayName}</Text>
          <Text style={styles.distance}>{distLabel}</Text>
        </View>
        <Text style={styles.username}>@{peer.username}</Text>
        <Text style={styles.bio} numberOfLines={1}>{peer.bio}</Text>
        <View style={styles.footer}>
          <TransportBadge transport={peer.transport === 'bluetooth' ? 'bt_direct' : 'wifi_lan'} hopCount={peer.hopCount} />
          <View style={styles.tags}>
            {peer.tags.slice(0, 2).map((tag) => (
              <View key={tag} style={styles.tag}>
                <Text style={styles.tagText}>{tag}</Text>
              </View>
            ))}
          </View>
        </View>
      </View>
      <TouchableOpacity style={styles.messageBtn} onPress={() => onMessage(peer)} hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}>
        <Feather name="message-circle" size={20} color="#4F8EF7" />
      </TouchableOpacity>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#141829',
    borderRadius: 12,
    padding: 14,
    marginHorizontal: 16,
    marginVertical: 5,
    borderWidth: 1,
    borderColor: '#252D3D',
    gap: 12,
  },
  avatar: {
    width: 52,
    height: 52,
    borderRadius: 26,
    borderWidth: 2,
    alignItems: 'center',
    justifyContent: 'center',
  },
  initials: {
    fontSize: 18,
    fontFamily: 'Inter_700Bold',
  },
  verifiedBadge: {
    position: 'absolute',
    bottom: 0,
    right: 0,
    backgroundColor: '#0A0E1A',
    borderRadius: 8,
    width: 16,
    height: 16,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: '#00E5A0',
  },
  info: {
    flex: 1,
    gap: 2,
  },
  nameRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  name: {
    fontSize: 15,
    fontFamily: 'Inter_600SemiBold',
    color: '#FFFFFF',
    flex: 1,
  },
  distance: {
    fontSize: 12,
    fontFamily: 'Inter_500Medium',
    color: '#00E5A0',
  },
  username: {
    fontSize: 12,
    fontFamily: 'Inter_400Regular',
    color: '#8A94A6',
  },
  bio: {
    fontSize: 12,
    fontFamily: 'Inter_400Regular',
    color: '#8A94A6',
    marginTop: 2,
  },
  footer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginTop: 6,
    flexWrap: 'wrap',
  },
  tags: {
    flexDirection: 'row',
    gap: 4,
  },
  tag: {
    backgroundColor: '#1C2235',
    borderRadius: 6,
    paddingHorizontal: 6,
    paddingVertical: 2,
  },
  tagText: {
    fontSize: 10,
    fontFamily: 'Inter_400Regular',
    color: '#8A94A6',
  },
  messageBtn: {
    padding: 6,
  },
});
