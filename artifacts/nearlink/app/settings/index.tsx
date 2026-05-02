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

interface SettingItem {
  icon: string;
  label: string;
  subtitle?: string;
  onPress: () => void;
  danger?: boolean;
}

interface SettingSection {
  title: string;
  items: SettingItem[];
}

export default function SettingsScreen() {
  const insets = useSafeAreaInsets();
  const topPad = Platform.OS === 'web' ? 67 : insets.top;

  const sections: SettingSection[] = [
    {
      title: 'Account',
      items: [
        { icon: 'phone', label: 'Phone Verification', subtitle: 'Add verified badge to your profile', onPress: () => {} },
        { icon: 'at-sign', label: 'Change Username', subtitle: 'One change per 30 days', onPress: () => {} },
      ],
    },
    {
      title: 'Privacy & Security',
      items: [
        { icon: 'eye', label: 'Privacy', subtitle: 'Discoverability, permissions', onPress: () => router.push('/settings/privacy') },
        { icon: 'lock', label: 'Security & Keys', subtitle: 'E2EE keys, PIN, biometric', onPress: () => {} },
        { icon: 'shield-off', label: 'Blocked Users', onPress: () => {} },
      ],
    },
    {
      title: 'Connectivity',
      items: [
        { icon: 'radio', label: 'Mesh & Bluetooth', subtitle: 'Relay mode, scan preferences', onPress: () => {} },
        { icon: 'wifi', label: 'Wi-Fi LAN', subtitle: 'Local network messaging', onPress: () => {} },
      ],
    },
    {
      title: 'Notifications',
      items: [
        { icon: 'bell', label: 'Notifications', subtitle: 'Messages, connections, feed', onPress: () => {} },
      ],
    },
    {
      title: 'Data',
      items: [
        { icon: 'trash-2', label: 'Clear Cache', subtitle: 'Frees up device storage', onPress: () => {} },
        { icon: 'download', label: 'Export My Data', onPress: () => {} },
      ],
    },
    {
      title: 'About',
      items: [
        { icon: 'info', label: 'About NearLink', subtitle: 'Version 1.0.0', onPress: () => {} },
        { icon: 'file-text', label: 'Privacy Policy', onPress: () => {} },
        { icon: 'github', label: 'Open Source', onPress: () => {} },
      ],
    },
    {
      title: 'Danger Zone',
      items: [
        { icon: 'user-x', label: 'Delete Account', subtitle: 'Permanently delete your account and all data', onPress: () => {}, danger: true },
      ],
    },
  ];

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={[styles.content, { paddingTop: topPad + 8 }]}
      showsVerticalScrollIndicator={false}
    >
      <View style={styles.topBar}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backBtn}>
          <Feather name="arrow-left" size={22} color="#FFFFFF" />
        </TouchableOpacity>
        <Text style={styles.title}>Settings</Text>
        <View style={{ width: 34 }} />
      </View>

      {sections.map((section) => (
        <View key={section.title} style={styles.section}>
          <Text style={styles.sectionTitle}>{section.title}</Text>
          <View style={styles.sectionCard}>
            {section.items.map((item, i) => (
              <TouchableOpacity
                key={item.label}
                style={[styles.item, i < section.items.length - 1 && styles.itemBorder]}
                onPress={item.onPress}
                activeOpacity={0.7}
              >
                <View style={[styles.iconBox, item.danger && styles.iconBoxDanger]}>
                  <Feather name={item.icon as any} size={17} color={item.danger ? '#FF4757' : '#4F8EF7'} />
                </View>
                <View style={styles.itemInfo}>
                  <Text style={[styles.itemLabel, item.danger && styles.itemLabelDanger]}>{item.label}</Text>
                  {item.subtitle && <Text style={styles.itemSubtitle}>{item.subtitle}</Text>}
                </View>
                <Feather name="chevron-right" size={16} color="#4A5568" />
              </TouchableOpacity>
            ))}
          </View>
        </View>
      ))}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#0A0E1A' },
  content: { paddingHorizontal: 16, paddingBottom: 40, gap: 8 },
  topBar: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingVertical: 8, marginBottom: 8 },
  backBtn: { padding: 6 },
  title: { fontSize: 20, fontFamily: 'Inter_700Bold', color: '#FFFFFF' },
  section: { gap: 6 },
  sectionTitle: { fontSize: 12, fontFamily: 'Inter_600SemiBold', color: '#8A94A6', textTransform: 'uppercase', letterSpacing: 0.8, paddingHorizontal: 4 },
  sectionCard: { backgroundColor: '#141829', borderRadius: 12, borderWidth: 1, borderColor: '#252D3D', overflow: 'hidden' },
  item: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 16, paddingVertical: 14, gap: 12 },
  itemBorder: { borderBottomWidth: 1, borderBottomColor: '#1C2235' },
  iconBox: { width: 34, height: 34, borderRadius: 9, backgroundColor: '#4F8EF711', alignItems: 'center', justifyContent: 'center' },
  iconBoxDanger: { backgroundColor: '#FF475711' },
  itemInfo: { flex: 1 },
  itemLabel: { fontSize: 15, fontFamily: 'Inter_500Medium', color: '#FFFFFF' },
  itemLabelDanger: { color: '#FF4757' },
  itemSubtitle: { fontSize: 12, fontFamily: 'Inter_400Regular', color: '#8A94A6', marginTop: 1 },
});
