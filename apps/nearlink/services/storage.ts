import AsyncStorage from '@react-native-async-storage/async-storage';
import type { User, Conversation, Message, FeedPost, Settings, DeviceKeys } from '@/types';

const KEYS = {
  USER: '@nearlink_user',
  KEYS: '@nearlink_device_keys',
  CONVERSATIONS: '@nearlink_conversations',
  MESSAGES_PREFIX: '@nearlink_messages_',
  POSTS: '@nearlink_feed_posts',
  SETTINGS: '@nearlink_settings',
} as const;

export async function saveUser(user: User): Promise<void> {
  await AsyncStorage.setItem(KEYS.USER, JSON.stringify(user));
}

export async function loadUser(): Promise<User | null> {
  const raw = await AsyncStorage.getItem(KEYS.USER);
  if (!raw) return null;
  try { return JSON.parse(raw) as User; } catch { return null; }
}

export async function clearUser(): Promise<void> {
  await AsyncStorage.multiRemove([KEYS.USER, KEYS.KEYS, KEYS.CONVERSATIONS, KEYS.POSTS]);
}

export async function saveDeviceKeys(keys: DeviceKeys): Promise<void> {
  await AsyncStorage.setItem(KEYS.KEYS, JSON.stringify(keys));
}

export async function loadDeviceKeys(): Promise<DeviceKeys | null> {
  const raw = await AsyncStorage.getItem(KEYS.KEYS);
  if (!raw) return null;
  try { return JSON.parse(raw) as DeviceKeys; } catch { return null; }
}

export async function saveConversations(conversations: Conversation[]): Promise<void> {
  await AsyncStorage.setItem(KEYS.CONVERSATIONS, JSON.stringify(conversations));
}

export async function loadConversations(): Promise<Conversation[]> {
  const raw = await AsyncStorage.getItem(KEYS.CONVERSATIONS);
  if (!raw) return [];
  try { return JSON.parse(raw) as Conversation[]; } catch { return []; }
}

export async function saveMessages(conversationId: string, messages: Message[]): Promise<void> {
  await AsyncStorage.setItem(KEYS.MESSAGES_PREFIX + conversationId, JSON.stringify(messages));
}

export async function loadMessages(conversationId: string): Promise<Message[]> {
  const raw = await AsyncStorage.getItem(KEYS.MESSAGES_PREFIX + conversationId);
  if (!raw) return [];
  try { return JSON.parse(raw) as Message[]; } catch { return []; }
}

export async function savePosts(posts: FeedPost[]): Promise<void> {
  await AsyncStorage.setItem(KEYS.POSTS, JSON.stringify(posts));
}

export async function loadPosts(): Promise<FeedPost[]> {
  const raw = await AsyncStorage.getItem(KEYS.POSTS);
  if (!raw) return [];
  try { return JSON.parse(raw) as FeedPost[]; } catch { return []; }
}

export async function saveSettings(settings: Settings): Promise<void> {
  await AsyncStorage.setItem(KEYS.SETTINGS, JSON.stringify(settings));
}

export async function loadSettings(): Promise<Settings | null> {
  const raw = await AsyncStorage.getItem(KEYS.SETTINGS);
  if (!raw) return null;
  try { return JSON.parse(raw) as Settings; } catch { return null; }
}
