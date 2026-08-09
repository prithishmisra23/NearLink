import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import type {
  Conversation,
  DeviceKeys,
  DiscoveredPeer,
  FeedPost,
  Message,
  MessageStatus,
  PostType,
  Settings,
  TransportLayer,
  TransportStatus,
  User,
} from '@/types';
import { generateKeys } from '@/services/crypto';
import {
  clearUser,
  loadConversations,
  loadDeviceKeys,
  loadMessages,
  loadPosts,
  loadSettings,
  loadUser,
  saveConversations,
  saveDeviceKeys,
  savePosts,
  saveSettings,
  saveUser,
} from '@/services/storage';
import { pickTransport, simulateDelivery } from '@/services/transport';

function uid(): string {
  return Date.now().toString(36) + Math.random().toString(36).substring(2, 9);
}

const AVATAR_COLORS = [
  '#4F8EF7', '#00E5A0', '#A78BFA', '#F59E0B',
  '#FF4757', '#FF6B9D', '#54C8E8', '#FFD700',
];

const MOCK_PEERS: DiscoveredPeer[] = [
  {
    userId: 'peer_arjun',
    username: 'arjun_cse',
    displayName: 'Arjun Sharma',
    bio: '3rd year CSE. Building a fintech startup. Looking for co-founders.',
    avatarColor: '#4F8EF7',
    isVerified: true,
    tags: ['Startup', 'Technology', 'Finance'],
    distanceMeters: 8,
    transport: 'bluetooth',
    hopCount: 0,
    rssi: -52,
    lastSeen: Date.now(),
    publicKeyFingerprint: 'A1B2:C3D4:E5F6:0718',
    permissionLevel: 'open',
  },
  {
    userId: 'peer_priya',
    username: 'priya_design',
    displayName: 'Priya Nair',
    bio: 'Product designer at a stealth startup. Into design systems & coffee.',
    avatarColor: '#FF6B9D',
    isVerified: false,
    tags: ['Design', 'Technology', 'Art'],
    distanceMeters: 23,
    transport: 'bluetooth',
    hopCount: 0,
    rssi: -64,
    lastSeen: Date.now(),
    publicKeyFingerprint: 'B2C3:D4E5:F6A1:1827',
    permissionLevel: 'request',
  },
  {
    userId: 'peer_kaito',
    username: 'kaito_dev',
    displayName: 'Kaito Mura',
    bio: 'Full-stack engineer. Open source contributor. Building in public.',
    avatarColor: '#00E5A0',
    isVerified: true,
    tags: ['Technology', 'Startup'],
    distanceMeters: 47,
    transport: 'bluetooth',
    hopCount: 0,
    rssi: -72,
    lastSeen: Date.now(),
    publicKeyFingerprint: 'C3D4:E5F6:0718:A1B2',
    permissionLevel: 'open',
  },
  {
    userId: 'peer_meera',
    username: 'meera_music',
    displayName: 'Meera Krishnan',
    bio: 'Indie musician & audio engineer. Looking for bandmates.',
    avatarColor: '#A78BFA',
    isVerified: false,
    tags: ['Music', 'Art'],
    distanceMeters: 85,
    transport: 'wifi_lan',
    hopCount: 1,
    rssi: -79,
    lastSeen: Date.now(),
    publicKeyFingerprint: 'D4E5:F6A1:1827:B2C3',
    permissionLevel: 'request',
  },
  {
    userId: 'peer_raj',
    username: 'raj_fitness',
    displayName: 'Raj Patel',
    bio: 'Personal trainer. Sports enthusiast. Diet & fitness coach.',
    avatarColor: '#F59E0B',
    isVerified: true,
    tags: ['Sports', 'Healthcare'],
    distanceMeters: 112,
    transport: 'bluetooth',
    hopCount: 2,
    rssi: -85,
    lastSeen: Date.now(),
    publicKeyFingerprint: 'E5F6:0718:A1B2:C3D4',
    permissionLevel: 'open',
  },
  {
    userId: 'peer_ana',
    username: 'ana_travel',
    displayName: 'Ana García',
    bio: 'Travel photographer. Currently exploring India. Always moving.',
    avatarColor: '#54C8E8',
    isVerified: false,
    tags: ['Travel', 'Art', 'Food'],
    distanceMeters: 68,
    transport: 'wifi_lan',
    hopCount: 0,
    rssi: -69,
    lastSeen: Date.now(),
    publicKeyFingerprint: 'F6A1:1827:B2C3:D4E5',
    permissionLevel: 'request',
  },
];

