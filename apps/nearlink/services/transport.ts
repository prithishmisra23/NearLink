import type { TransportLayer, TransportStatus } from '@/types';

let currentStatus: TransportStatus = {
  bluetooth: 'scanning',
  wifi: 'active',
  cloud: 'connected',
  queuedMessages: 0,
};

let statusListeners: Array<(status: TransportStatus) => void> = [];

export function getTransportStatus(): TransportStatus {
  return { ...currentStatus };
}

export function subscribeToStatus(cb: (status: TransportStatus) => void): () => void {
  statusListeners.push(cb);
  return () => {
    statusListeners = statusListeners.filter((l) => l !== cb);
  };
}

function emitStatus(): void {
  const snapshot = { ...currentStatus };
  statusListeners.forEach((l) => l(snapshot));
}

export function setBluetoothStatus(status: TransportStatus['bluetooth']): void {
  currentStatus = { ...currentStatus, bluetooth: status };
  emitStatus();
}

export function setCloudStatus(status: TransportStatus['cloud']): void {
  currentStatus = { ...currentStatus, cloud: status };
  emitStatus();
}

export function pickTransport(): TransportLayer {
  const roll = Math.random();
  if (roll < 0.3) return 'bt_direct';
  if (roll < 0.5) return 'bt_mesh';
  if (roll < 0.65) return 'wifi_lan';
  return 'cloud';
}

export function getTransportDisplayLabel(status: TransportStatus): string {
  const parts: string[] = [];
  if (status.bluetooth !== 'disabled') parts.push('Bluetooth');
  if (status.wifi !== 'disabled') parts.push('WiFi');
  if (status.cloud === 'connected') parts.push('Online');

  if (parts.length === 0) return 'Offline — Mesh Active';
  if (parts.length === 1 && parts[0] === 'Bluetooth') return 'Bluetooth Only';
  return parts.join(' + ');
}

export function getTransportIcon(transport: TransportLayer): string {
  switch (transport) {
    case 'bt_direct': return '🔵';
    case 'bt_mesh': return '🕸️';
    case 'wifi_lan': return '🟢';
    case 'cloud': return '☁️';
    case 'queued': return '📶';
    default: return '•';
  }
}

export function getTransportColor(transport: TransportLayer): string {
  switch (transport) {
    case 'bt_direct': return '#4F8EF7';
    case 'bt_mesh': return '#F59E0B';
    case 'wifi_lan': return '#00E5A0';
    case 'cloud': return '#A78BFA';
    case 'queued': return '#8A94A6';
    default: return '#8A94A6';
  }
}

export function simulateDelivery(
  onStatus: (status: 'sent' | 'delivered' | 'read') => void,
): void {
  setTimeout(() => onStatus('sent'), 400 + Math.random() * 300);
  setTimeout(() => onStatus('delivered'), 1200 + Math.random() * 800);
  setTimeout(() => onStatus('read'), 3000 + Math.random() * 5000);
}
