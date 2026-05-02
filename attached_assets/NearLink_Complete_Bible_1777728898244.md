# NearLink — Complete Engineering Bible
## Hybrid Proximity Social Network: Android + iOS
### Senior CTO Master Build Document — Every Prompt, Every Layer

---

# PART 0: ENHANCED PRODUCT VISION

## What NearLink Actually Is

NearLink is not just another messaging app.
It is the first communication layer that works regardless of whether the internet exists — and upgrades itself automatically when it does.

Think of it as:
- WhatsApp (when internet exists)
- Bluetooth mesh radio (when internet does not)
- LinkedIn proximity layer (always — for discovery)
- Signal-level privacy (always — for security)

All three, simultaneously, in one app, switching intelligently.

---

## The Five Use Cases That Define the Product

```
SCENARIO 1 — College Campus:
2000 students. Patchy Wi-Fi. No one knows who is sitting 3 tables
away working on the same startup idea. LinkedIn feels corporate.
WhatsApp requires knowing someone's number first.
NearLink shows: "Arjun, 3rd year CSE, looking for co-founder" — 8m away.

SCENARIO 2 — Music Festival / Event:
40,000 people. Cell towers overloaded. No internet.
NearLink's Bluetooth mesh still works.
Find friends, message strangers, discover the group going to the same
after-party — entirely offline.

SCENARIO 3 — Tier 3 City / Rural India:
Intermittent 2G. WhatsApp media will not load.
NearLink delivers text via Bluetooth hop from phone to phone until
it reaches the recipient — zero internet needed. When connectivity
returns, queued messages sync instantly.

SCENARIO 4 — Office Building:
Same Wi-Fi network. NearLink detects everyone on the LAN, delivers
messages at 100Mbps internal speeds, never touching the internet.
Maximum privacy.

SCENARIO 5 — Disaster Relief Zone:
No towers. No internet. Rescue workers use NearLink mesh to coordinate
across a 500m radius with multi-hop routing. Emergency broadcast
to all nearby devices in one tap.
```

---

## Enhanced Feature Set

### CORE FEATURES (MVP — Month 1)

```
Identity System:
  Phone-verified accounts (OTP gives visible "Verified" badge)
  Anonymous accounts (username + QR only, no phone needed)
  Device-bound cryptographic identity (Ed25519 keypair per device)
  Profile: avatar, display name, bio, skills/interest tags, links
  Reputation score (built from interactions, time, verifications)
  QR identity card: shareable, scannable for instant connection

Discovery Engine:
  "People Nearby" animated radar (distance rings: 10m / 50m / 100m / 500m)
  "On This Network" list — same Wi-Fi LAN users shown separately
  Interest-tag matching score shown on profile cards
  Event Mode: amplified discovery radius for dense environments
  Stealth Mode: invisible to all discovery while still able to see others
  Anonymous browse: see others without being seen

Communication:
  Text + emoji (Bluetooth + LAN + Cloud)
  Message requests (strangers must request before messaging)
  Read receipts with live transport indicator (BT / LAN / Cloud icon per message)
  Offline delivery queue: messages sent, delivered when reconnected
  Group chats (50-person max in MVP)
  Disappearing messages (30s / 5min / 1hr / 24hr / off)
  Message reactions (6 emojis)
  Reply threading (swipe to reply)

Connections:
  Contact approval system
  Permission tiers: Open / Request-based / Private
  Block, mute, report system with evidence collection
  Mutual connections count shown on profiles
  Connection strength indicator (frequency of interaction)
```

### LAYER 2 FEATURES (Month 2-3)

```
Local Opportunity Feed:
  Post: project, job, collab, sale, help request, event
  Radius filter: 100m / 1km / 5km / city-wide
  Reactions and threaded comments
  Offline feed distribution via Bluetooth mesh broadcast
  Report and community moderation

Media Messaging:
  Images: compressed under 200KB, chunked BLE transfer
  Voice notes: opus format compressed
  Files under 5MB via BLE chunking
  Large files over 5MB via cloud-assisted E2EE transfer
  Ephemeral media: self-destructs after single viewing

Advanced Mesh:
  Relay mode toggle: device volunteers as message hop
  Mesh visualizer: see connected mesh nodes around you
  Offline group broadcast: one-to-all within 500m radius
  Emergency SOS broadcast: alert all nearby devices
  Mesh health display: hop count and path quality
```

### LAYER 3 FEATURES (Month 4-6)

```
Social Graph Intelligence:
  "People you might know" (proximity history + mutual contacts)
  Shared context cards: "You were both at X location on Y date"
  Connection graph visualization

Trust and Safety:
  AI-powered on-device content moderation
  Verified professional badges (third-party verification)
  Community reputation system
  Anonymous reporting with investigation workflow
  Emergency SOS with location broadcast to nearby verified users

Developer Platform:
  NearLink SDK for third-party apps to use mesh
  Beacon mode for businesses (broadcast offers to nearby users)
  Open API for local services integration
  Analytics dashboard for businesses
```

---

# PART 1: TECHNICAL ARCHITECTURE

## The Three Transport Layers

### LAYER 1: BLUETOOTH MESH

```
Protocol: Bluetooth Low Energy (BLE) 5.0
Range:     50-100m per hop, up to 500m multi-hop
Speed:     ~125 KBps effective data rate
Power:     Low (BLE designed for battery efficiency)

PHASE 1 — ADVERTISEMENT (passive, no pairing required)

Every NearLink device continuously broadcasts a 31-byte payload:
Bytes 0-1:   NearLink magic (0x4E4C)
Bytes 2-9:   userId hash (8 bytes — NOT the real userId)
Bytes 10-17: publicKey fingerprint (8 bytes)
Byte 18:     flags (bit0=open, bit1=relay_enabled, bit2=stealth)
Bytes 19-22: unix timestamp low 4 bytes
Byte 23:     hop count from origin (0 = direct presence)
Bytes 24-27: CRC32 checksum
Bytes 28-30: padding / reserved

This advertisement is NOT a message. It means "I exist here."
No pairing is required to see advertisements.
Advertisement userId is ROTATED every 15 minutes (anti-tracking).

PHASE 2 — DISCOVERY

Scanner receives advertisement → decode payload →
check userId hash against contacts → estimate distance from RSSI →
update People Nearby UI

Distance estimation via log-distance path loss model:
distance_meters = 10 ^ ((txPower_dBm - rssi_dBm) / (10 * pathLossExponent))
txPower default: -59 dBm
pathLossExponent: 2.5 (indoor mixed environment)
Apply exponential moving average to smooth RSSI noise.

PHASE 3 — CONNECTION (for actual message delivery)

Initiator connects to peripheral's GATT service →
Exchange PublicKeyBundles →
Establish authenticated channel →
Send/receive message packets →
Disconnect (not persistent — battery saving)

GATT Service Structure:
Service UUID:             fixed NearLink service UUID
Characteristic 1 (WRITE): incoming message channel
Characteristic 2 (NOTIFY): outgoing message channel
Characteristic 3 (READ):  device info (pubkey, flags)

PHASE 4 — MESH RELAY PROTOCOL

Packet structure (CBOR-encoded for compactness):
{
  messageId:     UUID (16 bytes) — deduplication key
  originId:      sender hash (8 bytes)
  destinationId: recipient hash (8 bytes)
  hopCount:      remaining hops (1 byte, starts at maxHops)
  maxHops:       original maximum (1 byte, default 7)
  timestamp:     unix ms (8 bytes)
  payload:       E2EE encrypted bytes (variable)
  signature:     Ed25519 signature (64 bytes)
  checksum:      CRC32 (4 bytes)
}

Relay decision tree:
1. Receive packet
2. Check messageId in SeenCache → if present: DROP (loop prevention)
3. Add messageId to SeenCache
4. Check if destinationId == my hash → if yes: DECRYPT AND DELIVER
5. Check hopCount → if 0: DROP (TTL expired)
6. Decrement hopCount
7. Check if destinationId is in my routing table → if yes: FORWARD DIRECT
8. Else: FLOOD to all connected BLE peers
9. Device that is NOT the destination relays without decrypting (privacy preserved)

SeenMessage Cache:
- LRU cache, 500 entries max
- TTL: 10 minutes per entry
- Thread-safe for concurrent BLE connections
```

### LAYER 2: WI-FI LAN

```
Protocol:  UDP broadcast for discovery + TCP for messaging
Range:     Entire LAN (router coverage, typically a building)
Speed:     50-100 Mbps effective
Battery:   Moderate (Wi-Fi adapter active)

DISCOVERY — UDP BROADCAST:

On joining any Wi-Fi network:
1. Get local IP (e.g., 192.168.1.47)
2. Compute broadcast address (192.168.1.255)
3. Bind UDP socket to port 45678
4. Broadcast every 30 seconds:
   {
     protocol:             "NEARLINK_LAN_V1",
     userId:               hashed (not real ID),
     publicKeyFingerprint: string,
     tcpPort:              number (randomly assigned TCP server port),
     platform:             "ios" | "android",
     appVersion:           string,
     timestamp:            number
   }
5. Listen for others' announcements
6. Build peer table: { userId, ip, tcpPort, lastSeen }

Alternative: mDNS (Bonjour / NSD) for more iOS-friendly discovery:
Service type: _nearlink._tcp.local
Service name: {userIdHash}._nearlink._tcp.local
TXT records:  publicKeyFingerprint, availability
Both approaches should be implemented with LAN as primary.

MESSAGING — TCP SOCKET:

Server side (each device):
- Listen on randomly assigned port (49152-65535 range)
- On connection: perform NearLink handshake:
  1. Exchange PublicKeyBundles
  2. Verify each other's identity signatures
  3. Channel is now authenticated
- Handle multiple simultaneous connections (connection pool, max 10)

Client side (when sending):
1. Look up recipient in LAN peer table (get IP + tcpPort)
2. Establish TCP connection if not already connected
3. Send length-prefixed message frames:
   [4 bytes: payload length][N bytes: encrypted payload]
4. Wait for ACK frame (timeout 5 seconds)
5. Retry once on timeout, then fallback to cloud
```

### LAYER 3: CLOUD (Firebase)

