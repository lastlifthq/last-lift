import { useState, type ReactNode } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import type { BankPick, ExerciseSummary } from '../data/store';
import {
  BANK, EQUIPMENT, guideFor, KINDS, matches, MUSCLES, type BankExercise, type Filters,
} from '../library/exercises';
import { Button, Chip, LinkButton } from './components';
import { color, TAP } from './theme';

/**
 * Your exercises and the built-in bank in one searchable, filterable list.
 * The Exercises tab and the "Add exercises" sheet both use it.
 */
export function ExerciseSearch({ exercises, header, detail, onOpen, onOpenBank, onAdd, onCreate, checked }: {
  exercises: ExerciseSummary[];
  header?: ReactNode;
  detail?: (exercise: ExerciseSummary) => string;
  /** Tapping one of your exercises. */
  onOpen: (exercise: ExerciseSummary) => void;
  /** Tapping one from the bank, to read about it. */
  onOpenBank: (exercise: BankExercise) => void;
  /** When picking: adds one straight from the bank. */
  onAdd?: (pick: BankPick) => void;
  onCreate?: (name: string) => Promise<void>;
  /** When picking: whether each exercise is on, and how to switch it. */
  checked?: { ids: number[]; locked: number[]; toggle: (exercise: ExerciseSummary) => void };
}) {
  const [text, setText] = useState('');
  const [filters, setFilters] = useState<Filters>({});
  const [showFilters, setShowFilters] = useState(false);

  const query = text.trim().replace(/\s+/g, ' ');
  const guides = exercises.map((exercise) => ({ exercise, guide: guideFor(exercise) }));
  const owned = new Set(guides.map(({ guide }) => guide?.id));
  // With a muscle picked, exercises that mainly work it come first.
  const rank = (e?: BankExercise) => (filters.muscle && !e?.main.includes(filters.muscle) ? 1 : 0);
  const mine = guides.filter(({ exercise, guide }) => matches(guide, exercise.name, query, filters)).sort((a, b) => rank(a.guide) - rank(b.guide));
  const bank = BANK.filter((e) => !owned.has(e.id) && matches(e, e.name, query, filters)).sort((a, b) => rank(a) - rank(b));
  const count = Object.values(filters).filter(Boolean).length;
  const typedNew = query !== '' && !guideFor({ name: query, bankId: null }) && !exercises.some((e) => e.name.toLowerCase() === query.toLowerCase());

  function flip<K extends keyof Filters>(key: K, value: Filters[K]) {
    setFilters((now) => ({ ...now, [key]: now[key] === value ? undefined : value }));
  }

  return (
    <ScrollView keyboardShouldPersistTaps="handled" automaticallyAdjustKeyboardInsets contentContainerStyle={styles.list}>
      {header}
      <TextInput
        value={text}
        onChangeText={setText}
        placeholder={onCreate ? 'Search, or type a new exercise' : 'Search by name or muscle'}
        placeholderTextColor={color.soft}
        accessibilityLabel="Search exercises"
        autoCorrect={false}
        returnKeyType="done"
        maxLength={60}
        style={styles.input}
      />
      <View style={styles.chips}>
        {KINDS.map((kind) => <Chip key={kind} label={kind} on={filters.kind === kind} onPress={() => flip('kind', kind)} />)}
      </View>
      <View style={styles.filterRow}>
        <LinkButton label={showFilters ? 'Hide filters' : 'Filter by muscle or equipment'} onPress={() => setShowFilters((on) => !on)} />
        {count > 0 && <LinkButton label={`Clear ${count}`} onPress={() => setFilters({})} />}
      </View>
      {showFilters && (
        <View style={styles.panel}>
          <Text style={styles.label}>Muscle</Text>
          <View style={styles.chips}>
            {MUSCLES.map((m) => <Chip key={m} label={m} on={filters.muscle === m} onPress={() => flip('muscle', m)} />)}
          </View>
          <Text style={styles.label}>Equipment</Text>
          <View style={styles.chips}>
            {EQUIPMENT.map((e) => <Chip key={e} label={e} on={filters.equipment === e} onPress={() => flip('equipment', e)} />)}
          </View>
          <Text style={styles.label}>Something different</Text>
          <View style={styles.chips}>
            <Chip label="Less common moves" on={!!filters.unusual} onPress={() => flip('unusual', true)} />
          </View>
        </View>
      )}
      {onCreate && typedNew && (
        <Button kind="quiet" label={`Create “${query}”`} onPress={() => { onCreate(query).then(() => setText(''), () => undefined); }} />
      )}

      {mine.length > 0 && <Text accessibilityRole="header" style={styles.section}>Your exercises</Text>}
      {mine.map(({ exercise, guide }) => {
        const locked = !!checked?.locked.includes(exercise.id);
        const on = locked || !!checked?.ids.includes(exercise.id);
        return (
          <Row
            key={exercise.id}
            name={exercise.name}
            detail={detail?.(exercise) ?? musclesOf(guide)}
            onPress={() => (checked && !guide ? !locked && checked.toggle(exercise) : onOpen(exercise))}
            action={checked && {
              label: locked ? 'Added' : on ? '✓ Picked' : 'Add', on, disabled: locked, onPress: () => checked.toggle(exercise),
            }}
          />
        );
      })}

      {bank.length > 0 && <Text accessibilityRole="header" style={styles.section}>Exercise bank</Text>}
      {bank.map((exercise) => (
        <Row
          key={exercise.id}
          name={exercise.name}
          detail={musclesOf(exercise)}
          onPress={() => onOpenBank(exercise)}
          action={onAdd && { label: 'Add', on: false, onPress: () => onAdd(exercise) }}
        />
      ))}
      {mine.length === 0 && bank.length === 0 && (
        <Text style={styles.none}>{count > 0 ? 'Nothing matches those filters. Clear one and try again.' : 'Nothing matches that search.'}</Text>
      )}
    </ScrollView>
  );
}

