# NearLink — Hybrid Proximity Social Network

## Overview
NearLink is an Expo mobile app (iOS + Android + web preview) — a proximity-based social network that works via Bluetooth mesh, Wi-Fi LAN, and cloud transport. Users discover real people nearby, send E2EE encrypted messages, browse a hyper-local feed, and share QR identity cards.

## Architecture

### Stack
- **Runtime**: Expo SDK ~54, Expo Router (file-based), React Native 0.81.5
- **State**: React Context (AppContext) with AsyncStorage persistence
- **Crypto**: TweetNaCl (X25519 ECDH + XSalsa20-Poly1305) for E2EE
- **Animations**: react-native-reanimated 4.1.1
- **Icons**: @expo/vector-icons (Feather)
- **QR**: react-native-qrcode-svg for display, expo-camera for scanning
- **Fonts**: Inter (400/500/600/700) via @expo-google-fonts/inter

### Design System
Dark navy theme — no light mode:
- Background: `#0A0E1A`
- Surface: `#141829` / `#1C2235`
- Primary (electric blue): `#4F8EF7`
- Accent (neon green): `#00E5A0`
- Text secondary: `#8A94A6`

### Transport Simulation
`services/transport.ts` simulates BLE/LAN/Cloud routing:
- `bt_direct` — direct Bluetooth peer (0–1 hop)
- `bt_mesh` — Bluetooth relay (2–7 hops)
- `wifi_lan` — Wi-Fi LAN P2P
- `cloud` — internet relay fallback
- `queued` — offline queue

### Key Files
```
artifacts/nearlink/
├── app/
│   ├── _layout.tsx              # Root layout with AppProvider
│   ├── index.tsx                # Auth redirect
│   ├── (auth)/                  # Auth flow screens
│   │   ├── welcome.tsx          # Animated mesh welcome
│   │   ├── phone.tsx            # Phone entry + country code
│   │   ├── otp.tsx              # OTP verification (demo: 123456)
│   │   ├── anonymous.tsx        # Anonymous username setup
│   │   └── profile-setup.tsx   # Profile creation
│   ├── (tabs)/                  # Main app tabs
│   │   ├── index.tsx            # Nearby radar (signature screen)
│   │   ├── messages.tsx         # Conversations list
│   │   ├── feed.tsx             # Local hyper-geo feed
│   │   └── profile.tsx         # Own profile
│   ├── chat/[id].tsx           # Chat screen (E2EE)
│   ├── view-profile/[id].tsx   # Peer profile + SAS verification
│   ├── qr-card.tsx             # QR identity card
│   ├── create-post.tsx         # Create feed post
│   └── settings/               # Settings screens
├── components/
│   ├── MeshBackground.tsx      # Animated SVG mesh network
│   ├── RadarView.tsx           # Proximity radar with sweep
│   ├── TransportBadge.tsx      # BT/LAN/Cloud transport indicator
│   ├── PeerCard.tsx            # Nearby peer card
│   ├── MessageBubble.tsx       # Chat bubble with delivery icons
│   ├── ConversationItem.tsx    # Conversation list row
│   └── FeedCard.tsx            # Feed post card
├── context/
│   └── AppContext.tsx          # Auth + Nearby + Messaging + Feed state
├── services/
│   ├── crypto.ts               # TweetNaCl E2EE (X25519 + SAS verification)
│   ├── storage.ts              # AsyncStorage helpers
│   └── transport.ts            # Transport layer simulation
├── types/index.ts              # All TypeScript interfaces
└── constants/colors.ts         # NearLink dark theme tokens
```

## Auth Flow
1. Welcome → feature cards + mesh background
2. Phone → country code picker + 10-digit input
3. OTP → 6-box verification (demo code: **123456**)
4. Anonymous → username claim with live availability check
5. Profile Setup → display name, bio, tags, avatar color, discoverability

## Mock Data
Pre-seeded on first login:
- **6 nearby peers**: Arjun (8m, BT), Priya (23m, BT), Kaito (47m, BT), Ana (68m, WiFi), Meera (85m, WiFi), Raj (112m, BT)
- **2 conversations** with Arjun and Priya (with message history)
- **4 feed posts**: opportunity, event, question, post types

## Running
The Expo app runs via the `artifacts/nearlink: expo` workflow on port 18395.
- Web preview available in the preview pane
- Scan the QR code in the console with Expo Go for native device testing
- OTP demo code: `123456`