```
Architecture: Firebase Realtime + Firestore + Cloud Functions + FCM

DATA MODEL (Firestore):

/users/{userId}
  displayName, username, bio, avatarUrl,
  publicKey, signingKey,  ← only public keys, never private
  isVerified, verificationBadge,
  phone (hashed, never plaintext for anon-mode users),
  tags, links, permissionLevel, isDiscoverable,
  reputationScore, fcmToken, createdAt, lastOnline

/conversations/{convId}
  type: 'direct' | 'group'
  participants: string[]  ← array of userIds
  lastMessage: { preview: "New message", timestamp }
    NOTE: preview is NEVER the actual content (E2EE)

/messages/{convId}/messages/{msgId}
  senderId, encryptedContent, nonce, signature,
  senderPublicKey, type, deliveryStatus,
  expiresAt, serverTimestamp
  NOTE: encryptedContent is the ONLY thing stored.
        Cloud never sees plaintext.

/presence/{userId}
  status, lastOnline, platform, appVersion

/connectionRequests/{reqId}
  fromUserId, toUserId, encryptedIntroMessage,
  status: 'pending' | 'accepted' | 'rejected'

/feedPosts/{postId}
  authorId, type, title, content (plaintext - public),
  location (GeoPoint), geohash, radiusMeters,
  reactions, commentCount, expiresAt

/keyRegistry/{userId}
  publicKey, signingKey, previousKey, updatedAt
  ← Consulted when messaging a new contact for the first time

SECURITY RULES (Critical - must be exact):

rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {

    match /users/{userId} {
      allow read: if request.auth != null;
      allow write: if request.auth.uid == userId;
    }

    match /conversations/{convId} {
      allow read, write: if request.auth.uid in resource.data.participants;
    }

    match /messages/{convId}/messages/{msgId} {
      allow read, write: if request.auth.uid in
        get(/databases/$(database)/documents/conversations/$(convId))
          .data.participants;
    }

    match /presence/{userId} {
      allow read: if request.auth != null;
      allow write: if request.auth.uid == userId;
    }

    match /connectionRequests/{reqId} {
      allow create: if request.auth.uid == request.resource.data.fromUserId;
      allow read, update: if request.auth.uid == resource.data.toUserId
                          || request.auth.uid == resource.data.fromUserId;
    }

    match /feedPosts/{postId} {
      allow read: if request.auth != null;
      allow create: if request.auth.uid == request.resource.data.authorId;
      allow update, delete: if request.auth.uid == resource.data.authorId;
    }

    match /keyRegistry/{userId} {
      allow read: if request.auth != null;
      allow write: if request.auth.uid == userId;
    }
  }
}
```

## End-to-End Encryption Design

```
CRYPTOGRAPHIC PRIMITIVES (TweetNaCl — audited, battle-tested):

Key Generation:
  X25519 (Curve25519):  key agreement / ECDH
  Ed25519:              digital signatures
  XSalsa20-Poly1305:    authenticated encryption
  SHA-256:              hashing for fingerprints and IDs

KEY HIERARCHY:

Device Identity Key (Ed25519):
  Private: stored in Android Keystore / iOS Secure Enclave
  Public:  published to Firestore keyRegistry + shared with contacts
  Purpose: sign every outgoing message (authenticity proof)
  Rotation: every 90 days or on device change

Encryption Key (X25519):
  Private: stored encrypted in Keychain (PIN-protected)
  Public:  published same as above
  Purpose: ECDH key agreement for per-conversation shared secrets

Per-Conversation Shared Secret:
  Computed: ECDH(myPrivateKey, theirPublicKey)
  Both sides compute the same secret independently
  NO key exchange message needed (perfect for offline!)
  Cached in memory after first computation

Message Encryption (XSalsa20-Poly1305):
  Key:    per-conversation shared secret
  Nonce:  24 random bytes, unique per message (NEVER reuse)
  Input:  JSON-serialized plaintext message
  Output: ciphertext + 16-byte authentication tag
  Auth tag: any tampering with ciphertext makes decryption fail

ENCRYPTION FLOW:

SENDER SIDE:
1. Serialize message: JSON.stringify(messageObject)
2. Get recipient's public key (local cache or Firestore keyRegistry)
3. Compute shared secret: nacl.box.before(recipientPubKey, myPrivKey)
   (cached if already computed for this conversation)
4. Generate nonce: nacl.randomBytes(24)
5. Encrypt: nacl.box.after(messageBytes, nonce, sharedSecret)
6. Sign: nacl.sign.detached(sha256(nonce + ciphertext), mySigningKey)
7. Build EncryptedPacket:
   { messageId, senderId_hash, recipientId_hash,
     nonce_b64, ciphertext_b64, signature_b64,
     senderPublicKey_b64, conversationId, timestamp }
8. Send packet via TransportManager (cloud sees only this — no plaintext)

RECEIVER SIDE:
1. Receive EncryptedPacket
2. Verify signature: nacl.sign.detached.verify(
     sha256(nonce + ciphertext), signature, senderPublicKey)
   If invalid: DROP packet, log security event, do NOT deliver
3. Compute shared secret: nacl.box.before(senderPubKey, myPrivKey)
4. Decrypt: nacl.box.open.after(ciphertext, nonce, sharedSecret)
   If auth tag fails: return null (message tampered or wrong key)
5. Parse JSON: JSON.parse(decryptedBytes)
6. Deliver plaintext to UI

WHAT FIREBASE / RELAY NODES SEE:
{ senderId_hash, recipientId_hash, nonce, ciphertext, signature }
No plaintext. No message content. No metadata about content length.
The "preview" in conversation list is always "New message" — never actual text.

KEY BACKUP SYSTEM:
1. On key generation: create 24-word BIP39 mnemonic
2. Derive keys deterministically from mnemonic using HKDF
3. Encrypt mnemonic with user's PIN using PBKDF2
   (100,000 iterations, SHA-256, 32-byte salt = userId)
4. Store encrypted mnemonic in iCloud Keychain / Google Drive
5. On new device: enter mnemonic → restore full key identity
6. Mnemonic display: shown once, user must write it down

IDENTITY VERIFICATION (Prevent MiTM):
Short Authentication String (SAS):
- When two users meet: compare 6-emoji code in person
- Generated: SHA-256(sorted_concat(myPubKey, theirPubKey))
- Map first 6 bytes to 64-emoji alphabet
- Result: "🦊🌊🎸🦋🌙⚡" — same on both phones if no MiTM
- Mark contact as "verified" if codes match
```

## Smart Transport Manager

```typescript
// Core routing intelligence

enum Transport {
  BLUETOOTH_DIRECT = 'bt_direct',
  BLUETOOTH_MESH   = 'bt_mesh',
  WIFI_LAN         = 'wifi_lan',
  CLOUD            = 'cloud',
  QUEUED           = 'queued',
}

class TransportManager {

  async route(message: PlaintextMessage, recipientId: string): Promise<SendResult> {
    const encryptedPacket = await E2EEManager.encrypt(message, recipientId);

    // Priority 1: Direct Bluetooth (fastest, most private)
    if (BluetoothManager.isDirectlyConnected(recipientId)) {
      const result = await BluetoothManager.sendDirect(encryptedPacket);
      if (result.success) return { ...result, transport: Transport.BLUETOOTH_DIRECT };
    }

    // Priority 2: Bluetooth Mesh (offline relay)
    if (await MeshRouter.canReach(recipientId)) {
      const result = await MeshRouter.route(encryptedPacket);
      if (result.success) return { ...result, transport: Transport.BLUETOOTH_MESH };
    }

    // Priority 3: Wi-Fi LAN (same network)
    if (LanDiscovery.isPeerOnLAN(recipientId)) {
      const result = await LanTransport.send(encryptedPacket);
      if (result.success) return { ...result, transport: Transport.WIFI_LAN };
    }

    // Priority 4: Cloud (internet required)
    if (await NetworkInfo.isInternetAvailable()) {
      const result = await CloudTransport.send(encryptedPacket);
      if (result.success) return { ...result, transport: Transport.CLOUD };
    }

    // Priority 5: Queue for later (no connectivity)
    await MessageQueue.enqueue(encryptedPacket);
    return { success: false, transport: Transport.QUEUED, queued: true };
  }

  // Called whenever any transport becomes available
  async flushQueue(): Promise<void> {
    const pending = await MessageQueue.getAll();
    for (const item of pending) {
      const result = await this.route(item.message, item.recipientId);
      if (result.success || result.queued === false) {
        await MessageQueue.remove(item.id);
      }
    }
  }

  getTransportStatus(): TransportStatus {
    return {
      bluetooth: BluetoothManager.getStatus(),
      wifi: LanDiscovery.getStatus(),
      cloud: NetworkInfo.isConnected(),
      queuedMessages: MessageQueue.count(),
    };
  }
}
```

---

# PART 2: DATABASE SCHEMAS

## Local Database (WatermelonDB / SQLite)

```sql
-- Users (contacts + discovered peers)
CREATE TABLE users (
  id                    TEXT PRIMARY KEY,
  username              TEXT NOT NULL,
  display_name          TEXT,
  bio                   TEXT,
  avatar_uri            TEXT,
  public_key            TEXT NOT NULL,     -- X25519 base64
  signing_key           TEXT NOT NULL,     -- Ed25519 base64
  is_verified           INTEGER DEFAULT 0,
  verification_badge    TEXT,
  is_contact            INTEGER DEFAULT 0,
  contact_status        TEXT,              -- pending|accepted|blocked
  permission_level      TEXT DEFAULT 'request',
  is_blocked            INTEGER DEFAULT 0,
  is_muted              INTEGER DEFAULT 0,
  reputation_score      INTEGER DEFAULT 0,
  tags                  TEXT,              -- JSON array
  links                 TEXT,              -- JSON array
  last_seen_bluetooth   REAL,
  last_seen_lan         REAL,
  last_seen_cloud       REAL,
  created_at            REAL NOT NULL,
  updated_at            REAL NOT NULL
);

-- Conversations
CREATE TABLE conversations (
  id                    TEXT PRIMARY KEY,
  type                  TEXT NOT NULL,     -- direct|group
  name                  TEXT,
  avatar_uri            TEXT,
  participant_ids       TEXT NOT NULL,     -- JSON array
  group_key             TEXT,
  last_message_id       TEXT,
  last_message_preview  TEXT,             -- "New message" always, not content
  last_message_at       REAL,
  unread_count          INTEGER DEFAULT 0,
  is_muted              INTEGER DEFAULT 0,
  is_archived           INTEGER DEFAULT 0,
  disappearing_timer    INTEGER,           -- seconds, null=off
  created_at            REAL NOT NULL,
  updated_at            REAL NOT NULL
);

-- Messages
CREATE TABLE messages (
  id                    TEXT PRIMARY KEY,
  conversation_id       TEXT NOT NULL REFERENCES conversations(id),
  sender_id             TEXT NOT NULL,
  type                  TEXT NOT NULL,     -- text|image|audio|file|system
  content               TEXT,             -- decrypted, in memory only (not persisted plaintext)
  encrypted_content     TEXT,             -- E2EE ciphertext (always stored)
  nonce                 TEXT,             -- base64 nonce
  media_uri             TEXT,
  media_mime_type       TEXT,
  media_size            INTEGER,
  reply_to_id           TEXT,
  reactions             TEXT,             -- JSON
  transport_used        TEXT,             -- bt_direct|bt_mesh|wifi_lan|cloud
  delivery_status       TEXT DEFAULT 'sending',
  hop_count             INTEGER,
  is_deleted            INTEGER DEFAULT 0,
  expires_at            REAL,
  created_at            REAL NOT NULL,
  server_timestamp      REAL
);

-- Message queue (offline outbox)
CREATE TABLE message_queue (
  id                    TEXT PRIMARY KEY,
  message_id            TEXT NOT NULL,
  recipient_id          TEXT NOT NULL,
  encrypted_packet      TEXT NOT NULL,    -- ready-to-send
  attempts              INTEGER DEFAULT 0,
  last_attempt_at       REAL,
  created_at            REAL NOT NULL
);

-- Nearby peers (live cache, regularly pruned)
CREATE TABLE nearby_peers (
  user_id               TEXT PRIMARY KEY,
  username              TEXT,
  public_key_fingerprint TEXT,
  distance_estimate     REAL,             -- meters
  rssi                  INTEGER,
  transport             TEXT,             -- bluetooth|wifi_lan
  hop_count             INTEGER DEFAULT 0,
  is_relay              INTEGER DEFAULT 0,
  last_seen             REAL NOT NULL
);

-- Local feed posts
CREATE TABLE feed_posts (
  id                    TEXT PRIMARY KEY,
  author_id             TEXT NOT NULL,
  author_username       TEXT,
  type                  TEXT,             -- post|opportunity|event|question
  title                 TEXT,
  content               TEXT NOT NULL,
  tags                  TEXT,             -- JSON
  radius_meters         INTEGER DEFAULT 1000,
  latitude              REAL,
  longitude             REAL,
  reactions             TEXT,             -- JSON
  comment_count         INTEGER DEFAULT 0,
  transport_used        TEXT,
  expires_at            REAL,
  created_at            REAL NOT NULL
);

-- My own keys (only one row ever)
CREATE TABLE my_keys (
  id                    TEXT PRIMARY KEY DEFAULT 'self',
  user_id               TEXT NOT NULL,
  private_key           TEXT NOT NULL,    -- X25519 encrypted with PIN
  public_key            TEXT NOT NULL,    -- X25519 plaintext
  signing_private       TEXT NOT NULL,    -- Ed25519 encrypted
  signing_public        TEXT NOT NULL,    -- Ed25519 plaintext
  mnemonic_encrypted    TEXT,
  created_at            REAL NOT NULL,
  last_rotated_at       REAL
);

-- Performance indexes
CREATE INDEX idx_messages_conv      ON messages(conversation_id, created_at);
CREATE INDEX idx_messages_sender    ON messages(sender_id);
CREATE INDEX idx_nearby_last_seen   ON nearby_peers(last_seen);
CREATE INDEX idx_feed_location      ON feed_posts(latitude, longitude);
CREATE INDEX idx_queue_recipient    ON message_queue(recipient_id);
```

