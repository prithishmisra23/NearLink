import React, { useEffect } from 'react';
import { StyleSheet, TouchableOpacity, View, Text } from 'react-native';
import Svg, { Circle, Line, Text as SvgText } from 'react-native-svg';
import Animated, {
  Easing,
  useAnimatedStyle,
  useSharedValue,
  withRepeat,
  withTiming,
} from 'react-native-reanimated';
import type { DiscoveredPeer } from '@/types';

const RADAR_SIZE = 280;
const CENTER = RADAR_SIZE / 2;
const RING_RADII = [CENTER * 0.3, CENTER * 0.6, CENTER * 0.9];
const RING_LABELS = ['10m', '50m', '100m'];

function distanceToRadius(meters: number): number {
  if (meters <= 10) return RING_RADII[0] * (meters / 10);
  if (meters <= 50) return RING_RADII[0] + (RING_RADII[1] - RING_RADII[0]) * ((meters - 10) / 40);
  if (meters <= 100) return RING_RADII[1] + (RING_RADII[2] - RING_RADII[1]) * ((meters - 50) / 50);
  return RING_RADII[2];
}

const PEER_ANGLES: number[] = [15, 75, 135, 210, 260, 320, 45];

interface PeerDotProps {
  peer: DiscoveredPeer;
  angle: number;
  onPress: (peer: DiscoveredPeer) => void;
}

function PeerDot({ peer, angle, onPress }: PeerDotProps) {
  const r = distanceToRadius(peer.distanceMeters);
  const rad = (angle * Math.PI) / 180;
  const x = CENTER + r * Math.cos(rad);
  const y = CENTER + r * Math.sin(rad);
  const color = peer.transport === 'bluetooth' ? '#4F8EF7' : '#00E5A0';
  const initials = peer.displayName.split(' ').map((n) => n[0]).join('').substring(0, 2);

  const scale = useSharedValue(1);
  useEffect(() => {
    scale.value = withRepeat(
      withTiming(1.15, {
        duration: 1800 + Math.random() * 800,
        easing: Easing.inOut(Easing.sin),
      }),
      -1,
      true,
    );
  }, [scale]);

  const animStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
  }));

  return (
    <TouchableOpacity
      onPress={() => onPress(peer)}
      style={[styles.peerDot, { left: x - 22, top: y - 22 }]}
      hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
    >
      <Animated.View style={[styles.peerAvatar, { borderColor: color }, animStyle]}>
        <Text style={[styles.peerInitials, { color }]}>{initials}</Text>
      </Animated.View>
    </TouchableOpacity>
  );
}

interface Props {
  peers: DiscoveredPeer[];
  onPeerPress: (peer: DiscoveredPeer) => void;
}

export default function RadarView({ peers, onPeerPress }: Props) {
  const rotation = useSharedValue(0);

  useEffect(() => {
    rotation.value = withRepeat(
      withTiming(360, { duration: 3000, easing: Easing.linear }),
      -1,
      false,
    );
  }, [rotation]);

  const sweepStyle = useAnimatedStyle(() => ({
    transform: [
      { translateX: CENTER },
      { translateY: CENTER },
      { rotate: `${rotation.value}deg` },
      { translateX: -CENTER },
      { translateY: -CENTER },
    ],
  }));

  return (
    <View style={styles.container}>
      <Svg width={RADAR_SIZE} height={RADAR_SIZE} style={StyleSheet.absoluteFill}>
        {RING_RADII.map((r, i) => (
          <Circle
            key={i}
            cx={CENTER}
            cy={CENTER}
            r={r}
            fill="none"
            stroke="#2E3A52"
            strokeWidth={1}
          />
        ))}
        {RING_LABELS.map((label, i) => (
          <SvgText
            key={label}
            x={CENTER + RING_RADII[i] + 4}
            y={CENTER - 4}
            fill="#4A5568"
            fontSize={9}
          >
            {label}
          </SvgText>
        ))}
        <Line x1={CENTER} y1={0} x2={CENTER} y2={RADAR_SIZE} stroke="#1C2235" strokeWidth={0.5} />
        <Line x1={0} y1={CENTER} x2={RADAR_SIZE} y2={CENTER} stroke="#1C2235" strokeWidth={0.5} />
        <Circle cx={CENTER} cy={CENTER} r={8} fill="#4F8EF7" opacity={0.8} />
        <Circle cx={CENTER} cy={CENTER} r={4} fill="#FFFFFF" />
      </Svg>

      <Animated.View style={[StyleSheet.absoluteFill, sweepStyle]} pointerEvents="none">
        <Svg width={RADAR_SIZE} height={RADAR_SIZE}>
          <Line
            x1={CENTER}
            y1={CENTER}
            x2={CENTER}
            y2={CENTER - RING_RADII[2]}
            stroke="#4F8EF7"
            strokeWidth={1.5}
            opacity={0.65}
          />
        </Svg>
      </Animated.View>

      {peers.slice(0, 7).map((peer, i) => (
        <PeerDot
          key={peer.userId}
          peer={peer}
          angle={PEER_ANGLES[i % PEER_ANGLES.length]}
          onPress={onPeerPress}
        />
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    width: RADAR_SIZE,
    height: RADAR_SIZE,
    alignSelf: 'center',
  },
  peerDot: {
    position: 'absolute',
    width: 44,
    height: 44,
    alignItems: 'center',
    justifyContent: 'center',
  },
  peerAvatar: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: '#1C2235',
    borderWidth: 2,
    alignItems: 'center',
    justifyContent: 'center',
  },
  peerInitials: {
    fontSize: 11,
    fontFamily: 'Inter_600SemiBold',
  },
});
