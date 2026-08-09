<div align="center">
  <img src="https://readme-typing-svg.demolab.com?font=Inter&weight=600&size=40&pause=1000&color=06B6D4&center=true&vCenter=true&width=800&lines=NearLink;Hyper-Local+Connectivity;Offline-First+Peer+Discovery" alt="Typing SVG" />
  
  <br/>

  [![Status](https://img.shields.io/badge/Status-Active_Development-06B6D4?style=for-the-badge&logo=statuspage)](#)
  [![Language](https://img.shields.io/badge/Language-TypeScript-3178C6?style=for-the-badge&logo=typescript)](#)
  [![Framework](https://img.shields.io/badge/Framework-Expo_React_Native-000020?style=for-the-badge&logo=expo)](#)
  [![License](https://img.shields.io/badge/License-MIT-000000?style=for-the-badge&logo=opensourceinitiative)](#)
</div>

<br/>

<div align="center">
  <a href="#-exterior--project-overview">🏢 Exterior</a> •
  <a href="#-reception--about-the-project">🚪 Reception</a> •
  <a href="#-vision-floor">👔 Vision</a> •
  <a href="#-product-floor">📦 Product</a> •
  <a href="#-engineering-floor">⚙️ Engineering</a> •
  <a href="#-operations-room">📊 Operations</a> •
  <a href="#-command-center">🎯 Command Center</a>
</div>

<br/>

---

## 🏢 Exterior — Project Overview

| Attribute | Details |
| :--- | :--- |
| **Project Name** | NearLink |
| **Version** | `1.0.0-beta` |
| **Status** | Active Development |
| **Type** | Hyper-Local P2P Communication App |
| **Primary Stack** | React Native, Expo, TypeScript |
| **Repository** | [prithishmisra23/NearLink](https://github.com/prithishmisra23/NearLink) |

> *"Stay connected when the grid goes down. True hyper-local peer-to-peer communication."*

---

## 🚪 Reception — About the Project

**NearLink** is a privacy-first, offline-capable mobile application designed to connect users via proximity networks (Bluetooth/WiFi Direct). It allows users to discover peers nearby, send secure messages, and post to a localized feed without requiring an active internet connection.

### User Mapping
| User Persona | Primary Use Case |
| :--- | :--- |
| **Festival Goer** | Message friends and post updates in highly congested areas with no cellular service. |
| **Emergency Responder** | Establish an ad-hoc local mesh network to communicate during disasters. |
| **Privacy Advocate** | Send cryptographically secure P2P messages that never touch a central server. |

### The Core Problem Solved

```diff
❌ Before
- Complete reliance on cellular towers and central ISP servers
- Apps stop working the moment Wi-Fi or 4G drops
- No easy way to discover and chat with people in the immediate vicinity

✅ After
+ Decentralized discovery using Bluetooth/Wi-Fi Direct
+ Fully offline local feeds and encrypted messaging
+ Resilient ad-hoc network capabilities via proximity hops
```

---

## 👔 Vision Floor

### Design Philosophy
| Principle | Application |
| :--- | :--- |
| **Offline-First** | The app operates entirely from local storage; the internet is optional. |
| **Zero Trust** | Messages are E2E encrypted locally using `crypto.ts` before transmission. |
| **Intuitive Proximity** | `RadarView` visually represents how close a peer is in physical space. |

---

## 📦 Product Floor

### Feature Set

| Feature | Status | Description |
| :--- | :--- | :--- |
| 📡 **Radar Discovery** | 🟢 Live | Visual UI to detect and connect with local peers. |
| 💬 **P2P Messaging** | 🟢 Live | Direct offline messaging between connected devices. |
| 🌐 **Local Feed** | 🟢 Live | A localized broadcast feed visible to anyone nearby. |
| 🔐 **Crypto Vault** | 🟡 Beta | Local key generation and message encryption. |
| 🛜 **Mesh Routing** | 🔴 Planned | Multi-hop message delivery across devices. |

### 🌊 User Flow: Discover & Chat
```mermaid
flowchart TD
    A[Open App Offline] --> B[Radar Scan Initiated]
    B --> C{Peers Found?}
    C -->|Yes| D[Display in Radar UI]
    C -->|No| B
    D --> E[Tap Peer Card]
    E --> F[Initiate Handshake (Transport)]
    F --> G[Secure Connection Established]
    G --> H[P2P Chat Unlocked]
```

---

## ⚙️ Engineering Floor

### System Architecture

```mermaid
graph TB
    App[Expo / React Native] --> Services[Internal Services]
    Services --> Crypto[crypto.ts]
    Services --> Storage[storage.ts (AsyncStorage)]
    Services --> Transport[transport.ts (BLE / WiFi)]
    
    Transport <--> Peer[Local Peer Device]
```

### Technology Stack
| Layer | Technology | Rationale |
| :--- | :--- | :--- |
| **Mobile Framework** | Expo & React Native | Fast cross-platform mobile development. |
| **Navigation** | Expo Router | File-based routing for seamless tab and stack navigation. |
| **Local Storage** | React Native MMKV / AsyncStorage | Fast local caching for offline data persistence. |

---

## 📊 Operations Room

### Development Strategy
```mermaid
gitGraph
    commit id: "init"
    branch feature/radar-ui
    commit id: "add-mesh-background"
    checkout main
    merge feature/radar-ui
    branch feature/transport-layer
    commit id: "add-ble-handshake"
    checkout main
    merge feature/transport-layer
    commit id: "v1.0.0-beta"
```

---

## 🎯 Command Center

### Current Release Status: `v1.0.0-beta`

- [x] Initial Expo Router setup (`tabs`, `auth`).
- [x] UI Components (`RadarView`, `FeedCard`, `MessageBubble`).
- [x] Core service scaffolds (`transport.ts`, `crypto.ts`, `storage.ts`).
- [ ] **Pending:** True native module integration for Bluetooth Low Energy (BLE) scanning.
- [ ] **Pending:** Advanced Mesh multi-hop routing protocol.

### Known Limitations & Mitigation
| Incomplete Feature | Current Mitigation | Target Milestone |
| :--- | :--- | :--- |
| **Native Transport** | `transport.ts` currently mocks the discovery phase for UI testing. Requires native BLE/Multipeer modules. | `v1.1.0` |
| **E2E Encryption** | `crypto.ts` is a stub. Requires integration with robust native crypto libraries (e.g. libsodium). | `v1.2.0` |

---

<br/>

<div align="center">
  <p><i>"The network is you."</i></p>
  <img src="https://img.shields.io/github/followers/prithishmisra23?style=social" alt="GitHub followers" />
</div>