const MOCK_POSTS: Omit<FeedPost, 'id' | 'createdAt'>[] = [
  {
    authorId: 'peer_arjun',
    authorUsername: 'arjun_cse',
    authorDisplayName: 'Arjun Sharma',
    authorAvatarColor: '#4F8EF7',
    type: 'opportunity',
    title: 'Looking for co-founder — fintech startup',
    content: 'We\'re building the next-gen payment infrastructure for tier-2 and tier-3 cities. Need a backend engineer with distributed systems experience. Equity + seed funding already secured.',
    tags: ['Startup', 'Finance', 'Technology'],
    radiusMeters: 1000,
    distanceMeters: 8,
    reactions: { '🔥': 12, '👏': 4 },
    commentCount: 3,
    transportUsed: 'bt_direct',
  },
  {
    authorId: 'peer_meera',
    authorUsername: 'meera_music',
    authorDisplayName: 'Meera Krishnan',
    authorAvatarColor: '#A78BFA',
    type: 'event',
    title: 'Open mic night this Friday',
    content: 'Hosting a chill open mic session at Studio 7. All genres welcome. BYO instrument or just come and listen. 6 PM onwards, free entry.',
    tags: ['Music', 'Art'],
    radiusMeters: 5000,
    distanceMeters: 85,
    reactions: { '🎵': 24, '❤️': 8 },
    commentCount: 11,
    transportUsed: 'wifi_lan',
  },
  {
    authorId: 'peer_priya',
    authorUsername: 'priya_design',
    authorDisplayName: 'Priya Nair',
    authorAvatarColor: '#FF6B9D',
    type: 'question',
    title: 'Best third wave coffee spots nearby?',
    content: 'New to this neighborhood. Looking for a place with good pour-overs and reliable WiFi. Bonus points if they have quiet corners for deep work.',
    tags: ['Food'],
    radiusMeters: 1000,
    distanceMeters: 23,
    reactions: { '☕': 18, '💯': 6 },
    commentCount: 7,
    transportUsed: 'bt_direct',
  },
  {
    authorId: 'peer_kaito',
    authorUsername: 'kaito_dev',
    authorDisplayName: 'Kaito Mura',
    authorAvatarColor: '#00E5A0',
    type: 'post',
    title: 'Just shipped NearMesh — open source BLE routing library',
    content: 'After 6 months of late nights, NearMesh is finally open source. A Bluetooth mesh routing library that works without the internet. 500-meter range, 7-hop relay. Stars appreciated 🌟',
    tags: ['Technology', 'Startup'],
    radiusMeters: 5000,
    distanceMeters: 47,
    reactions: { '🚀': 31, '🔥': 15, '👏': 9 },
    commentCount: 14,
    transportUsed: 'bt_mesh',
  },
];

const MOCK_CONVERSATIONS: Conversation[] = [
  {
    id: 'conv_arjun',
    type: 'direct',
    participantIds: ['self', 'peer_arjun'],
    lastMessageAt: Date.now() - 1000 * 60 * 5,
    lastMessagePreview: 'New message',
    unreadCount: 2,
    isMuted: false,
    isArchived: false,
    createdAt: Date.now() - 1000 * 60 * 60,
  },
  {
    id: 'conv_priya',
    type: 'direct',
    participantIds: ['self', 'peer_priya'],
    lastMessageAt: Date.now() - 1000 * 60 * 30,
    lastMessagePreview: 'New message',
    unreadCount: 0,
    isMuted: false,
    isArchived: false,
    createdAt: Date.now() - 1000 * 60 * 90,
  },
];

