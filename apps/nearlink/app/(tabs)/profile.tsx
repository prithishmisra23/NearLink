import React from 'react';
import {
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
import { useAuth } from '@/context/AppContext';
import { formatFingerprint } from '@/services/crypto';

export default function ProfileScreen() {
  const insets = useSafeAreaInsets();
  const topPad = Platform.OS === 'web' ? 67 : insets.top;
  const bottomPad = Platform.OS === 'web' ? 34 : insets.bottom;
  const { user, logout } = useAuth();

  if (!user) return null;

  const initials = user.displayName.split(' ').map((n) => n[0]).join('').substring(0, 2);

  const menuItems = [
    { icon: 'edit-2', label: 'Edit Profile', onPress: () => {} },
    { icon: 'qr-code', label: 'My QR Card', onPress: () => router.push('/qr-card') },
    { icon: 'shield', label: 'Privacy', onPress: () => router.push('/settings/privacy') },
    { icon: 'lock', label: 'Security & Keys', onPress: () => {} },
    { icon: 'bell', label: 'Notifications', onPress: () => {} },
    { icon: 'settings', label: 'Settings', onPress: () => router.push('/settings') },
  ];

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={[styles.content, { paddingTop: topPad + 16, paddingBottom: bottomPad + 90 }]}
      showsVerticalScrollIndicator={false}
    >
      <View style={styles.profileCard}>
        <View style={[styles.avatar, { backgroundColor: user.avatarColor + '22', borderColor: user.avatarColor }]}>
          <Text style={[styles.initials, { color: user.avatarColor }]}>{initials}</Text>
        </View>
        <View style={styles.profileInfo}>
          <View style={styles.nameRow}>
            <Text style={styles.displayName}>{user.displayName}</Text>
            {user.isVerified && (
              <View style={styles.verifiedBadge}>
                <Feather name="check" size={10} color="#00E5A0" />
                <Text style={styles.verifiedText}>Verified</Text>
              </View>
            )}
          </View>
          <Text style={styles.username}>@{user.username}</Text>
          {user.bio ? <Text style={styles.bio}>{user.bio}</Text> : null}
          <View style={styles.tags}>
            {user.tags.map((tag) => (
              <View key={tag} style={styles.tag}>
                <Text style={styles.tagText}>{tag}</Text>
              </View>
            ))}
          </View>
        </View>
        <View style={styles.statsRow}>
          <View style={styles.stat}>
            <Text style={styles.statValue}>{user.reputationScore}</Text>
            <Text style={styles.statLabel}>Reputation</Text>
          </View>
          <View style={styles.statDivider} />
          <View style={styles.stat}>
            <Text style={styles.statValue}>{user.isVerified ? 'Phone' : 'Anonymous'}</Text>
            <Text style={styles.statLabel}>Account</Text>
          </View>
          <View style={styles.statDivider} />
          <View style={styles.stat}>
            <Text style={styles.statValue}>{new Date(user.createdAt).toLocaleDateString('en', { month: 'short', year: '2-digit' })}</Text>
            <Text style={styles.statLabel}>Joined</Text>
          </View>
        </View>
      </View>

      <View style={styles.keyCard}>
        <Text style={styles.keyLabel}>Encryption Key</Text>
        <Text style={styles.keyFingerprint}>{formatFingerprint(user.publicKey.substring(0, 16))}</Text>
        <Text style={styles.keyDesc}>Share this with contacts to verify your identity in person.</Text>
      </View>

      <View style={styles.menu}>
        {menuItems.map((item, i) => (
          <TouchableOpacity
            key={item.label}
            style={[styles.menuItem, i === menuItems.length - 1 && styles.menuItemLast]}
            onPress={item.onPress}
            activeOpacity={0.7}
          >
            <View style={styles.menuIcon}>
              <Feather name={item.icon as any} size={18} color="#4F8EF7" />
            </View>
            <Text style={styles.menuLabel}>{item.label}</Text>
            <Feather name="chevron-right" size={16} color="#4A5568" />
          </TouchableOpacity>
        ))}
      </View>

      <TouchableOpacity style={styles.logoutBtn} onPress={logout} activeOpacity={0.8}>
        <Feather name="log-out" size={18} color="#FF4757" />
        <Text style={styles.logoutText}>Sign Out</Text>
      </TouchableOpacity>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#0A0E1A' },
  content: { paddingHorizontal: 16, gap: 16 },
  profileCard: {
    backgroundColor: '#141829',
    borderRadius: 16,
    padding: 20,
    alignItems: 'center',
    gap: 12,
    borderWidth: 1,
    borderColor: '#252D3D',
  },
  avatar: {
    width: 88,
    height: 88,
    borderRadius: 44,
    borderWidth: 3,
    alignItems: 'center',
    justifyContent: 'center',
  },
  initials: { fontSize: 32, fontFamily: 'Inter_700Bold' },
  profileInfo: { alignItems: 'center', gap: 4, width: '100%' },
  nameRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  displayName: { fontSize: 22, fontFamily: 'Inter_700Bold', color: '#FFFFFF' },
  verifiedBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: '#00E5A022',
    borderRadius: 8,
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderWidth: 1,
    borderColor: '#00E5A044',
  },
  verifiedText: { fontSize: 11, fontFamily: 'Inter_600SemiBold', color: '#00E5A0' },
  username: { fontSize: 14, fontFamily: 'Inter_400Regular', color: '#8A94A6' },
  bio: { fontSize: 14, fontFamily: 'Inter_400Regular', color: '#8A94A6', textAlign: 'center', lineHeight: 20, marginTop: 4 },
  tags: { flexDirection: 'row', flexWrap: 'wrap', gap: 6, justifyContent: 'center', marginTop: 4 },
  tag: { backgroundColor: '#1C2235', borderRadius: 8, paddingHorizontal: 10, paddingVertical: 4 },
  tagText: { fontSize: 12, fontFamily: 'Inter_400Regular', color: '#8A94A6' },
  statsRow: {
    flexDirection: 'row',
    width: '100%',
    backgroundColor: '#1C2235',
    borderRadius: 12,
    padding: 12,
    alignItems: 'center',
  },
  stat: { flex: 1, alignItems: 'center', gap: 2 },
  statValue: { fontSize: 15, fontFamily: 'Inter_700Bold', color: '#FFFFFF' },
  statLabel: { fontSize: 11, fontFamily: 'Inter_400Regular', color: '#8A94A6' },
  statDivider: { width: 1, height: 28, backgroundColor: '#252D3D' },
  keyCard: {
    backgroundColor: '#141829',
    borderRadius: 12,
    padding: 16,
    gap: 6,
    borderWidth: 1,
    borderColor: '#4F8EF722',
  },
  keyLabel: { fontSize: 12, fontFamily: 'Inter_600SemiBold', color: '#8A94A6', textTransform: 'uppercase', letterSpacing: 0.5 },
  keyFingerprint: { fontSize: 16, fontFamily: 'Inter_700Bold', color: '#4F8EF7', fontVariant: ['tabular-nums'] },
  keyDesc: { fontSize: 12, fontFamily: 'Inter_400Regular', color: '#4A5568', lineHeight: 17 },
  menu: { backgroundColor: '#141829', borderRadius: 12, borderWidth: 1, borderColor: '#252D3D', overflow: 'hidden' },
  menuItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 14,
    gap: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#1C2235',
  },
  menuItemLast: { borderBottomWidth: 0 },
  menuIcon: {
    width: 32,
    height: 32,
    borderRadius: 8,
    backgroundColor: '#4F8EF711',
    alignItems: 'center',
    justifyContent: 'center',
  },
  menuLabel: { flex: 1, fontSize: 15, fontFamily: 'Inter_500Medium', color: '#FFFFFF' },
  logoutBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
    backgroundColor: '#141829',
    borderRadius: 12,
    paddingVertical: 14,
    borderWidth: 1,
    borderColor: '#FF475722',
  },
  logoutText: { fontSize: 15, fontFamily: 'Inter_600SemiBold', color: '#FF4757' },
});
