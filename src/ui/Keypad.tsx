import { Pressable, StyleSheet, Text, View } from 'react-native';
import type { Field, Key } from '../logic/entry';
import { color, TAP } from './theme';

const ROWS: Key[][] = [['1', '2', '3'], ['4', '5', '6'], ['7', '8', '9'], ['.', '0', 'back']];

/**
 * The app's own number pad. The iPhone one has no Next button and hides
 * whatever is behind it; this one moves from reps to weight to the next set.
 */
export function Keypad({ title, field, canCopy, bottomInset, onKey, onCopy, onNext, onClose }: {
  title: string; field: Field; canCopy: boolean; bottomInset: number;
  onKey: (key: Key) => void; onCopy: () => void; onNext: () => void; onClose: () => void;
}) {
  return (
    <View style={[styles.pad, { paddingBottom: bottomInset + 8 }]}>
      <Text style={styles.title} numberOfLines={1}>{title}</Text>
      <View style={styles.body}>
        <View style={styles.keys}>
          {ROWS.map((row) => (
            <View key={row.join('')} style={styles.row}>
              {row.map((key) => {
                const off = key === '.' && field === 'reps';
                return (
                  <Pressable
                    key={key}
                    accessibilityRole="button"
                    accessibilityLabel={key === 'back' ? 'Delete' : key === '.' ? 'Decimal point' : key}
                    disabled={off}
                    onPress={() => onKey(key)}
                    style={({ pressed }) => [styles.key, pressed && styles.pressed, off && styles.off]}
                  >
                    <Text style={styles.keyText}>{key === 'back' ? '⌫' : key}</Text>
                  </Pressable>
                );
              })}
            </View>
          ))}
        </View>
        <View style={styles.side}>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Same as last time"
            accessibilityState={{ disabled: !canCopy }}
            disabled={!canCopy}
            onPress={onCopy}
            style={({ pressed }) => [styles.sideKey, pressed && styles.pressed, !canCopy && styles.off]}
          >
            <Text style={styles.sideText}>Same as last</Text>
          </Pressable>
          <Pressable accessibilityRole="button" accessibilityLabel="Close keypad" onPress={onClose}
            style={({ pressed }) => [styles.sideKey, pressed && styles.pressed]}>
            <Text style={styles.sideText}>Close</Text>
          </Pressable>
          <Pressable accessibilityRole="button" accessibilityLabel="Next field" onPress={onNext}
            style={({ pressed }) => [styles.next, pressed && styles.nextPressed]}>
            <Text style={styles.nextText}>Next</Text>
          </Pressable>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  pad: { backgroundColor: color.line, paddingTop: 10, paddingHorizontal: 8, gap: 8 },
  title: { fontSize: 16, fontWeight: '600', color: color.ink, paddingHorizontal: 8 },
  body: { flexDirection: 'row', gap: 6 },
  keys: { flex: 3, gap: 6 },
  row: { flexDirection: 'row', gap: 6 },
  key: { flex: 1, height: TAP, borderRadius: 10, backgroundColor: color.card, alignItems: 'center', justifyContent: 'center' },
  keyText: { fontSize: 26, fontWeight: '600', color: color.ink },
  pressed: { backgroundColor: color.blueWash },
  off: { opacity: 0.35 },
  side: { flex: 1.15, gap: 6 },
  sideKey: { height: TAP, borderRadius: 10, backgroundColor: color.card, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 4 },
  sideText: { fontSize: 15, fontWeight: '700', color: color.blue, textAlign: 'center' },
  next: { flex: 1, borderRadius: 10, backgroundColor: color.blue, alignItems: 'center', justifyContent: 'center' },
  nextPressed: { opacity: 0.6 },
  nextText: { fontSize: 20, fontWeight: '800', color: color.onBlue },
});