const MOCK_MESSAGES: Record<string, Message[]> = {
  conv_arjun: [
    {
      id: 'msg_1',
      conversationId: 'conv_arjun',
      senderId: 'peer_arjun',
      type: 'text',
      content: 'Hey! Saw you on NearLink. Are you also in tech?',
      reactions: {},
      transportUsed: 'bt_direct',
      deliveryStatus: 'read',
      isDeleted: false,
      createdAt: Date.now() - 1000 * 60 * 60,
    },
    {
      id: 'msg_2',
      conversationId: 'conv_arjun',
      senderId: 'self',
      type: 'text',
      content: 'Yeah! Working on some distributed systems stuff. What are you building?',
      reactions: {},
      transportUsed: 'bt_direct',
      deliveryStatus: 'read',
      isDeleted: false,
      createdAt: Date.now() - 1000 * 60 * 55,
    },
    {
      id: 'msg_3',
      conversationId: 'conv_arjun',
      senderId: 'peer_arjun',
      type: 'text',
      content: 'Fintech infrastructure for rural payments. We just closed our seed round!',
      reactions: { '🔥': ['self'] },
      transportUsed: 'bt_direct',
      deliveryStatus: 'read',
      isDeleted: false,
      createdAt: Date.now() - 1000 * 60 * 50,
    },
    {
      id: 'msg_4',
      conversationId: 'conv_arjun',
      senderId: 'peer_arjun',
      type: 'text',
      content: 'Would love to chat more. Coffee tomorrow?',
      reactions: {},
      transportUsed: 'bt_direct',
      deliveryStatus: 'delivered',
      isDeleted: false,
      createdAt: Date.now() - 1000 * 60 * 5,
    },
  ],
  conv_priya: [
    {
      id: 'msg_p1',
      conversationId: 'conv_priya',
      senderId: 'self',
      type: 'text',
      content: 'Hi Priya! Love your feed post about design systems.',
      reactions: {},
      transportUsed: 'wifi_lan',
      deliveryStatus: 'read',
      isDeleted: false,
      createdAt: Date.now() - 1000 * 60 * 90,
    },
    {
      id: 'msg_p2',
      conversationId: 'conv_priya',
      senderId: 'peer_priya',
      type: 'text',
      content: 'Thanks! Are you a designer too? Always good to connect with people who care about this stuff.',
      reactions: {},
      transportUsed: 'wifi_lan',
      deliveryStatus: 'read',
      isDeleted: false,
      createdAt: Date.now() - 1000 * 60 * 85,
    },
    {
      id: 'msg_p3',
      conversationId: 'conv_priya',
      senderId: 'self',
      type: 'text',
      content: 'Engineer who cares too much about UX 😄 Let\'s swap notes sometime.',
      reactions: {},
      transportUsed: 'wifi_lan',
      deliveryStatus: 'read',
      isDeleted: false,
      createdAt: Date.now() - 1000 * 60 * 30,
    },
  ],
};

interface AuthState {
  user: User | null;
  deviceKeys: DeviceKeys | null;
  isAuthenticated: boolean;
  isLoading: boolean;
}

interface NearbyState {
  peers: DiscoveredPeer[];
  isScanning: boolean;
  transportStatus: TransportStatus;
}

interface AppContextValue {
  auth: AuthState;
  nearby: NearbyState;
  conversations: Conversation[];
  messages: Record<string, Message[]>;
  posts: FeedPost[];
  settings: Settings;
  login: (user: Partial<User>, isVerified?: boolean) => Promise<void>;
  logout: () => Promise<void>;
  updateProfile: (updates: Partial<User>) => Promise<void>;
  sendMessage: (conversationId: string, content: string) => Promise<void>;
  createConversation: (peer: DiscoveredPeer) => Conversation;
  markRead: (conversationId: string) => void;
  createPost: (data: { type: PostType; title?: string; content: string; tags: string[] }) => Promise<void>;
  updateSettings: (updates: Partial<Settings>) => Promise<void>;
  getPeerById: (userId: string) => DiscoveredPeer | undefined;
}