---

# PART 3: PROJECT FILE STRUCTURE

```
nearlink/
  src/
    app/                          React Navigation screens
      (auth)/
        Welcome.tsx               Onboarding with animated mesh background
        PhoneEntry.tsx            Phone + country code input
        OTPVerify.tsx             6-digit OTP boxes
        AnonymousSetup.tsx        Username + QR identity setup
        ProfileSetup.tsx          Avatar, bio, tags
      (main)/
        Nearby.tsx                THE signature radar screen
        Messages.tsx              Conversations list
        Feed.tsx                  Local opportunity feed
        Profile.tsx               Own profile
      (conversation)/
        Chat.tsx                  Message thread with transport indicators
        ChatInfo.tsx              Conversation settings
      (profile)/
        ViewProfile.tsx           Other user profile
        EditProfile.tsx           Edit own profile
        QRCard.tsx                Own QR identity card (share)
        ScanQR.tsx                Camera QR scanner
      (settings)/
        Settings.tsx
        Privacy.tsx               Discoverability, permission level
        Security.tsx              Keys, E2EE, PIN, biometric
        Notifications.tsx
        Blocked.tsx
        DangerZone.tsx            Account deletion
      (feed)/
        CreatePost.tsx
        PostDetail.tsx

    core/                         All business logic
      crypto/
        E2EEManager.ts            Encrypt/decrypt messages
        KeyManager.ts             Key generation, storage, rotation
        ConversationKeyStore.ts   Cached shared secrets
        KeyVerification.ts        SAS emoji verification
      transport/
        TransportManager.ts       Smart routing controller
        BluetoothManager.ts       BLE central + peripheral
        MeshRouter.ts             Mesh relay protocol
        LanTransport.ts           UDP discovery + TCP messaging
        CloudTransport.ts         Firebase messaging
        MessageQueue.ts           Offline outbox
      discovery/
        ProximityScanner.ts       Unified nearby detection
        LanDiscovery.ts           UDP/mDNS peer discovery
        DistanceEstimator.ts      RSSI to meters
      messaging/
        MessageService.ts         Core message send/receive
        ConversationService.ts
        GroupChatService.ts
        MediaService.ts
      identity/
        AuthService.ts            Firebase Auth
        ProfileService.ts
        ContactService.ts
      security/
        SecurityManager.ts        Anti-tracking, rotating IDs
        PermissionManager.ts      Message permission evaluation
        ContentSafety.ts          On-device moderation
        BiometricLock.ts
        ReportingSystem.ts
        AuditLog.ts
      feed/
        FeedService.ts
        GeoService.ts

    db/                           WatermelonDB local database
      schema.ts                   Full table schema definition
      database.ts                 Singleton DB instance
      models/
        User.ts
        Conversation.ts
        Message.ts
        NearbyPeer.ts
        FeedPost.ts
      migrations/
      repositories/
        MessageRepository.ts
        ConversationRepository.ts
        NearbyPeerRepository.ts

    store/                        Zustand global state
      authStore.ts
      nearbyStore.ts
      messagingStore.ts
      feedStore.ts
      settingsStore.ts

    components/                   Reusable UI components
      ui/
        Button.tsx
        Input.tsx
        Avatar.tsx
        Badge.tsx
        BottomSheet.tsx
        Modal.tsx
        Spinner.tsx
        Toast.tsx
      nearby/
        RadarView.tsx             Animated proximity radar
        PeerCard.tsx
        TransportBadge.tsx
        DistanceRing.tsx
      messaging/
        MessageBubble.tsx
        MessageInput.tsx
        ConversationItem.tsx
        DeliveryIndicator.tsx
        ReactionPicker.tsx
      profile/
        ProfileCard.tsx
        VerifiedBadge.tsx
        TagList.tsx
        ConnectionButton.tsx

    hooks/
      useNearby.ts
      useMessages.ts
      useTransport.ts
      useE2EE.ts
      useMesh.ts

    navigation/
      AppNavigator.tsx
      AuthNavigator.tsx
      MainTabNavigator.tsx

    theme/
      colors.ts                   Full color system
      typography.ts
      spacing.ts

    utils/
      constants.ts                All app-wide constants
      permissions.ts              BT/Location/Camera request utilities
      validators.ts

    types/
      index.ts                    All TypeScript interfaces

  android/                        Android native modules
    app/src/main/java/com/nearlink/
      bluetooth/                  GATT Server native module
      wifi/                       UDP socket native module
      security/                   Android Keystore module

  ios/                            iOS native modules
    NearLink/
      Bluetooth/                  CoreBluetooth peripheral module
      Network/                    Network.framework module
      Security/                   Secure Enclave module

  functions/                      Firebase Cloud Functions
    src/
      auth/
      messaging/
      moderation/
      notifications/

  app.json
  package.json
  tsconfig.json
  babel.config.js
  metro.config.js
```

---

# PART 4: ALL BUILD PROMPTS

## PREFIX — Paste before EVERY prompt

```
You are a Senior React Native Engineer and Mobile CTO building
NearLink — a hybrid proximity social network combining Bluetooth
mesh networking, Wi-Fi LAN P2P, and cloud messaging with E2EE.

Stack: React Native 0.74, Expo SDK 51, TypeScript (strict),
WatermelonDB, TweetNaCl, react-native-ble-plx, Firebase.

Non-negotiable rules:
- Zero TypeScript 'any' types
- All async functions wrapped in try/catch with typed errors
- Offline-first: every feature degrades gracefully without internet
- E2EE: plaintext NEVER leaves device unencrypted
- Battery-conscious: close BLE/socket connections when not in use
- Request permissions at the moment they are needed, with explanation
- All user inputs sanitized before processing
```

---

## PROMPT 0 — Project Foundation
### Tool: CODEX

