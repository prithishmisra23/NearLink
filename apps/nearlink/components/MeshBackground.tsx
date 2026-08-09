import React, { useMemo } from 'react';
import { Dimensions, StyleSheet, View } from 'react-native';
import Svg, { Circle, Line } from 'react-native-svg';
import Animated, {
  Easing,
  useAnimatedProps,
  useSharedValue,
  withRepeat,
  withTiming,
} from 'react-native-reanimated';

const { width, height } = Dimensions.get('window');

interface Dot {
  x: number;
  y: number;
}

const AnimatedLine = Animated.createAnimatedComponent(Line);

interface MeshLineProps {
  x1: number;
  y1: number;
  x2: number;
  y2: number;
  delay: number;
}

function MeshLine({ x1, y1, x2, y2, delay }: MeshLineProps) {
  const progress = useSharedValue(0.3);

  React.useEffect(() => {
    progress.value = withRepeat(
      withTiming(0.85, {
        duration: 2500 + delay * 300,
        easing: Easing.inOut(Easing.sin),
      }),
      -1,
      true,
    );
  }, [delay, progress]);

  const animatedProps = useAnimatedProps(() => ({
    opacity: progress.value,
  }));

  return (
    <AnimatedLine
      x1={x1}
      y1={y1}
      x2={x2}
      y2={y2}
      stroke="#4F8EF7"
      strokeWidth={0.6}
      animatedProps={animatedProps}
    />
  );
}

interface Props {
  dotCount?: number;
  connectionDistance?: number;
  style?: object;
}

export default function MeshBackground({
  dotCount = 22,
  connectionDistance = 100,
  style,
}: Props) {
  const w = width;
  const h = height;

  const dots = useMemo<Dot[]>(() => {
    const list: Dot[] = [];
    for (let i = 0; i < dotCount; i++) {
      list.push({
        x: Math.random() * w,
        y: Math.random() * h,
      });
    }
    return list;
  }, [dotCount, w, h]);

  const connections = useMemo(() => {
    const result: Array<{ x1: number; y1: number; x2: number; y2: number; delay: number }> = [];
    for (let i = 0; i < dots.length; i++) {
      for (let j = i + 1; j < dots.length; j++) {
        const dx = dots[i].x - dots[j].x;
        const dy = dots[i].y - dots[j].y;
        const dist = Math.sqrt(dx * dx + dy * dy);
        if (dist < connectionDistance) {
          result.push({ x1: dots[i].x, y1: dots[i].y, x2: dots[j].x, y2: dots[j].y, delay: i });
        }
      }
    }
    return result;
  }, [dots, connectionDistance]);

  return (
    <View style={[StyleSheet.absoluteFill, style]}>
      <Svg width={w} height={h}>
        {connections.map((c, i) => (
          <MeshLine key={i} {...c} />
        ))}
        {dots.map((d, i) => (
          <Circle
            key={i}
            cx={d.x}
            cy={d.y}
            r={2}
            fill="#4F8EF7"
            opacity={0.35}
          />
        ))}
      </Svg>
    </View>
  );
}
