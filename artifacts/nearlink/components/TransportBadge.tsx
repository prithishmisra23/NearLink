import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import type { TransportLayer } from '@/types';
import { getTransportColor } from '@/services/transport';

interface Props {
  transport: TransportLayer;
  hopCount?: number;
  size?: 'sm' | 'md';
}

const LABELS: Record<TransportLayer, string> = {
  bt_direct: 'Bluetooth',
  bt_mesh: 'Mesh',
  wifi_lan: 'WiFi',
  cloud: 'Cloud',
  queued: 'Queued',
};

export default function TransportBadge({ transport, hopCount, size = 'sm' }: Props) {
  const color = getTransportColor(transport);
  const label = hopCount && hopCount > 0
    ? `${LABELS[transport]} (${hopCount} hop${hopCount > 1 ? 's' : ''})`
    : LABELS[transport];

  return (
    <View style={[styles.badge, size === 'md' && styles.badgeMd, { borderColor: color + '66' }]}>
      <View style={[styles.dot, { backgroundColor: color }]} />
      <Text style={[styles.text, size === 'md' && styles.textMd, { color }]}>{label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  badge: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: 6,
    borderWidth: 1,
    paddingHorizontal: 6,
    paddingVertical: 2,
    gap: 4,
    alignSelf: 'flex-start',
  },
  badgeMd: {
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 8,
  },
  dot: {
    width: 6,
    height: 6,
    borderRadius: 3,
  },
  text: {
    fontSize: 10,
    fontFamily: 'Inter_500Medium',
  },
  textMd: {
    fontSize: 13,
  },
});
