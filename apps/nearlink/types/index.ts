export type TransportLayer = 'bt_direct' | 'bt_mesh' | 'wifi_lan' | 'cloud' | 'queued';
export type MessageType = 'text' | 'image' | 'audio' | 'file' | 'system';
export type MessageStatus = 'sending' | 'sent' | 'delivered' | 'read' | 'failed' | 'queued';
export type PermissionLevel = 'open' | 'request' | 'private';
export type PostType = 'post' | 'opportunity' | 'event' | 'question';
export type TransportDisplayStatus = 'bt_only' | 'bt_wifi' | 'bt_wifi_cloud' | 'offline';

export interface User {
  id: string;
  username: string;
  displayName: string;
  bio: string;
  avatarColor: string;
  isVerified: boolean;
  tags: string[];
  permissionLevel: PermissionLevel;
  isDiscoverable: boolean;
  publicKey: string;
  signingKey: string;
  reputationScore: number;
  createdAt: number;
}

export interface DiscoveredPeer {
  userId: string;
  username: string;
  displayName: string;
  bio: string;
  avatarColor: string;
  isVerified: boolean;
  tags: string[];
  distanceMeters: number;
  transport: 'bluetooth' | 'wifi_lan';
  hopCount: number;
  rssi: number;
  lastSeen: number;
  publicKeyFingerprint: string;
  permissionLevel: PermissionLevel;
}

export interface Message {
  id: string;
  conversationId: string;
  senderId: string;
  type: MessageType;
  content: string;
  encryptedContent?: string;
  nonce?: string;
  replyToId?: string;
  reactions: Record<string, string[]>;
  transportUsed: TransportLayer;
  deliveryStatus: MessageStatus;
  hopCount?: number;
  isDeleted: boolean;
  expiresAt?: number;
  createdAt: number;
}

export interface Conversation {
  id: string;
  type: 'direct' | 'group';
  name?: string;
  participantIds: string[];
  lastMessageAt?: number;
  lastMessagePreview: string;
  unreadCount: number;
  isMuted: boolean;
  isArchived: boolean;
  disappearingTimer?: number;
  createdAt: number;
}

export interface FeedPost {
  id: string;
  authorId: string;
  authorUsername: string;
  authorDisplayName: string;
  authorAvatarColor: string;
  type: PostType;
  title?: string;
  content: string;
  tags: string[];
  radiusMeters: number;
  distanceMeters: number;
  reactions: Record<string, number>;
  commentCount: number;
  transportUsed: TransportLayer;
  createdAt: number;
  expiresAt?: number;
}

export interface TransportStatus {
  bluetooth: 'active' | 'scanning' | 'disabled';
  wifi: 'active' | 'disabled';
  cloud: 'connected' | 'disconnected';
  queuedMessages: number;
}

export interface DeviceKeys {
  publicKey: string;
  privateKey: string;
  signingPublicKey: string;
  signingPrivateKey: string;
  fingerprint: string;
}

export interface Settings {
  isDiscoverable: boolean;
  permissionLevel: PermissionLevel;
  stealthMode: boolean;
  relayEnabled: boolean;
  showDistanceAccuracy: 'exact' | 'approximate' | 'hidden';
  notificationsEnabled: boolean;
  bluetoothEnabled: boolean;
}
