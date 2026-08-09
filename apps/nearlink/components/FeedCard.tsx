import React, { useState } from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { Feather } from '@expo/vector-icons';
import TransportBadge from './TransportBadge';
import type { FeedPost } from '@/types';

const TYPE_COLORS: Record<FeedPost['type'], string> = {
  post: '#8A94A6',
  opportunity: '#4F8EF7',
  event: '#F59E0B',
  question: '#FFD700',
};

const TYPE_LABELS: Record<FeedPost['type'], string> = {
  post: 'Post',
  opportunity: 'Opportunity',
  event: 'Event',
  question: 'Question',
};

interface Props {
  post: FeedPost;
  onPress?: () => void;
}

function timeAgo(ts: number): string {
  const diff = Date.now() - ts;
  const m = Math.floor(diff / 60000);
  if (m < 1) return 'now';
  if (m < 60) return `${m}m ago`;
  const h = Math.floor(m / 60);
  if (h < 24) return `${h}h ago`;
  return `${Math.floor(h / 24)}d ago`;
}

export default function FeedCard({ post, onPress }: Props) {
  const [liked, setLiked] = useState(false);
  const initials = post.authorDisplayName.split(' ').map((n) => n[0]).join('').substring(0, 2);
  const typeColor = TYPE_COLORS[post.type];

  const distLabel = post.distanceMeters === 0
    ? 'You'
    : post.distanceMeters < 100
    ? `~${Math.round(post.distanceMeters)}m`
    : `~${Math.round(post.distanceMeters / 100) * 100}m`;

  const totalReactions = Object.values(post.reactions).reduce((a, b) => a + b, 0);

  return (
    <TouchableOpacity style={styles.card} onPress={onPress} activeOpacity={0.88}>
      <View style={styles.header}>
        <View style={[styles.avatar, { backgroundColor: post.authorAvatarColor + '22', borderColor: post.authorAvatarColor + '55' }]}>
          <Text style={[styles.initials, { color: post.authorAvatarColor }]}>{initials}</Text>
        </View>
        <View style={styles.authorInfo}>
          <Text style={styles.authorName}>{post.authorDisplayName}</Text>
          <View style={styles.metaRow}>
            <Text style={styles.meta}>{distLabel}</Text>
            <Text style={styles.metaDot}>•</Text>
            <Text style={styles.meta}>{timeAgo(post.createdAt)}</Text>
          </View>
        </View>
        <View style={[styles.typeBadge, { borderColor: typeColor + '66' }]}>
          <Text style={[styles.typeLabel, { color: typeColor }]}>{TYPE_LABELS[post.type]}</Text>
        </View>
      </View>

      {post.title && (
        <Text style={styles.title} numberOfLines={2}>{post.title}</Text>
      )}
      <Text style={styles.content} numberOfLines={3}>{post.content}</Text>

      {post.tags.length > 0 && (
        <View style={styles.tags}>
          {post.tags.map((tag) => (
            <View key={tag} style={styles.tag}>
              <Text style={styles.tagText}>#{tag}</Text>
            </View>
          ))}
        </View>
      )}

      <View style={styles.footer}>
        <TransportBadge transport={post.transportUsed} />
        <View style={styles.footerRight}>
          <TouchableOpacity
            style={styles.action}
            onPress={() => setLiked((v) => !v)}
          >
            <Feather
              name={liked ? 'heart' : 'heart'}
              size={15}
              color={liked ? '#FF4757' : '#8A94A6'}
            />
            <Text style={styles.actionText}>{totalReactions + (liked ? 1 : 0)}</Text>
          </TouchableOpacity>
          <View style={styles.action}>
            <Feather name="message-square" size={15} color="#8A94A6" />
            <Text style={styles.actionText}>{post.commentCount}</Text>
          </View>
        </View>
      </View>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: '#141829',
    borderRadius: 12,
    padding: 16,
    marginHorizontal: 16,
    marginVertical: 5,
    borderWidth: 1,
    borderColor: '#252D3D',
    gap: 10,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  avatar: {
    width: 38,
    height: 38,
    borderRadius: 19,
    borderWidth: 1.5,
    alignItems: 'center',
    justifyContent: 'center',
  },
  initials: {
    fontSize: 13,
    fontFamily: 'Inter_700Bold',
  },
  authorInfo: {
    flex: 1,
    gap: 1,
  },
  authorName: {
    fontSize: 14,
    fontFamily: 'Inter_600SemiBold',
    color: '#FFFFFF',
  },
  metaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
  },
  meta: {
    fontSize: 11,
    fontFamily: 'Inter_400Regular',
    color: '#8A94A6',
  },
  metaDot: {
    fontSize: 11,
    color: '#4A5568',
  },
  typeBadge: {
    borderWidth: 1,
    borderRadius: 6,
    paddingHorizontal: 8,
    paddingVertical: 3,
  },
  typeLabel: {
    fontSize: 11,
    fontFamily: 'Inter_600SemiBold',
  },
  title: {
    fontSize: 16,
    fontFamily: 'Inter_700Bold',
    color: '#FFFFFF',
    lineHeight: 22,
  },
  content: {
    fontSize: 14,
    fontFamily: 'Inter_400Regular',
    color: '#8A94A6',
    lineHeight: 20,
  },
  tags: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
  },
  tag: {
    backgroundColor: '#1C2235',
    borderRadius: 6,
    paddingHorizontal: 8,
    paddingVertical: 3,
  },
  tagText: {
    fontSize: 11,
    fontFamily: 'Inter_400Regular',
    color: '#4F8EF7',
  },
  footer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 2,
  },
  footerRight: {
    flexDirection: 'row',
    gap: 14,
  },
  action: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
  },
  actionText: {
    fontSize: 13,
    fontFamily: 'Inter_400Regular',
    color: '#8A94A6',
  },
});