```
Create the complete project foundation for NearLink.

FILE 1: package.json
All dependencies (complete list):
Core: expo@~51.0.0, react-native@0.74.0, react@18.2.0, typescript@5.3.0
Navigation: @react-navigation/native@6, @react-navigation/bottom-tabs,
            @react-navigation/native-stack, react-native-screens,
            react-native-safe-area-context
Database: @nozbe/watermelondb, @nozbe/with-observables
Crypto: tweetnacl@1.0.3, tweetnacl-util@0.15.1
Bluetooth: react-native-ble-plx@3.1.0
WiFi: react-native-wifi-reborn@4.9.0
Firebase: @react-native-firebase/app, @react-native-firebase/auth,
          @react-native-firebase/firestore, @react-native-firebase/storage,
          @react-native-firebase/messaging
State: zustand@4.5.0, @tanstack/react-query@5.0.0
Camera/QR: react-native-vision-camera@4.0.0, vision-camera-code-scanner,
           react-native-qrcode-svg
Animation: react-native-reanimated@3.6.0, react-native-gesture-handler@2.14.0
UI: @gorhom/bottom-sheet@4.6.0, react-native-svg@14.1.0
Storage: @react-native-async-storage/async-storage@1.23.0,
         react-native-mmkv@2.12.0, react-native-keychain@8.2.0
Permissions: react-native-permissions@4.1.0
Device: react-native-device-info@10.13.0, react-native-network-info@5.2.1
Background: react-native-background-fetch@4.2.1
Monitoring: @sentry/react-native@5.19.0
Utils: date-fns@3.3.0, zod@3.22.0, uuid@9.0.0
Media: react-native-image-picker@7.1.0, react-native-sound@0.11.2
Haptics: react-native-haptic-feedback@2.2.0

FILE 2: tsconfig.json
Strict mode with path aliases:
@/* = src/*
@core/* = src/core/*
@components/* = src/components/*
@screens/* = src/app/*
@store/* = src/store/*
@db/* = src/db/*
@utils/* = src/utils/*
@theme/* = src/theme/*

FILE 3: app.json (Expo config)
Name: NearLink
Bundle: com.nearlink.app
Android permissions (all required):
  BLUETOOTH, BLUETOOTH_ADMIN, BLUETOOTH_SCAN, BLUETOOTH_CONNECT,
  BLUETOOTH_ADVERTISE, ACCESS_WIFI_STATE, CHANGE_WIFI_STATE,
  ACCESS_FINE_LOCATION, ACCESS_COARSE_LOCATION, ACCESS_NETWORK_STATE,
  INTERNET, CAMERA, READ_EXTERNAL_STORAGE, WRITE_EXTERNAL_STORAGE,
  VIBRATE, RECEIVE_BOOT_COMPLETED, FOREGROUND_SERVICE
iOS Info.plist usage descriptions:
  NSBluetoothAlwaysUsageDescription: "NearLink uses Bluetooth to discover and communicate with nearby users without internet"
  NSLocationWhenInUseUsageDescription: "Location helps NearLink show you people nearby"
  NSLocationAlwaysUsageDescription: "Background location enables NearLink mesh relay"
  NSCameraUsageDescription: "Camera is used to scan QR codes for instant connections"
  NSMicrophoneUsageDescription: "Microphone is used for voice messages"
  NSPhotoLibraryUsageDescription: "Access photos to set your profile picture"
Background modes: bluetooth-central, bluetooth-peripheral, fetch, remote-notification

FILE 4: src/theme/colors.ts
Complete color system:
background: '#0A0E1A'         // deep dark navy
surface: '#141829'
surfaceElevated: '#1C2235'
surfaceHighlight: '#252D3D'
primary: '#4F8EF7'            // electric blue
primaryLight: '#7AB0FF'
primaryDark: '#2D6FD4'
accent: '#00E5A0'             // neon green = "connected"
accentDim: '#00B37D'
danger: '#FF4757'
warning: '#FFA502'
success: '#2ED573'
text: '#FFFFFF'
textSecondary: '#8A94A6'
textMuted: '#4A5568'
textInverted: '#0A0E1A'
border: '#252D3D'
borderLight: '#2E3A52'
overlay: 'rgba(0,0,0,0.7)'
bluetoothColor: '#4F8EF7'     // used for BT transport indicators
lanColor: '#00E5A0'           // used for LAN transport indicators
cloudColor: '#A78BFA'         // used for cloud transport indicators
meshColor: '#F59E0B'          // used for mesh relay indicators

FILE 5: src/utils/constants.ts
Complete constants:
BLE_SERVICE_UUID: '0000FE2A-0000-1000-8000-00805F9B34FB'
BLE_MSG_CHAR_UUID: '0000FE2B-0000-1000-8000-00805F9B34FB'
BLE_ACK_CHAR_UUID: '0000FE2C-0000-1000-8000-00805F9B34FB'
BLE_INFO_CHAR_UUID: '0000FE2D-0000-1000-8000-00805F9B34FB'
UDP_DISCOVERY_PORT: 45678
TCP_MESSAGE_PORT_RANGE: [49152, 65535]
MESH_MAX_HOPS: 7
MAX_BT_CONNECTIONS: 8
BLE_SCAN_WINDOW_MS: 5000
BLE_SCAN_REST_MS: 10000
LAN_ANNOUNCE_INTERVAL_MS: 30000
PEER_STALE_TIMEOUT_MS: 60000
MESSAGE_QUEUE_MAX_ATTEMPTS: 10
MESSAGE_QUEUE_RETRY_MS: 30000
SEEN_MSG_CACHE_SIZE: 500
SEEN_MSG_CACHE_TTL_MS: 600000
KEY_ROTATION_DAYS: 90
BLE_AD_ROTATION_MS: 900000    // 15 minutes anti-tracking
TCP_CONNECTION_TIMEOUT_MS: 10000
TCP_MESSAGE_TIMEOUT_MS: 5000
MAX_MESSAGE_LENGTH: 4096
MAX_BIO_LENGTH: 160
MAX_USERNAME_LENGTH: 30
MIN_USERNAME_LENGTH: 3
DISAPPEARING_OPTIONS: [30, 300, 3600, 86400, null]
DISCOVERY_RADIUS_OPTIONS: [10, 50, 100, 500, 1000, 5000]
MAX_GROUP_SIZE: 50
PIN_MAX_ATTEMPTS: 5
PIN_LOCKOUT_MS: 1800000       // 30 minutes

FILE 6: src/types/index.ts
Every TypeScript interface (complete, no stubs):
User, UserProfile, PublicKeyBundle, DeviceKeyPair, StoredKeys,
Message, PlaintextMessage, EncryptedPacket, MessageQueueItem,
Conversation, ConversationGroup, GroupKey,
NearbyPeer, DiscoveredPeer, AvailabilityFlags,
FeedPost, CreatePostInput, FeedComment,
ConnectionRequest, ContactStatus,
TransportResult, TransportStatus, MeshPacket, MeshRoutingEntry,
NotificationPayload, AppSettings, PermissionLevel,
ReportReason, SecurityEvent, AuditEntry,
AuthState, AppError, ApiResponse,
Coordinates, GeoHash,
All enums: TransportLayer, MessageType, MessageStatus,
           SubscriptionPlan, PermissionLevel, ReportReason

FILE 7: src/utils/permissions.ts
All permission request functions with proper rationale strings.
Handle both iOS and Android permission APIs via react-native-permissions.
requestBluetoothPermissions, requestLocationPermissions,
requestCameraPermission, requestMicrophonePermission,
checkAndRequestRequired (call on app start)
```

---

## PROMPT 1 — Cryptography Layer
### Tool: CLAUDE ACCOUNT 1 (highest priority, freshest)

```
Build the complete E2EE cryptography system for NearLink.
This is the most security-critical code. No shortcuts.

FILE 1: src/core/crypto/KeyManager.ts

generateDeviceKeys(): Promise<DeviceKeyPair>
- Generate X25519 keypair: nacl.box.keyPair()
- Generate Ed25519 keypair: nacl.sign.keyPair()
- Generate 24-word BIP39 mnemonic for backup
- Return { publicKey, privateKey, signingPublicKey, signingPrivateKey, mnemonic }

storeKeys(keys: DeviceKeyPair, pin: string, userId: string): Promise<void>
- Derive 32-byte encryption key from PIN:
  PBKDF2(pin, userId + 'nearlink_v1', 100000 iterations, SHA-256)
- Encrypt private keys: nacl.secretbox(privateKeyBytes, nonce, derivedKey)
- Encrypt mnemonic: nacl.secretbox(mnemonicBytes, nonce2, derivedKey)
- Store encrypted material in react-native-keychain (hardware-backed if available)
- Store public keys in WatermelonDB my_keys table (plaintext, they are public)

loadKeys(pin: string, userId: string): Promise<DeviceKeyPair | null>
- Load encrypted keys from keychain
- Derive decryption key from PIN (same PBKDF2 params)
- Decrypt: nacl.secretbox.open()
- If HMAC fails (wrong PIN): return null
- Do NOT throw — timing-safe comparison
- Rate limit: track failed attempts in MMKV, lockout at 5 failures

getPublicKeyFingerprint(publicKey: Uint8Array): string
- SHA-256 hash the key
- Take first 8 bytes
- Return as uppercase hex: "A1B2C3D4E5F60718"

generateShortAuthString(pubKeyA: Uint8Array, pubKeyB: Uint8Array): string
- Sort keys lexicographically (ensures same result on both devices)
- SHA-256(sortedA + sortedB)
- Map each of first 6 bytes to one of 64 emojis
  Emoji alphabet: "🦊🐺🐻🐼🐨🐯🦁🐮🐷🐸🐵🐔🐧🐦🦆🦅🦉🦇🐺🐗🐴🦄
                   🐝🐛🦋🐌🐞🐜🦟🦗🕷🦂🐢🐍🦎🦖🦕🐙🦑🦐🦞🦀🐡🐠🐟🐬
                   🐳🐋🦈🐊🐅🐆🦓🦍🦧🐘🦛🦏🐪🐫🦒🦘🦬🐃🐂🐄🐎🐖🐏🐑"
- Return: "🦊🌊🎸🦋🌙⚡" format

exportPublicKeyBundle(keys: DeviceKeyPair, userId: string): PublicKeyBundle
- Return: { userId, publicKey_b64, signingKey_b64, keyId (fingerprint) }

rotateKeys(oldPin: string, newPin: string, userId: string): Promise<void>
- Verify old keys work with oldPin
- Generate new X25519 keypair (keep signing key — identity continuity)
- Store new keys with newPin
- Publish new publicKey to Firestore keyRegistry
- Keep old publicKey stored locally for 30 days (decrypt old messages)

deleteKeys(): Promise<void>
- Securely delete from keychain
- Zero out WatermelonDB my_keys row
- Clear in-memory cached keys

FILE 2: src/core/crypto/E2EEManager.ts

encrypt(message: PlaintextMessage, recipientPubKey: Uint8Array,
        myKeys: DeviceKeyPair): Promise<EncryptedPacket>
- Serialize message to JSON bytes
- Compute shared secret: nacl.box.before(recipientPubKey, myPrivKey)
  (or use cached from ConversationKeyStore)
- nonce = nacl.randomBytes(24)
- ciphertext = nacl.box.after(messageBytes, nonce, sharedSecret)
- signData = SHA256(nonce + ciphertext)
- signature = nacl.sign.detached(signData, mySigningPrivateKey)
- Return EncryptedPacket with all base64-encoded fields

decrypt(packet: EncryptedPacket, senderPubKey: Uint8Array,
        myKeys: DeviceKeyPair): Promise<PlaintextMessage | null>
- Decode all base64 fields to Uint8Array
- signData = SHA256(nonceBytes + ciphertextBytes)
- valid = nacl.sign.detached.verify(signData, signatureBytes, senderSigningKey)
- If !valid: return null, log SecurityEvent { type: 'invalid_signature' }
- sharedSecret = nacl.box.before(senderPubKey, myPrivKey)
- plainBytes = nacl.box.open.after(ciphertextBytes, nonceBytes, sharedSecret)
- If null (auth tag fail): return null, log SecurityEvent { type: 'failed_decrypt' }
- Return JSON.parse(plainBytes)

encryptForGroup(message: PlaintextMessage, groupSymmetricKey: Uint8Array,
                mySigningKey: Uint8Array): Promise<EncryptedPacket>
- nacl.secretbox(messageBytes, nonce, groupSymmetricKey)
- Sign the ciphertext + nonce
- Return packet

decryptGroup(packet: EncryptedPacket, senderSigningKey: Uint8Array,
             groupSymmetricKey: Uint8Array): Promise<PlaintextMessage | null>
- Verify signature
- nacl.secretbox.open(ciphertext, nonce, groupSymmetricKey)
- Return decrypted message

FILE 3: src/core/crypto/ConversationKeyStore.ts
LRU cache for computed ECDH shared secrets.
computeAndCache(myPrivKey, theirPubKey, convId): Promise<Uint8Array>
getKey(convId): Promise<Uint8Array | null>
invalidate(convId): void
persistToDisk(): Promise<void>    (encrypted with PIN-derived key)
loadFromDisk(pin: string): Promise<void>

All code: no any types, full error handling, no key material in logs.
```

---

## PROMPT 2 — Bluetooth Layer
### Tool: CLAUDE ACCOUNT 2