const AppContext = createContext<AppContextValue | null>(null);

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [auth, setAuth] = useState<AuthState>({
    user: null,
    deviceKeys: null,
    isAuthenticated: false,
    isLoading: true,
  });
  const [nearby, setNearby] = useState<NearbyState>({
    peers: [],
    isScanning: false,
    transportStatus: {
      bluetooth: 'scanning',
      wifi: 'active',
      cloud: 'connected',
      queuedMessages: 0,
    },
  });
  const [conversations, setConversations] = useState<Conversation[]>([]);
  const [messages, setMessages] = useState<Record<string, Message[]>>({});
  const [posts, setPosts] = useState<FeedPost[]>([]);
  const [settings, setSettings] = useState<Settings>({
    isDiscoverable: true,
    permissionLevel: 'request',
    stealthMode: false,
    relayEnabled: true,
    showDistanceAccuracy: 'approximate',
    notificationsEnabled: true,
    bluetoothEnabled: true,
  });

  const scanIntervalRef = useRef<ReturnType<typeof setInterval> | null>(null);

  useEffect(() => {
    (async () => {
      try {
        const [storedUser, storedKeys, storedConvs, storedSettings] = await Promise.all([
          loadUser(),
          loadDeviceKeys(),
          loadConversations(),
          loadSettings(),
        ]);
        if (storedUser && storedKeys) {
          const storedPosts = await loadPosts();
          const msgMap: Record<string, Message[]> = {};
          for (const conv of storedConvs) {
            msgMap[conv.id] = await loadMessages(conv.id);
          }
          setAuth({ user: storedUser, deviceKeys: storedKeys, isAuthenticated: true, isLoading: false });
          setConversations(storedConvs.length > 0 ? storedConvs : MOCK_CONVERSATIONS);
          setMessages(Object.keys(msgMap).length > 0 ? msgMap : MOCK_MESSAGES);
          setPosts(storedPosts.length > 0 ? storedPosts : MOCK_POSTS.map((p, i) => ({
            ...p,
            id: `post_${i}`,
            createdAt: Date.now() - 1000 * 60 * (i * 20 + 5),
          })));
          if (storedSettings) setSettings(storedSettings);
        } else {
          setAuth((prev) => ({ ...prev, isLoading: false }));
        }
      } catch {
        setAuth((prev) => ({ ...prev, isLoading: false }));
      }
    })();
  }, []);

  useEffect(() => {
    if (!auth.isAuthenticated) return;
    setNearby((prev) => ({ ...prev, isScanning: true }));
    setTimeout(() => {
      setNearby((prev) => ({
        ...prev,
        peers: MOCK_PEERS.map((p) => ({ ...p, lastSeen: Date.now() })),
        isScanning: false,
        transportStatus: { ...prev.transportStatus, bluetooth: 'active' },
      }));
    }, 2000);
    scanIntervalRef.current = setInterval(() => {
      setNearby((prev) => ({
        ...prev,
        peers: prev.peers.map((p) => ({
          ...p,
          distanceMeters: Math.max(5, p.distanceMeters + (Math.random() - 0.5) * 8),
          rssi: Math.min(-40, Math.max(-95, p.rssi + Math.floor((Math.random() - 0.5) * 4))),
          lastSeen: Date.now(),
        })),
      }));
    }, 5000);
    return () => {
      if (scanIntervalRef.current) clearInterval(scanIntervalRef.current);
    };
  }, [auth.isAuthenticated]);

  const login = useCallback(async (profile: Partial<User>, isVerified = false) => {
    const keys = generateKeys();
    const user: User = {
      id: 'self_' + uid(),
      username: profile.username ?? 'user_' + uid().substring(0, 6),
      displayName: profile.displayName ?? 'Me',
      bio: profile.bio ?? '',
      avatarColor: profile.avatarColor ?? AVATAR_COLORS[Math.floor(Math.random() * AVATAR_COLORS.length)],
      isVerified,
      tags: profile.tags ?? [],
      permissionLevel: profile.permissionLevel ?? 'request',
      isDiscoverable: true,
      publicKey: keys.publicKey,
      signingKey: keys.signingPublicKey,
      reputationScore: 0,
      createdAt: Date.now(),
    };
    await Promise.all([saveUser(user), saveDeviceKeys(keys)]);
    const initialConvs = MOCK_CONVERSATIONS;
    const initialMessages = MOCK_MESSAGES;
    const initialPosts = MOCK_POSTS.map((p, i) => ({
      ...p,
      id: `post_${i}`,
      createdAt: Date.now() - 1000 * 60 * (i * 20 + 5),
    }));
    await saveConversations(initialConvs);
    await savePosts(initialPosts);
    setAuth({ user, deviceKeys: keys, isAuthenticated: true, isLoading: false });
    setConversations(initialConvs);
    setMessages(initialMessages);
    setPosts(initialPosts);
  }, []);

  const logout = useCallback(async () => {
    await clearUser();
    if (scanIntervalRef.current) clearInterval(scanIntervalRef.current);
    setAuth({ user: null, deviceKeys: null, isAuthenticated: false, isLoading: false });
    setNearby({ peers: [], isScanning: false, transportStatus: { bluetooth: 'disabled', wifi: 'disabled', cloud: 'disconnected', queuedMessages: 0 } });
    setConversations([]);
    setMessages({});
    setPosts([]);
  }, []);

  const updateProfile = useCallback(async (updates: Partial<User>) => {
    setAuth((prev) => {
      if (!prev.user) return prev;
      const updated = { ...prev.user, ...updates };
      saveUser(updated);
      return { ...prev, user: updated };
    });
  }, []);

  const sendMessage = useCallback(async (conversationId: string, content: string) => {
    const msgId = uid();
    const transport = pickTransport();
    const msg: Message = {
      id: msgId,
      conversationId,
      senderId: auth.user?.id ?? 'self',
      type: 'text',
      content,
      reactions: {},
      transportUsed: transport,
      deliveryStatus: 'sending',
      isDeleted: false,
      createdAt: Date.now(),
    };
    setMessages((prev) => {
      const existing = prev[conversationId] ?? [];
      return { ...prev, [conversationId]: [...existing, msg] };
    });
    setConversations((prev) =>
      prev.map((c) =>
        c.id === conversationId
          ? { ...c, lastMessageAt: Date.now(), lastMessagePreview: 'New message', unreadCount: 0 }
          : c
      )
    );
    simulateDelivery((status: MessageStatus) => {
      setMessages((prev) => {
        const existing = prev[conversationId] ?? [];
        const updated = existing.map((m) => (m.id === msgId ? { ...m, deliveryStatus: status } : m));
        return { ...prev, [conversationId]: updated };
      });
    });
  }, [auth.user]);

  const createConversation = useCallback((peer: DiscoveredPeer): Conversation => {
    const existing = conversations.find((c) =>
      c.type === 'direct' && c.participantIds.includes(peer.userId)
    );
    if (existing) return existing;
    const conv: Conversation = {
      id: 'conv_' + uid(),
      type: 'direct',
      participantIds: ['self', peer.userId],
      lastMessagePreview: 'New message',
      unreadCount: 0,
      isMuted: false,
      isArchived: false,
      createdAt: Date.now(),
    };
    setConversations((prev) => {
      const updated = [conv, ...prev];
      saveConversations(updated);
      return updated;
    });
    return conv;
  }, [conversations]);

  const markRead = useCallback((conversationId: string) => {
    setConversations((prev) =>
      prev.map((c) => (c.id === conversationId ? { ...c, unreadCount: 0 } : c))
    );
  }, []);

  const createPost = useCallback(async (data: { type: PostType; title?: string; content: string; tags: string[] }) => {
    if (!auth.user) return;
    const post: FeedPost = {
      id: uid(),
      authorId: auth.user.id,
      authorUsername: auth.user.username,
      authorDisplayName: auth.user.displayName,
      authorAvatarColor: auth.user.avatarColor,
      type: data.type,
      title: data.title,
      content: data.content,
      tags: data.tags,
      radiusMeters: 1000,
      distanceMeters: 0,
      reactions: {},
      commentCount: 0,
      transportUsed: pickTransport(),
      createdAt: Date.now(),
    };
    setPosts((prev) => {
      const updated = [post, ...prev];
      savePosts(updated);
      return updated;
    });
  }, [auth.user]);

  const updateSettings = useCallback(async (updates: Partial<Settings>) => {
    setSettings((prev) => {
      const updated = { ...prev, ...updates };
      saveSettings(updated);
      return updated;
    });
  }, []);

  const getPeerById = useCallback((userId: string) => {
    return nearby.peers.find((p) => p.userId === userId);
  }, [nearby.peers]);

  const value = useMemo<AppContextValue>(() => ({
    auth,
    nearby,
    conversations,
    messages,
    posts,
    settings,
    login,
    logout,
    updateProfile,
    sendMessage,
    createConversation,
    markRead,
    createPost,
    updateSettings,
    getPeerById,
  }), [auth, nearby, conversations, messages, posts, settings, login, logout, updateProfile, sendMessage, createConversation, markRead, createPost, updateSettings, getPeerById]);

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export function useApp(): AppContextValue {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used within AppProvider');
  return ctx;
}

export function useAuth() {
  const { auth, login, logout, updateProfile } = useApp();
  return { ...auth, login, logout, updateProfile };
}

export function useNearby() {
  const { nearby, getPeerById } = useApp();
  return { ...nearby, getPeerById };
}

export function useConversations() {
  const { conversations, messages, sendMessage, createConversation, markRead } = useApp();
  return { conversations, messages, sendMessage, createConversation, markRead };
}

export function useFeed() {
  const { posts, createPost } = useApp();
  return { posts, createPost };
}

export function useSettings() {
  const { settings, updateSettings } = useApp();
  return { settings, updateSettings };
}