const musclesOf = (e?: BankExercise) => (e ? [...e.main, ...e.helps].slice(0, 4).join(', ') : 'Your own exercise');

function Row({ name, detail, onPress, action }: {
  name: string; detail: string; onPress: () => void;
  action?: { label: string; on: boolean; disabled?: boolean; onPress: () => void } | undefined;
}) {
  return (
    <View style={[styles.row, action?.on && styles.rowOn]}>
      <Pressable accessibilityRole="button" accessibilityLabel={`${name}. ${detail}`} onPress={onPress}
        style={({ pressed }) => [styles.rowMain, pressed && { opacity: 0.6 }]}>
        <Text style={styles.name}>{name}</Text>
        <Text style={styles.detail}>{detail}</Text>
      </Pressable>
      {action && (
        <Pressable accessibilityRole="checkbox" accessibilityLabel={`Pick ${name}`}
          accessibilityState={{ checked: action.on, disabled: !!action.disabled }}
          disabled={action.disabled} onPress={action.onPress} style={styles.action}>
          <Text style={[styles.actionText, action.disabled && { color: color.soft }]}>{action.label}</Text>
        </Pressable>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  list: { paddingHorizontal: 16, paddingBottom: 24, gap: 10 },
  input: { minHeight: TAP, borderRadius: 12, backgroundColor: color.card, paddingHorizontal: 16, fontSize: 18, color: color.ink, borderWidth: 1, borderColor: color.line },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  filterRow: { flexDirection: 'row', justifyContent: 'space-between' },
  panel: { gap: 10, paddingBottom: 6 },
  label: { fontSize: 16, fontWeight: '700', color: color.soft },
  section: { fontSize: 20, fontWeight: '800', color: color.ink, marginTop: 8 },
  row: { minHeight: 64, borderRadius: 12, backgroundColor: color.card, flexDirection: 'row' },
  rowOn: { backgroundColor: color.blueWash },
  rowMain: { flex: 1, paddingHorizontal: 16, paddingVertical: 10, justifyContent: 'center', gap: 2 },
  name: { fontSize: 18, fontWeight: '700', color: color.ink },
  detail: { fontSize: 15, lineHeight: 20, color: color.soft },
  action: { minWidth: 84, paddingHorizontal: 12, alignItems: 'center', justifyContent: 'center' },
  actionText: { fontSize: 16, fontWeight: '800', color: color.blue },
  none: { fontSize: 17, lineHeight: 24, color: color.soft, paddingVertical: 12 },
});