```
Build the complete Bluetooth BLE layer for NearLink.

FILE 1: src/core/transport/BluetoothManager.ts

Complete BLE controller with peripheral + central dual mode.

startAdvertising(userIdHash: string, pubKeyFingerprint: string,
                 flags: AvailabilityFlags): Promise<void>
- Build 31-byte advertisement payload (exactly as specified in architecture)
- Start GATT server with BLE_SERVICE_UUID
- Add message write characteristic (WRITE_WITHOUT_RESPONSE)
- Add message notify characteristic (NOTIFY)
- Add device info read characteristic (READ)
- Begin advertising
- Rotate advertisement content every 15 minutes (anti-tracking)

stopAdvertising(): Promise<void>

startScanning(): Promise<void>
- Scan for BLE_SERVICE_UUID advertisements
- Scan in windows: 5s on, 10s off (battery saving)
- Parse 31-byte payloads from discovered devices
- Estimate distance using RSSI + log-distance model
- Update NearbyPeerRepository with discovered peers
- Remove stale peers (last seen > 60 seconds)
- If discovered peer is in contacts AND has pending queue messages:
  auto-connect and deliver

stopScanning(): Promise<void>

connectToPeer(peerId: string): Promise<BLEConnection | null>
- Lookup peer in NearbyPeerRepository for device ID
- Connect with 10 second timeout
- Discover services
- Subscribe to NOTIFY characteristic
- Add to connection pool (max MAX_BT_CONNECTIONS)

sendDirect(packet: EncryptedPacket, peerId: string): Promise<SendResult>
- Serialize packet to binary (CBOR encoding)
- If packet > 512 bytes: fragment into 512-byte chunks
  Frame header: { frameId, totalFrames, frameIndex, messageId }
- Write each frame to WRITE characteristic
- Wait for ACK on NOTIFY characteristic (5s timeout)
- Retry once on timeout
- Return result

receiveMessage(): Observable<EncryptedPacket>
- Listen on NOTIFY characteristic
- Reassemble fragmented messages
- Validate packet integrity
- Emit complete packets

FILE 2: src/core/transport/MeshRouter.ts

ROUTING TABLE: Map<destinationHash, {nextHop, hopCount, quality, lastUpdated}>
SEEN CACHE: LRU(500 entries, 10 min TTL)

route(packet: EncryptedPacket): Promise<SendResult>
- Check if we are the destination → deliver locally
- Check routing table for known next hop → forward directly
- No known route → flood to all connected peers (broadcast)
- Track in SeenCache to prevent loops
- Decrement hopCount, drop if 0

relayPacket(packet: EncryptedPacket, fromPeerId: string): Promise<void>
- Check SeenCache → drop if already seen
- Add to SeenCache
- Check destination match → deliver if ours
- Decrement hopCount → drop if 0
- Relay to all peers EXCEPT the one it came from

canReach(destinationId: string): Promise<boolean>
- Check routing table
- Check if in direct connections
- Return true if any path known

updateRoutingTable(peerId: string, theirPeers: RoutingInfo[]): void
- Exchange routing tables on connect
- Add transitive routes

broadcastToAllPeers(packet: EncryptedPacket): Promise<void>
- Send to all active BLE connections
- Used for group messages and emergency broadcasts

FILE 3: src/core/discovery/ProximityScanner.ts

Unified proximity discovery layer combining BT + LAN.

startDiscovery(): void
- Start BT scanning
- Start LAN discovery
- Merge results, deduplicate by userId
- Filter blocked users
- Emit updates to nearbyStore

stopDiscovery(): void

getNearbyPeers(maxDistanceMeters?: number): DiscoveredPeer[]
- All peers within distance
- Sorted by distance ascending
- Filter out stale (>60s)

estimateDistance(rssi: number, txPower?: number): number
- Log-distance path loss model
- Apply exponential moving average smoothing
- Cap at 200m (RSSI unreliable beyond this)
```

---

## PROMPT 3 — Wi-Fi LAN + Cloud Transports
### Tool: CLAUDE ACCOUNT 2

```
Build Wi-Fi LAN transport and complete Firebase cloud transport.

FILE 1: src/core/transport/LanTransport.ts

startDiscovery(): Promise<void>
- Get local IP via NetworkInfo
- Compute broadcast address
- Create UDP socket on UDP_DISCOVERY_PORT
- Broadcast announce every 30 seconds
- Parse incoming UDP announces from peers
- Build lanPeerTable: Map<userId, {ip, tcpPort, lastSeen}>

startServer(): Promise<number>
- Create TCP server on random port in range TCP_MESSAGE_PORT_RANGE
- On connection: exchange PublicKeyBundles, verify signatures
- Handle incoming message frames (length-prefixed)
- Return assigned port number

send(packet: EncryptedPacket, recipientId: string): Promise<SendResult>
- Get peer's IP + port from lanPeerTable
- Connect TCP if not already connected
- Send length-prefixed frame: [4 bytes length][payload]
- Wait for ACK (5 second timeout)
- Return result

isPeerOnLAN(userId: string): boolean
- Check lanPeerTable
- Must be seen within PEER_STALE_TIMEOUT_MS
- Return true/false

FILE 2: src/core/transport/CloudTransport.ts

send(packet: EncryptedPacket): Promise<SendResult>
- Write to Firestore /messages/{convId}/messages/{msgId}
- Store ONLY the encrypted packet (encryptedContent, nonce, signature)
- Update conversation lastMessage (preview: "New message" — never content)
- Cloud Function triggers push notification
- Return result

subscribeToMessages(convId: string,
                    onMessage: (p: EncryptedPacket) => void): Unsubscribe
- Firestore onSnapshot listener on /messages/{convId}/messages
- Order by serverTimestamp
- Track lastProcessedTimestamp to avoid reprocessing
- On each new doc: call onMessage
- Return unsubscribe function

syncPendingMessages(since: number): Promise<void>
- Query messages with serverTimestamp > since
- Decrypt each and store in local DB
- Update lastSyncTimestamp

FILE 3: src/core/identity/AuthService.ts

signUpWithPhone(phoneE164: string): Promise<ConfirmationResult>
verifyOTP(confirmationResult, code: string): Promise<void>
signUpAnonymous(desiredUsername: string): Promise<void>
  - Check username availability via Cloud Function
  - signInAnonymously()
  - Create Firestore profile
  - Generate device keys and store
signOut(): Promise<void>
upgradeToVerified(phoneE164: string): Promise<void>
  - Link anonymous account to phone
  - Set isVerified = true on profile
onAuthStateChanged(callback): Unsubscribe
deleteAccount(): Promise<void>
  - Delete profile from Firestore
  - Delete auth account
  - Wipe all local data
  - Securely delete keys

FILE 4: src/core/transport/MessageQueue.ts

Persistent offline message queue:
enqueue(packet: EncryptedPacket, recipientId: string): Promise<void>
  - Save to message_queue table in WatermelonDB
  - Notify TransportManager to attempt delivery

getAll(): Promise<MessageQueueItem[]>
  - Return all queued items sorted by created_at
  - Items with attempts > MAX_QUEUE_ATTEMPTS filtered out

remove(id: string): Promise<void>
markFailed(id: string): Promise<void>
  - Increment attempts, update last_attempt_at
count(): Promise<number>

listen for connectivity changes (NetInfo):
  - When any transport becomes available
  - Call TransportManager.flushQueue()
```

---

## PROMPT 4 — ALL SCREENS (Complete UI)
### Tool: CLAUDE ACCOUNT 4

