import { useEffect, useState } from 'react';
import { AccessibilityInfo, Pressable, StyleSheet, Text, View } from 'react-native';
import { cycleSeconds, shapesAt, type Shape, type Tone } from '../library/figure';
import type { Motion } from '../library/figure';
import { color } from './theme';

const GRID = { width: 200, height: 172, top: -16 };
const TONES: Record<Tone, string> = { near: color.ink, far: '#8D98A5', gear: color.blue, scene: '#C3CBD3' };

/** Plays an exercise on repeat. Tap it to pause. */
export function MotionFigure({ motion, name, width }: { motion: Motion; name: string; width: number }) {
  const [progress, setProgress] = useState(0);
  const [playing, setPlaying] = useState(true);

  useEffect(() => {
    let current = true;
    // People who turn on Reduce Motion get a still picture until they tap it.
    AccessibilityInfo.isReduceMotionEnabled().then((on) => { if (current && on) setPlaying(false); }, () => undefined);
    return () => { current = false; };
  }, []);

  useEffect(() => {
    if (!playing) return;
    const length = cycleSeconds(motion) * 1000;
    let frame = 0;
    let last: number | null = null;
    const tick = (now: number) => {
      const passed = last === null ? 0 : now - last;
      last = now;
      setProgress((p) => (p + passed / length) % 1);
      frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [playing, motion]);

  const scale = width / GRID.width;
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`Animation of ${name}. ${playing ? 'Pause' : 'Play'}`}
      onPress={() => setPlaying((on) => !on)}
      style={[styles.stage, { width, height: GRID.height * scale }]}
    >
      <View style={[styles.floor, { top: (150 - GRID.top) * scale }]} />
      {shapesAt(motion, progress).map((shape, index) => <View key={index} style={place(shape, scale)} />)}
      {!playing && <Text style={styles.paused}>Paused. Tap to play.</Text>}
    </Pressable>
  );
}

function place(shape: Shape, scale: number) {
  const backgroundColor = TONES[shape.tone];
  if (shape.kind === 'circle') {
    const size = shape.radius * 2 * scale;
    return {
      position: 'absolute' as const, backgroundColor, width: size, height: size, borderRadius: size / 2,
      left: (shape.at[0] - shape.radius) * scale, top: (shape.at[1] - shape.radius - GRID.top) * scale,
    };
  }
  const [x1, y1] = shape.from, [x2, y2] = shape.to;
  // The line runs past both ends by half its width, which makes the joints round.
  const length = Math.hypot(x2 - x1, y2 - y1) + shape.width;
  return {
    position: 'absolute' as const, backgroundColor,
    width: length * scale, height: shape.width * scale, borderRadius: Math.min(shape.width / 2, 5) * scale,
    left: ((x1 + x2 - length) / 2) * scale, top: ((y1 + y2 - shape.width) / 2 - GRID.top) * scale,
    transform: [{ rotate: `${Math.atan2(y2 - y1, x2 - x1)}rad` }],
  };
}

const styles = StyleSheet.create({
  stage: { backgroundColor: color.card, borderRadius: 16, overflow: 'hidden', alignSelf: 'center' },
  floor: { position: 'absolute', left: 0, right: 0, height: 2, backgroundColor: color.line },
  paused: { position: 'absolute', left: 12, top: 10, fontSize: 14, fontWeight: '600', color: color.soft },
});
