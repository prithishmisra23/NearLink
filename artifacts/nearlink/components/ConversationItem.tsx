import React from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import type { Conversation, DiscoveredPeer } from '@/types';

interface Props {
  conversation: Conversation;
  peer: { displayName: string; avatarColor: string; username: string } | undefined;
  isNearby: boolean;
  onPress: () => void;
}

function timeAgo(ts: number): string {
  const diff = Date.now() - ts;
  const m = Math.floor(diff / 60000);
  if (m < 1) return 'now';
  if (m < 60) return `${m}m`;
  const h = Math.floor(m / 60);
  if (h < 24) return `${h}h`;
  return `${Math.floor(h / 24)}d`;
}

export default function ConversationItem({ conversation, peer, isNearby, onPress }: Props) {
  const displayName = peer?.displayName ?? conversation.name ?? 'Unknown';
  const initials = displayName.split(' ').map((n) => n[0]).join('').substring(0, 2);
  const color = peer?.avatarColor ?? '#4F8EF7';
  const hasUnread = conversation.unreadCount > 0;

  return (
    <TouchableOpacity
      style={[styles.item, isNearby && styles.itemNearby]}
      onPress={onPress}
      activeOpacity={0.75}
    >
      {isNearby && <View style={styles.nearbyBar} />}
      <View style={[styles.avatar, { backgroundColor: color + '22', borderColor: color + '55' }]}>
        <Text style={[styles.initials, { color }]}>{initials}</Text>
        {isNearby && <View style={styles.onlineDot} />}
      </View>
      <View style={styles.content}>
        <View style={styles.topRow}>
          <Text style={[styles.name, hasUnread && styles.nameUnread]} numberOfLines={1}>
            {displayName}
          </Text>
          {conversation.lastMessageAt && (
            <Text style={styles.time}>{timeAgo(conversation.lastMessageAt)}</Text>
          )}
        </View>
        <View style={styles.bottomRow}>
          <Text style={[styles.preview, hasUnread && styles.previewUnread]} numberOfLines={1}>
            {conversation.lastMessagePreview || 'Start a conversation'}
          </Text>
          {hasUnread && (
            <View style={styles.badge}>
              <Text style={styles.badgeText}>
                {conversation.unreadCount > 9 ? '9+' : conversation.unreadCount}
              </Text>
            </View>
          )}
        </View>
      </View>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  item: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 14,
    gap: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#1C2235',
  },
  itemNearby: {
    backgroundColor: '#141829',
  },
  nearbyBar: {
    position: 'absolute',
    left: 0,
    top: 8,
    bottom: 8,
    width: 2,
    backgroundColor: '#4F8EF7',
    borderRadius: 1,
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
  onlineDot: {
    position: 'absolute',
    bottom: 2,
    right: 2,
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: '#00E5A0',
    borderWidth: 2,
    borderColor: '#0A0E1A',
  },
  content: {
    flex: 1,
    gap: 4,
  },
  topRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  name: {
    flex: 1,
    fontSize: 16,
    fontFamily: 'Inter_500Medium',
    color: '#FFFFFF',
  },
  nameUnread: {
    fontFamily: 'Inter_700Bold',
  },
  time: {
    fontSize: 12,
    fontFamily: 'Inter_400Regular',
    color: '#8A94A6',
  },
  bottomRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  preview: {
    flex: 1,
    fontSize: 14,
    fontFamily: 'Inter_400Regular',
    color: '#8A94A6',
  },
  previewUnread: {
    color: '#FFFFFF',
    fontFamily: 'Inter_500Medium',
  },
  badge: {
    backgroundColor: '#4F8EF7',
    borderRadius: 10,
    minWidth: 20,
    height: 20,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 5,
  },
  badgeText: {
    fontSize: 11,
    fontFamily: 'Inter_700Bold',
    color: '#FFFFFF',
  },
});