```
Build ALL screens for NearLink with production-quality UI.

DESIGN SYSTEM:
Background:    #0A0E1A  (deep dark navy)
Surface:       #141829
Primary:       #4F8EF7  (electric blue)
Accent:        #00E5A0  (neon green = connected state)
Text:          #FFFFFF
Secondary:     #8A94A6
Border:        #252D3D
BT color:      #4F8EF7  (blue)
LAN color:     #00E5A0  (green)
Cloud color:   #A78BFA  (purple)
Mesh color:    #F59E0B  (amber)

Use react-native-reanimated for all animations.
Use @gorhom/bottom-sheet for modal panels.
All screens are accessible (accessibilityLabel on every interactive element).

━━━ SCREEN: Welcome.tsx

Full-screen animated onboarding:
- Background: SVG animated mesh visualization
  Render 20 random dots on dark background
  Animate lines connecting dots that come within 80px of each other
  Lines pulse opacity 0.3 to 0.8 on 3-second loop
  Represents mesh network visually
- Logo: NearLink wordmark, large, centered at top
- Tagline (Animated.Text, fade in after 800ms):
  "Connect with people around you."
  "Even without internet."
- Three feature cards (staggered slide-up, 200ms delay each):
  Card 1: 📡 "Works Offline — Bluetooth mesh keeps you connected"
  Card 2: 👤 "Real People Nearby — Discover actual profiles around you"
  Card 3: 🔒 "Private by Design — End-to-end encrypted, always"
- Two CTA buttons (appear after 1.5s):
  "Verify with Phone" — full-width, blue gradient, haptic on press
  "Continue Anonymously" — outlined, secondary
- Small text: "Your location is never stored on our servers."

━━━ SCREEN: PhoneEntry.tsx

- Country code picker (searchable, defaults to IN +91)
- Large phone number input (auto-format as user types)
- Real-time validation (10 digits for India)
- Why phone? expandable info card
- Animated "Send OTP" button (enables when valid number)
- Privacy reassurance: "Only used for verification. Hidden from others."

━━━ SCREEN: OTPVerify.tsx

- 6 individual input boxes in a row
- Each box: border highlights on focus, green on valid
- Auto-advance focus on each digit entered
- Auto-submit when 6th digit entered
- Haptic feedback on each digit
- Shake animation on wrong OTP
- 30-second resend countdown with circular progress

━━━ SCREEN: AnonymousSetup.tsx

- Username input with real-time availability check
  Debounce 500ms, show spinner while checking
  Green checkmark when available, red X when taken
- Preview of their QR identity card (updates live as they type)
- "Upgrade to verified later" link
- Continue button (disabled until valid username confirmed)

━━━ SCREEN: ProfileSetup.tsx

- Avatar picker (circle, tap to change, camera/gallery option)
  Default: gradient circle with initials
- Display name input
- Bio textarea with 160-character counter
- Interest tags: horizontal scrolling pill selector
  Tags: Technology, Design, Startup, Art, Music, Sports,
        Travel, Food, Gaming, Education, Finance, Healthcare
  Pick up to 5, selected ones fill with primary color
- "Discoverable to nearby people" prominent toggle (default ON)
- "Set up later" text link at bottom
- "Let's go!" button with confetti animation on press

━━━ SCREEN: Nearby.tsx (SIGNATURE SCREEN — most important)

TOP BAR:
- "People Nearby" title
- Transport status pill (animated):
  When all active:  🔵🟢☁️ "Bluetooth + WiFi + Online"
  When BT only:     🔵 "Bluetooth Only"
  When offline:     ⚫ "Offline — Mesh Active"
  Tap: expand to transport detail panel
- Scanning indicator: small pulsing dot

RADAR VIEW (centered, takes ~60% of screen):
- Large circular SVG visualization
- Center: user's own avatar (small, 40px)
- Three concentric rings: 10m / 50m / 100m
- Ring labels at right side
- Rotating sweep line (full rotation every 3 seconds)
  Color: primary blue, trails off with opacity gradient
- Peer avatars positioned at estimated distance from center
  Scale: positions mapped logarithmically (10m=30% radius, 100m=90%)
  Peer avatars: 44px circles with thin border matching their transport color
  Tap peer: open QuickProfile bottom sheet
- Peers fade in (scale from 0, opacity 0 to 1) on discovery
- Peers pulse out and fade when they disappear

QUICK PROFILE (bottom sheet, appears on peer tap):
- Avatar (large, 80px)
- Display name + verified badge
- Username + distance badge: "~8m away"
- Bio (1 line truncated)
- Top 3 interest tags as pills
- Transport badge: "Via Bluetooth" or "Via WiFi" or "Mesh (2 hops)"
- Two action buttons:
  "Message" → respects permission level (send request if needed)
  "View Full Profile" → navigate to ViewProfile

PEER LIST (below radar, scrollable):
- All nearby peers as list cards
- Sort by distance
- Each card: avatar + name + distance + tags + transport badge
- Better for dense environments than radar

━━━ SCREEN: Messages.tsx

- Search bar (search name or username)
- Filter tabs: All | Unread | Nearby (peers who are currently nearby)
- Conversation list items:
  Left: avatar with online indicator (green dot if online)
  Center: name (bold if unread), last message preview, timestamp
  Right: unread count badge, transport badge (tiny icon)
  Preview: "New message" for E2EE chats (not actual content)
- Nearby conversations have subtle blue left border glow
- Swipe gestures:
  Right → Archive
  Left → Delete with confirmation
- Empty state illustration + "Find people nearby to start chatting"
- FAB "+" button: compose new message (search or browse nearby)

━━━ SCREEN: Chat.tsx

HEADER:
- Avatar + name + verified badge
- Subtitle: "Connected via [transport]" (live, updates)
- Three-dot menu: View Profile | Disappearing Messages | 
  Search in Conversation | Block User | Clear Chat

MESSAGE LIST (FlatList, inverted):
- Sent messages: right-aligned, blue gradient background
- Received: left-aligned, surfaceElevated background
- Message content (decrypted) displayed as text
- Timestamps visible on press (toggle)
- Long press → reaction picker overlay + Reply/Copy/Delete menu
- Reply preview: quoted message above input
- Delivery status icons (sent messages only):
  ⏳ Sending, ✓ Sent, ✓✓ gray Delivered, ✓✓ blue Read,
  ✗ Failed (tap to retry), 📶 Queued offline
- Transport badge on each message (very small, 10px, muted opacity):
  🔵 BT, 🟢 LAN, ☁️ Cloud, 🕸️ Mesh
- Mesh messages: small caption below "Arrived via mesh (3 hops)"
- Date separators between days
- Encryption notice: "Messages are end-to-end encrypted"
- System messages for: key verification, contact accepted

INPUT BAR:
- Rounded multiline input (grows up to 4 lines)
- Left: emoji button
- Right: send button (blue arrow, animates on send)
- Mic button: hold to record voice note (MVP: placeholder)
- Input lifts above keyboard (KeyboardAvoidingView)
- Draft saved to store on every keystroke

━━━ SCREEN: ViewProfile.tsx

- Large avatar (110px, tap for fullscreen)
- Display name (large, bold)
- Username (@handle, muted)
- Verified badge with tooltip: "Phone number verified"
- Bio text (full, 160 chars max)
- Interest tags as pills (row wrap)
- Links (each with icon: LinkedIn, GitHub, website, Twitter)
- Security section:
  Key fingerprint (monospace, shortened): "A1B2:C3D4:E5F6:0718"
  "Verify in person" button → shows emoji SAS string
- Stats row: "Joined [month year]" | "Reputation: [score]" | "[N] mutual"
- Transport availability: small badge "Bluetooth Available" (if nearby)

Action buttons:
- "Message" (primary, full width) — checks permission level:
  open: go directly to chat
  request: show "Send Connection Request" sheet
  private: "This user only accepts messages from contacts"
- "Connect" / "Pending" / "Connected" (secondary)
- Block/Report in three-dot menu

━━━ SCREEN: QRCard.tsx

Full-screen beautiful identity card:
- Dark card with primary gradient border (electric blue)
- Mesh animation background (same as Welcome, subtle)
- User avatar (80px, centered above QR)
- Large QR code (200x200px) containing:
  JSON: { userId, publicKeyFingerprint, username, version }
- Display name below QR
- Username (@handle)
- Verified badge if applicable
- "Scan to connect with me on NearLink" subtitle
- Share button: saves as image + opens share sheet
- The visual design should make users WANT to share this

━━━ SCREEN: ScanQR.tsx

- Full-screen camera view
- QR scanning frame (animated corner brackets)
- Scanning line animation (moves top to bottom, loops)
- On QR detected: vibrate + success tone
- Profile card slides up from bottom:
  Shows their profile card
  "Connect" button → send connection request
  "Message" button (if permitted)
- Flashlight toggle button (bottom right)
- "Enter username manually" text button at bottom

━━━ SCREEN: Feed.tsx

- Filter bar: All | Opportunities | Events | Questions | Posts
- Radius selector: 100m | 1km | 5km | City
- Feed cards (clean, card layout):
  Header row: avatar + name + distance + time
  Type badge: colored (Opportunity=blue, Event=orange, Question=yellow)
  Title (bold, 2 lines max)
  Content (3 lines, ellipsis)
  Tags row
  Footer: reactions (emoji counts) + comment count + transport badge
  "Online" indicator on posts from nearby users
- Pull to refresh
- Infinite scroll (load 20 at a time)
- FAB: "+" → Create Post
- Empty state when no nearby posts

━━━ SCREEN: Settings.tsx

Sections with proper grouping:
Profile: tap to edit
Account: phone verification, username change, linked accounts
Privacy: full section (see below)
Security: E2EE keys, PIN, biometric lock
Notifications: granular per-type toggles
Mesh & Bluetooth: relay mode, scanning preferences
Data & Storage: clear cache, export data
About: version, open source, privacy policy

━━━ SCREEN: Privacy.tsx

- Discoverable toggle (large, prominent, with explanation)
  "OFF = No one can see you in People Nearby"
- Permission level selector:
  Three card options with icons and descriptions:
  Open:    "Anyone can message you directly"
  Request: "New people must send a request first" (recommended)
  Private: "Only your approved contacts can message you"
- Show distance accuracy: Exact / Approximate / Hidden
- Stealth mode: "See others without being seen yourself"
  Warning: "You cannot receive offline messages in stealth mode"
- Location precision for feed: Exact / Approximate

All screens: TypeScript strict, reanimated animations,
accessibility labels, dark theme, offline-graceful,
no TODOs, no placeholder content.
```

---

## PROMPT 5 — Database + State
### Tool: CLAUDE ACCOUNT 1

```
Build the complete WatermelonDB database and Zustand state management.

FILE 1: src/db/schema.ts
Complete WatermelonDB appSchema with all tables from the architecture doc.
Every field correctly typed as 'string' | 'number' | 'boolean'.
All foreign key fields marked with: { isIndexed: true }

FILE 2: src/db/models/Message.ts
WatermelonDB Model class for Message:
- All @field decorators for database fields
- @date for timestamp fields
- @relation for conversation relationship
- @lazy computed:
  get isFromMe(): returns true if senderId matches current user
  get displayContent(): returns content or "Message" (for E2EE)
  get formattedTime(): date-fns format 'h:mm a'
  get isExpired(): expiresAt check
  get transportIcon(): emoji based on transportUsed
- @action methods: markRead(), softDelete(), updateReaction()

Create same structure for:
User.ts, Conversation.ts, NearbyPeer.ts, FeedPost.ts, MessageQueueItem.ts

FILE 3: src/db/database.ts
WatermelonDB singleton with SQLiteAdapter.
Export: database instance

FILE 4: src/db/repositories/MessageRepository.ts
All CRUD operations for messages:
save, get, getList (paginated), markRead, delete,
getUnreadCount, searchText

FILE 5: src/db/repositories/ConversationRepository.ts
getOrCreate, updateLastMessage, archive, getAll (sorted)

FILE 6: src/db/repositories/NearbyPeerRepository.ts
upsert, getAll, removeStale, getByUserId

FILE 7: src/store/authStore.ts
interface AuthState:
  user: FirebaseUser | null
  profile: UserProfile | null
  deviceKeys: DeviceKeyPair | null
  isAuthenticated, isLoading, error
  Actions: setUser, setProfile, setKeys, clearAuth, updateProfile

FILE 8: src/store/nearbyStore.ts
interface NearbyState:
  peers: Map<string, DiscoveredPeer>
  isScanning, bluetoothStatus, wifiStatus, cloudStatus
  meshNodeCount, activeTransports: Set<TransportLayer>
  Actions: updatePeer, removePeer, clearStale, setScanning

FILE 9: src/store/messagingStore.ts
interface MessagingState:
  activeConversationId: string | null
  drafts: Map<string, string>
  pendingMessages: Map<string, Message>
  typingIndicators: Map<string, number>
  Actions: setActiveConversation, setDraft, addPending, resolvePending

FILE 10: src/store/settingsStore.ts
Persisted to MMKV. All settings with defaults.
interface SettingsState with all settings fields.
updateSetting action with type safety (generic K extends keyof SettingsState)
resetToDefaults action

FILE 11: src/hooks/useMessages.ts
Reactive WatermelonDB hook for messages in a conversation.
Returns: { messages: Message[], loading: boolean }
Auto-updates when DB changes.

Similar hooks: useConversations, useNearbyPeers, useFeedPosts
```

---

## PROMPT 6 — Firebase Cloud Functions
### Tool: CLAUDE ACCOUNT 3

