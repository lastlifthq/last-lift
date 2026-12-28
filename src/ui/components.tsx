import type { ReactNode } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { color, TAP } from './theme';

type ButtonKind = 'primary' | 'quiet' | 'danger';

export function Button({ label, onPress, kind = 'primary', disabled = false }: {
  label: string; onPress: () => void; kind?: ButtonKind; disabled?: boolean;
}) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ disabled }}
      disabled={disabled}
      onPress={onPress}
      style={({ pressed }) => [styles.button, buttonBack[kind], (pressed || disabled) && styles.dim]}
    >
      <Text style={[styles.buttonText, { color: kind === 'primary' ? color.onBlue : kind === 'danger' ? color.red : color.blue }]}>
        {label}
      </Text>
    </Pressable>
  );
}

/** A text-only button that still has a full-size tap area. */
export function LinkButton({ label, onPress, tone = 'blue', accessibilityLabel }: {
  label: string; onPress: () => void; tone?: 'blue' | 'red' | 'soft'; accessibilityLabel?: string;
}) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel ?? label}
      onPress={onPress}
      hitSlop={4}
      style={({ pressed }) => [styles.link, pressed && styles.dim]}
    >
      <Text style={[styles.linkText, { color: color[tone] }]}>{label}</Text>
    </Pressable>
  );
}

/** Set inList when the header sits inside a list that already has side padding. */
export function Header({ title, left, right, inList = false }: {
  title: string; left?: ReactNode; right?: ReactNode; inList?: boolean;
}) {
  return (
    <View style={[styles.header, inList && styles.headerInList]}>
      <View style={styles.headerRow}>
        <View>{left}</View>
        <View>{right}</View>
      </View>
      <Text accessibilityRole="header" style={styles.title}>{title}</Text>
    </View>
  );
}

/** A small on/off choice, used for filters. */
export function Chip({ label, on, onPress }: { label: string; on: boolean; onPress: () => void }) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ selected: on }}
      onPress={onPress}
      style={({ pressed }) => [styles.chip, on && styles.chipOn, pressed && styles.dim]}
    >
      <Text style={[styles.chipText, on && styles.chipTextOn]}>{label}</Text>
    </Pressable>
  );
}

/** A row where exactly one choice is on. */
export function Segments<T extends string>({ options, value, onChange }: {
  options: { value: T; label: string }[]; value: T; onChange: (value: T) => void;
}) {
  return (
    <View style={styles.segments}>
      {options.map((option) => {
        const on = option.value === value;
        return (
          <Pressable key={option.value} accessibilityRole="button" accessibilityState={{ selected: on }}
            onPress={() => onChange(option.value)} style={[styles.segment, on && styles.segmentOn]}>
            <Text style={[styles.segmentText, on && styles.segmentTextOn]}>{option.label}</Text>
          </Pressable>
        );
      })}
    </View>
  );
}

export function Card({ children }: { children: ReactNode }) {
  return <View style={styles.card}>{children}</View>;
}

export function Empty({ title, detail }: { title: string; detail: string }) {
  return (
    <View style={styles.empty}>
      <Text style={styles.emptyTitle}>{title}</Text>
      <Text style={styles.emptyDetail}>{detail}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  button: { minHeight: TAP, borderRadius: 12, paddingHorizontal: 18, paddingVertical: 12, alignItems: 'center', justifyContent: 'center' },
  buttonText: { fontSize: 18, fontWeight: '700', textAlign: 'center' },
  dim: { opacity: 0.5 },
  link: { minHeight: 44, minWidth: 44, justifyContent: 'center' },
  linkText: { fontSize: 17, fontWeight: '600' },
  header: { paddingHorizontal: 16, paddingBottom: 12 },
  headerInList: { paddingHorizontal: 0 },
  headerRow: { minHeight: 44, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  title: { fontSize: 30, fontWeight: '800', color: color.ink },
  card: { backgroundColor: color.card, borderRadius: 16, padding: 16, gap: 12 },
  chip: { minHeight: 44, borderRadius: 22, paddingHorizontal: 16, justifyContent: 'center', backgroundColor: color.card, borderWidth: 1, borderColor: color.line },
  chipOn: { backgroundColor: color.blue, borderColor: color.blue },
  chipText: { fontSize: 16, fontWeight: '600', color: color.ink },
  chipTextOn: { color: color.onBlue },
  segments: { flexDirection: 'row', backgroundColor: color.line, borderRadius: 12, padding: 3 },
  segment: { flex: 1, minHeight: 44, borderRadius: 10, alignItems: 'center', justifyContent: 'center' },
  segmentOn: { backgroundColor: color.card },
  segmentText: { fontSize: 16, fontWeight: '600', color: color.soft },
  segmentTextOn: { color: color.ink, fontWeight: '800' },
  empty: { paddingVertical: 24, gap: 6 },
  emptyTitle: { fontSize: 20, fontWeight: '700', color: color.ink },
  emptyDetail: { fontSize: 17, lineHeight: 24, color: color.soft },
});

const buttonBack = StyleSheet.create({
  primary: { backgroundColor: color.blue },
  quiet: { backgroundColor: color.blueWash },
  danger: { backgroundColor: color.redWash },
});
