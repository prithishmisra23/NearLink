import React from 'react';
import {
  Platform,
  Share,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { router } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Feather } from '@expo/vector-icons';
import QRCode from 'react-native-qrcode-svg';
import MeshBackground from '@/components/MeshBackground';
import { useAuth } from '@/context/AppContext';
import { formatFingerprint } from '@/services/crypto';

export default function QRCardScreen() {
  const insets = useSafeAreaInsets();
  const topPad = Platform.OS === 'web' ? 67 : insets.top;
  const { user } = useAuth();

  if (!user) return null;

  const qrData = JSON.stringify({
    userId: user.id,
    username: user.username,
    publicKeyFingerprint: user.publicKey.substring(0, 16),
    version: 1,
  });

  const fingerprint = formatFingerprint(user.publicKey.substring(0, 16));
  const initials = user.displayName.split(' ').map((n) => n[0]).join('').substring(0, 2);

  async function handleShare() {
    try {
      await Share.share({
        message: `Connect with @${user.username} on NearLink!\nKey: ${fingerprint}`,
        title: 'NearLink Identity Card',
      });
    } catch {}
  }

  return (
    <View style={[styles.container, { paddingTop: topPad }]}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backBtn}>
          <Feather name="arrow-left" size={22} color="#FFFFFF" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>My Identity Card</Text>
        <View style={{ width: 34 }} />
      </View>

      <View style={styles.cardContainer}>
        <View style={styles.card}>
          <MeshBackground dotCount={14} connectionDistance={80} />
          <View style={styles.cardBorder} />

          <View style={[styles.cardAvatar, { backgroundColor: user.avatarColor + '33', borderColor: user.avatarColor }]}>
            <Text style={[styles.cardInitials, { color: user.avatarColor }]}>{initials}</Text>
          </View>

          <QRCode
            value={qrData}
            size={180}
            color="#4F8EF7"
            backgroundColor="transparent"
          />

          <View style={styles.cardInfo}>
            <Text style={styles.cardName}>{user.displayName}</Text>
            <Text style={styles.cardUsername}>@{user.username}</Text>
            {user.isVerified && (
              <View style={styles.verifiedBadge}>
                <Feather name="check-circle" size={13} color="#00E5A0" />
                <Text style={styles.verifiedText}>Phone Verified</Text>
              </View>
            )}
          </View>

          <Text style={styles.cardKey}>{fingerprint}</Text>
          <Text style={styles.scanHint}>Scan to connect with me on NearLink</Text>
        </View>
      </View>

      <TouchableOpacity style={styles.shareBtn} onPress={handleShare}>
        <Feather name="share-2" size={18} color="#FFFFFF" />
        <Text style={styles.shareBtnText}>Share Identity Card</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#0A0E1A' },
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 16, paddingVertical: 10 },
  backBtn: { padding: 4 },
  headerTitle: { fontSize: 17, fontFamily: 'Inter_600SemiBold', color: '#FFFFFF' },
  cardContainer: { flex: 1, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 24 },
  card: {
    width: '100%',
    backgroundColor: '#141829',
    borderRadius: 24,
    padding: 28,
    alignItems: 'center',
    gap: 14,
    overflow: 'hidden',
  },
  cardBorder: {
    position: 'absolute',
    inset: 0,
    borderRadius: 24,
    borderWidth: 1.5,
    borderColor: '#4F8EF7',
    pointerEvents: 'none',
  },
  cardAvatar: {
    width: 60,
    height: 60,
    borderRadius: 30,
    borderWidth: 2.5,
    alignItems: 'center',
    justifyContent: 'center',
  },
  cardInitials: { fontSize: 22, fontFamily: 'Inter_700Bold' },
  cardInfo: { alignItems: 'center', gap: 4 },
  cardName: { fontSize: 20, fontFamily: 'Inter_700Bold', color: '#FFFFFF' },
  cardUsername: { fontSize: 14, fontFamily: 'Inter_400Regular', color: '#8A94A6' },
  verifiedBadge: { flexDirection: 'row', alignItems: 'center', gap: 4, marginTop: 2 },
  verifiedText: { fontSize: 13, fontFamily: 'Inter_500Medium', color: '#00E5A0' },
  cardKey: { fontSize: 13, fontFamily: 'Inter_500Medium', color: '#4A5568', letterSpacing: 1 },
  scanHint: { fontSize: 12, fontFamily: 'Inter_400Regular', color: '#4A5568', textAlign: 'center' },
  shareBtn: {
    margin: 24,
    backgroundColor: '#4F8EF7',
    borderRadius: 14,
    paddingVertical: 15,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
    shadowColor: '#4F8EF7',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.35,
    shadowRadius: 10,
  },
  shareBtnText: { fontSize: 16, fontFamily: 'Inter_700Bold', color: '#FFFFFF' },
});