```
Build all Firebase Cloud Functions for NearLink backend.

All in TypeScript. All idempotent. All rate-limited. No PII in logs.

FUNCTION 1: onUserCreate (Firestore trigger)
  Trigger: new document in /users/{userId}
  Actions:
  - Create /presence/{userId} with status: 'offline'
  - Create /keyRegistry/{userId} with user's publicKey and signingKey
  - Send welcome FCM notification if fcmToken present
  - Log: user created (userId only, no personal data)

FUNCTION 2: onMessageCreated (Firestore trigger)
  Trigger: new document in /messages/{convId}/messages/{msgId}
  Actions:
  - Get conversation doc to find participants
  - Identify recipient (participant who is not sender)
  - Get recipient's FCM token from /users/{recipientId}.fcmToken
  - Send FCM notification:
    title: sender's displayName (from /users/{senderId}.displayName)
    body: "New message"   ← NEVER actual content
    data: { type: 'message', conversationId: convId, messageId: msgId }
    android.priority: 'high'
    apns.headers['apns-priority']: '10'
  - Update conversation lastMessage.timestamp
  - Do NOT update lastMessage.preview with actual content

FUNCTION 3: onConnectionRequest (Firestore trigger)
  Trigger: new /connectionRequests/{reqId}
  Actions:
  - Get requester's displayName for notification
  - Send FCM to recipient:
    title: "[Name] wants to connect"
    body: "Tap to view their profile"
  - Check if recipient has blocked requester → skip notification

FUNCTION 4: cleanupExpiredContent (scheduled, daily 2 AM IST)
  - Delete messages where expiresAt < now()
  - Delete feedPosts where expiresAt < now()
  - Delete connectionRequests older than 30 days
  - Delete presence docs with lastOnline > 90 days
  - Log count of deleted items

FUNCTION 5: moderateFeedPost (Firestore trigger)
  Trigger: new /feedPosts/{postId}
  Actions:
  - Basic keyword filter (load banned words from /config/moderation)
  - If flagged: set moderationStatus = 'flagged', isVisible = false
  - Update post doc (do not delete — human review possible)

FUNCTION 6: checkUsernameAvailability (HTTPS callable)
  Input: { username: string }
  Validate: 3-30 chars, alphanumeric + underscore
  Check /users where username == input
  Rate limit: 10 calls per minute per auth UID
  Return: { available: boolean, message?: string }

FUNCTION 7: publishPublicKey (HTTPS callable)
  Auth required.
  Input: { publicKey: string, signingKey: string }
  Validate base64 format and key lengths
  Upsert /keyRegistry/{userId}:
    { publicKey, signingKey, previousKey (old value), updatedAt }
  Return: { success: true }

FUNCTION 8: updateReputation (HTTPS callable)
  Auth required. Caller must be participant in interaction.
  Input: { targetUserId: string, interactionType: string }
  Validate caller had legitimate interaction with target
  Rate limit: 1 reputation update per caller-target pair per 24 hours
  Atomically increment reputationScore using FieldValue.increment(1)
  Cap at 10000
  Return: { newScore: number }

FUNCTION 9: reportUser (HTTPS callable)
  Auth required. Caller cannot be target.
  Input: { targetId, reason, evidence?: string }
  Create /reports/{reportId} document
  Count reports against target in last 30 days
  If count >= 3: set /users/{targetId}.autoSuspended = true
  If count >= 10: set /users/{targetId}.banned = true
  Return: { reported: true }

FUNCTION 10: emergencyBroadcast (HTTPS callable)
  Auth required. isVerified must be true.
  Input: { message, location: GeoPoint }
  Rate limit: 1 per verified user per 24 hours
  Send FCM to topic: geohash-[precision5 of location]
  notification: { title: "⚠️ NearLink Alert", body: message }
  Log: userId (hashed), timestamp, geohash (no message content)
  Return: { sent: true }
```

---

## PROMPT 7 — Security Layer
### Tool: CLAUDE ACCOUNT 1

```
Build the complete security layer for NearLink.

FILE 1: src/core/security/SecurityManager.ts

Anti-tracking advertisement rotation:
generateRotatingId(userId: string): string
  - Hash(userId + salt + Math.floor(Date.now() / BLE_AD_ROTATION_MS))
  - Changes every 15 minutes
  - Only contacts with shared keys can map to real userId

scheduleRotation(): void
  - Schedule advertisement restart every 15 minutes
  - Regenerate rotating ID
  - Update GATT server advertisement

getAnonymousDeviceId(): string
  - Hash(deviceId + 'nearlink' + weekNumber)
  - Changes weekly
  - Never tied to real user ID in unencrypted channels

FILE 2: src/core/security/PermissionManager.ts

evaluateMessagePermission(senderId, recipientProfile): MessagePermission
  - Check: is sender blocked → return BLOCKED
  - Check recipientProfile.permissionLevel:
    'open' → ALLOWED
    'request' → check if sender is in recipient's contacts → ALLOWED or REQUIRES_REQUEST
    'private' → ALLOWED only if contact with 'accepted' status
  - Return: { permission: 'ALLOWED' | 'REQUIRES_REQUEST' | 'BLOCKED', reason }

canDiscover(discovererId, targetProfile): boolean
  - target.isDiscoverable = false → false
  - target has blocked discoverer → false
  - target in stealth mode → false
  - else → true

FILE 3: src/core/security/ContentSafety.ts

scanText(text: string): ContentScanResult
  - Check local banned keyword list (loaded from constants)
  - Check for phone number patterns (prevent number harvesting in feed)
  - Check for suspicious URL patterns
  - Return: { safe: boolean, flags: string[], severity }

sanitizeUsername(input: string): string | null
  - Allow only: a-z, A-Z, 0-9, underscore
  - Min MIN_USERNAME_LENGTH, Max MAX_USERNAME_LENGTH
  - No consecutive underscores
  - Cannot start or end with underscore
  - Return null if invalid

sanitizeText(input: string): string
  - Remove null bytes and control characters (except newlines)
  - Normalize Unicode (NFC)
  - Trim leading/trailing whitespace
  - Truncate to maximum length

FILE 4: src/core/security/BiometricLock.ts

isEnabled(): Promise<boolean>
enable(): Promise<void>
disable(pin: string): Promise<void>
authenticate(): Promise<AuthResult>
  - Use react-native-biometrics
  - Face ID (iOS) / Fingerprint (Android)
  - Fallback to PIN on biometric failure

lockApp(): void
  - Clear in-memory decrypted keys from authStore
  - Navigate to LockScreen

FILE 5: src/core/security/ReportingSystem.ts

reportUser(targetId, reason, evidence?): Promise<void>
  - Create local record of report
  - If online: submit to Firestore via Cloud Function
  - If offline: queue for next sync
  - Immediately block target locally (even before cloud sync)

blockUser(targetId): Promise<void>
  - Add to blockedUsers in profile (Firestore update)
  - Update local DB: users.is_blocked = 1
  - Remove from nearbyStore
  - Stop all delivery from this user
  - Remove from conversations view (don't delete — preserve evidence)

FILE 6: src/core/security/AuditLog.ts

logEvent(event: SecurityEvent): void
  - Append to local encrypted audit log
  - Store in WatermelonDB (security_events table — add to schema)
  - For severity='critical': also trigger Sentry breadcrumb

getLog(limit?: number): SecurityEvent[]
exportLog(): Promise<string>  // JSON, PII-free

All security code:
- Zero console.log of key material
- All errors caught and handled (no unhandled rejections)
- Fail secure on any ambiguous state
```

---

## PROMPT 8 — Native Modules
### Tool: CLAUDE ACCOUNT 4

```
Build all required native modules for NearLink.

ANDROID: android/app/src/main/java/com/nearlink/

FILE 1: NearLinkBLEModule.kt
React Native native module for Android GATT peripheral:
- Extends ReactContextBaseJavaModule
- Uses BluetoothGattServer, BluetoothGattService,
  BluetoothGattCharacteristic, BluetoothLeAdvertiser

@ReactMethod functions:
startGATTServer(serviceUUID, charUUIDs, promise)
  - Create BluetoothGattServer
  - Add service with characteristics (WRITE_NO_RESPONSE, NOTIFY, READ)
  - Return success/error

stopGATTServer(promise)

notifyConnected(charUUID, deviceAddress, data, promise)
  - BluetoothGattServer.notifyCharacteristicChanged

RN Events emitted:
  NearLinkBLE_CharWritten: { deviceAddress, charUUID, data_base64 }
  NearLinkBLE_DeviceConnected: { deviceAddress }
  NearLinkBLE_DeviceDisconnected: { deviceAddress }

Handle: Android 12 requires BLUETOOTH_CONNECT permission before connect
Handle: Foreground service for background BLE

FILE 2: UDPSocketModule.kt
React Native native module for UDP:
- Uses DatagramSocket, DatagramPacket

@ReactMethod functions:
createSocket(port, promise)  → returns socketId
send(socketId, data, host, port, promise)
startListening(socketId, callback)
stopListening(socketId)
close(socketId)

RN Events: UDPSocket_DataReceived: { socketId, data_base64, from_host, from_port }

FILE 3: SecureStorageModule.kt
Android Keystore wrapper:
storeKey(alias, data, promise)
  - KeyStore.getInstance("AndroidKeyStore")
  - AES/GCM/NoPadding cipher
  - Store encrypted data in SharedPreferences
retrieveKey(alias, promise)
deleteKey(alias, promise)
isKeyPresent(alias, promise)

iOS: ios/NearLink/

FILE 4: CoreBluetoothPeripheralModule.swift
CBPeripheralManager implementation:
startAdvertising(serviceUUID, advertisementData, resolve, reject)
stopAdvertising(resolve, reject)
startGATTService(serviceUUID, characteristics: [[String: Any]], resolve, reject)
sendDataToSubscriber(charUUID, data: String, resolve, reject)
  - CBPeripheralManager.updateValue(_, for:, onSubscribedCentrals:)

Handle: iOS background state preservation (CBPeripheralManagerOptionRestoreIdentifierKey)
Handle: iOS 13+ BLE background constraints

FILE 5: NetworkFrameworkModule.swift
NWListener + NWConnection wrapper:
startUDPListener(port, resolve, reject)
sendUDPBroadcast(data, port, resolve, reject)
  - NWEndpoint.hostPort with broadcast address
startTCPServer(port, resolve, reject)  → returns assignedPort
connectTCP(host, port, resolve, reject)  → returns connectionId
sendTCP(connectionId, data, resolve, reject)
close(connectionId)

Events: NetworkFW_UDPData, NetworkFW_TCPConnection, NetworkFW_TCPData

All native modules:
- Proper error handling → reject promise with descriptive error
- Thread safety (UI on main, heavy work on background)
- Cleanup on app termination
- Permissions checked before operations
```

---

## PROMPT 9 — Push Notifications + Background
### Tool: CLAUDE ACCOUNT 3

```
Build push notifications and background processing.

FILE 1: src/core/notifications/NotificationService.ts

initialize(): Promise<void>
  - Request FCM permission
  - Get FCM token
  - Save token to Firestore /users/{userId}.fcmToken
  - Setup Android notification channels:
    'nearlink_messages': high priority, sound, vibrate
    'nearlink_nearby': low priority, silent
    'nearlink_emergency': max priority, full-screen intent
  - Register foreground message handler (in-app banner)
  - Register background message handler (OS notification)
  - Register notification open handler (deep link to conversation)

handleForegroundMessage(message: RemoteMessage): void
  - Parse data: { type, conversationId, messageId }
  - type='message': show in-app banner, decrypt and store in DB
  - type='connection_request': show in-app alert
  - Update unread count in store

handleBackgroundMessage(message: RemoteMessage): Promise<void>
  - Show OS notification (title: sender name, body: "New message")
  - Decrypt and store in local DB
  - Update badge count

handleNotificationOpen(notification: InitialNotification): void
  - Navigate to correct screen based on type
  - type='message': navigate to Chat with conversationId
  - type='connection_request': navigate to ViewProfile

updateFCMToken(): Promise<void>
  - Called on token refresh
  - Update Firestore

FILE 2: src/core/notifications/InAppBanner.tsx
Custom in-app notification banner:
- Slides down from top (spring animation)
- Shows avatar + sender name + "New message"
- Tap → navigate to conversation
- Swipe up → dismiss
- Auto-dismiss after 4000ms
- Queue: show max 3 banners
- Provider pattern: wrap app with NotificationBannerProvider

FILE 3: Background task (src/core/background/BackgroundSync.ts)
Using react-native-background-fetch:

configure(): Promise<void>
  - Set minimumFetchInterval: 15 minutes
  - Enable enableHeadless for Android

onBackgroundFetch(): Promise<void>
  - Duration must be < 20 seconds (iOS hard limit)
  - Step 1 (5s): Quick BLE scan — check for mesh messages
  - Step 2 (5s): Process MessageQueue — attempt delivery
  - Step 3 (5s): Sync last 5 minutes of cloud messages
  - Step 4 (5s): Clean stale nearby peers from DB
  - Call BackgroundFetch.finish() when done
```

---

## PROMPT 10 — Feed + Geo
### Tool: CLAUDE ACCOUNT 3

```
Build the local opportunity feed system.

FILE 1: src/core/feed/GeoService.ts

getCurrentLocation(): Promise<Coordinates>
  - expo-location, high accuracy
  - Cache 5 minutes (battery saving)
  - Fallback to last known

computeGeohash(lat, lng, precision): string
  - Geohash encoding (precision 5 ≈ 4km², precision 7 ≈ 150m²)

getNearbyGeohashes(centerLat, centerLng, radiusMeters): string[]
  - Compute prefix range for radius
  - Return array of geohash prefixes for Firestore range query

haversineDistance(coord1: Coordinates, coord2: Coordinates): number
  - Returns meters
  - Used for client-side distance filtering after geohash query

FILE 2: src/core/feed/FeedService.ts

createPost(data: CreatePostInput): Promise<FeedPost>
  - Validate content (ContentSafety.scanText)
  - Get current location (GeoService.getCurrentLocation)
  - Compute geohash at precision 7
  - Set expiresAt: now + 7 days (opportunity) or 24 hours (event)
  - Save to local WatermelonDB first (offline-first)
  - If online: write to Firestore /feedPosts
  - If nearby peers via BT: broadcast via MeshRouter

getFeedForLocation(lat, lng, radiusMeters): Promise<FeedPost[]>
  - Get geohash prefixes for radius
  - Firestore query: where geohash >= prefix, geohash <= prefix + '\uf8ff'
  - Client-side filter by exact haversine distance
  - Also merge local WatermelonDB posts (for offline posts received via mesh)
  - Sort: recency weighted with proximity score

getLocalFeed(): FeedPost[]
  - From WatermelonDB only
  - Used when offline
  - Includes posts received via BT mesh from nearby users

distributeViaMesh(post: FeedPost): void
  - Serialize post to compact JSON
  - Create MeshPacket with type='feed_post'
  - Set TTL: 3 hops, 1 hour
  - MeshRouter.broadcastToAllPeers(packet)

reactToPost(postId, emoji): Promise<void>
deletePost(postId): Promise<void>
reportPost(postId, reason): Promise<void>
```

---

# PART 5: DEPLOYMENT SETUP

## PROMPT 11 — Deployment
### Tool: CODEX

```
Create all deployment configuration for NearLink.

FILE 1: .github/workflows/android-release.yml
GitHub Actions for Android:
- Setup JDK 17, Node 20, Android SDK
- Decode keystore from GitHub Secret: ANDROID_KEYSTORE_BASE64
- Run tests: npx jest --passWithNoTests
- Build: ./gradlew bundleRelease -PMYAPP_UPLOAD_STORE_PASSWORD=${{ secrets.STORE_PASSWORD }}
- Upload AAB to Google Play Internal Testing (Fastlane supply)
- Upload APK as release artifact

FILE 2: .github/workflows/ios-release.yml
GitHub Actions for iOS:
- Setup Xcode 15, install pods
- Import certificates from GitHub Secrets
- Build: xcodebuild archive
- Export IPA
- Upload to TestFlight via Fastlane pilot

FILE 3: android/app/build.gradle
- minSdkVersion: 24 (Android 7+)
- targetSdkVersion: 34
- Split APKs by ABI to reduce download size
- ProGuard rules for React Native + WatermelonDB
- Signing config from environment variables

FILE 4: ios/NearLink/Info.plist
All UIBackgroundModes:
  bluetooth-central, bluetooth-peripheral,
  fetch, remote-notification
All NSUsageDescription strings (complete, reviewer-friendly)
NSLocalNetworkUsageDescription for LAN discovery

FILE 5: PRIVACY_POLICY.md
Complete privacy policy:
- What is collected: username, display name, public keys, messages (encrypted)
- What is NOT collected: message content (E2EE), precise location (only geohash)
- Bluetooth data: not stored, used only for local proximity detection
- Right to deletion (complete account deletion functionality)
- Indian PDPB and GDPR alignment
- Contact for data requests

FILE 6: STORE_LISTING.md
For Google Play and App Store:
- Short description (80 chars)
- Full description (emphasize offline, E2EE, India, BT mesh)
- Keywords for both stores
- Screenshot descriptions (5 per platform)
- Privacy policy URL
- Support URL
- Content rating: Everyone (no adult content)

FILE 7: LAUNCH_CHECKLIST.md
Pre-launch checklist:
Firebase configuration, FCM setup, keystore creation,
all API keys secured in GitHub Secrets,
Firebase security rules deployed,
Cloud Functions deployed and tested,
Privacy policy URL active,
App icons and splash screen final,
E2E testing on real devices (not just simulator),
Beta test with 20 users before public launch
```

---

# PART 6: ACCOUNT ROTATION GUIDE

```
╔══════════════════════════════════════════════════════════════╗
║              BUILD SCHEDULE (4 Weeks)                        ║
╠══════════════════════════════════════════════════════════════╣
║ W1 Day 1-2 │ Codex:      Prompt 0  (Foundation, configs)    ║
║            │ Claude Acc1: Prompt 1 (Crypto — most critical) ║
╠══════════════════════════════════════════════════════════════╣
║ W1 Day 3-5 │ Claude Acc2: Prompt 2 (Bluetooth + Mesh)       ║
║            │ Claude Acc2: Prompt 3 (LAN + Cloud transports) ║
╠══════════════════════════════════════════════════════════════╣
║ W2 Day 1-4 │ Claude Acc4: Prompt 4 (ALL Screens — largest)  ║
║            │ Split across days, one section per session     ║
╠══════════════════════════════════════════════════════════════╣
║ W2 Day 5-7 │ Claude Acc1: Prompt 5 (Database + State)       ║
╠══════════════════════════════════════════════════════════════╣
║ W3 Day 1-3 │ Claude Acc3: Prompt 6 (Cloud Functions)        ║
║            │ Claude Acc3: Prompt 9 (Push + Background)      ║
╠══════════════════════════════════════════════════════════════╣
║ W3 Day 4-6 │ Claude Acc1: Prompt 7 (Security — critical)    ║
║            │ Claude Acc3: Prompt 10 (Feed + Geo)            ║
╠══════════════════════════════════════════════════════════════╣
║ W3 Day 7   │ Claude Acc4: Prompt 8 (Native Modules)         ║
╠══════════════════════════════════════════════════════════════╣
║ W4 Day 1-2 │ Claude Acc3: Prompt 9 (Notifications)          ║
║            │ Codex: Prompt 11 (Deployment)                  ║
╠══════════════════════════════════════════════════════════════╣
║ W4 Day 3-5 │ All accounts: Integration testing + bug fixes  ║
╠══════════════════════════════════════════════════════════════╣
║ W4 Day 6-7 │ Real device testing, TestFlight beta release   ║
╚══════════════════════════════════════════════════════════════╝
```

---

# PART 7: COMPLETE TEST CHECKLIST

```
CRYPTO LAYER:
[ ] Key generation produces valid X25519 and Ed25519 keys
[ ] Keys saved with PIN → loaded with correct PIN → match original
[ ] Keys saved with PIN → loaded with wrong PIN → returns null (not error)
[ ] 5 wrong PINs → lockout triggers for 30 minutes
[ ] Encrypt on Device A → decrypt on Device B → plaintext matches
[ ] Encrypt → tamper ciphertext → decrypt returns null
[ ] Sign message → verify → true
[ ] Sign → tamper → verify → false
[ ] SAS: same key pair on two devices → same emoji string
[ ] Conversation key cached → reused → correct decryption

BLUETOOTH LAYER:
[ ] Device A advertises → Device B scanner detects A's payload
[ ] Parsed advertisement contains correct userId hash and flags
[ ] Advertisement ID rotates every 15 minutes (log and verify)
[ ] Device A connects to B → message sent → B receives → ACK returned
[ ] Large message (>512 bytes) fragmented → reassembled correctly
[ ] Mesh relay: A (no direct route) → B (relay) → C (destination)
[ ] SeenCache: same messageId received twice → second dropped
[ ] hopCount 0 → packet dropped, not relayed
[ ] BLE scan window respected: 5s on, 10s off

WI-FI LAN LAYER:
[ ] A and B on same Wi-Fi → both appear in LAN discovery
[ ] UDP broadcast received → peer added to lanPeerTable
[ ] TCP connection → handshake → message → ACK → delivered
[ ] A and B on different networks → no LAN discovery
[ ] Peer not seen for 60s → removed from LAN table

TRANSPORT MANAGER:
[ ] BT direct available → uses BT_DIRECT
[ ] BT mesh reachable → uses BT_MESH
[ ] LAN available → uses WIFI_LAN
[ ] Internet only → uses CLOUD
[ ] No connectivity → message queued
[ ] Queue flush: connectivity restores → all queued messages delivered
[ ] Transport badge on UI updates live to reflect actual transport used

SECURITY:
[ ] Firestore rule: User A cannot read User B's conversation
[ ] Firestore rule: User A cannot write to User B's profile
[ ] Report user: blocked immediately in local DB
[ ] Stealth mode: not visible in others' nearby radar
[ ] Permission level=request: stranger gets REQUEST flow, not direct chat

END-TO-END FLOWS:
[ ] New user (phone): sign up → OTP → profile → key gen → main app
[ ] New user (anon): username → QR → profile → main app
[ ] User A sees User B on radar → sends request → B accepts → chat works
[ ] Offline: A sends to B → queued → A goes online → delivers
[ ] A creates feed post → nearby B sees it on feed
[ ] A generates QR → B scans → B's connection request sent to A
[ ] Emergency broadcast → all nearby users receive FCM notification
```
