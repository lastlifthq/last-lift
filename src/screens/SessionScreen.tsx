import { useEffect, useRef, useState } from 'react';
import { Alert, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import type { Session, SessionExercise } from '../data/store';
import { guideFor } from '../library/exercises';
import { applyKey, describeSet, entryText, formatDay, parseEntry, type Field, type Key } from '../logic/entry';
import { confirm, showError, useApp } from '../ui/app';
import { Button, Header, LinkButton } from '../ui/components';
import { ExercisePicker } from '../ui/ExercisePicker';
import { Keypad } from '../ui/Keypad';
import { color, TAP } from '../ui/theme';

interface Selected { setId: number; field: Field; fresh: boolean }
type Entry = Record<Field, string>;

export function SessionScreen() {
  const { store, open, back } = useApp();
  const insets = useSafeAreaInsets();
  const [session, setSession] = useState<Session | null>(null);
  // What's on screen for each set, by set id. Kept as text so "147." can be half typed.
  const [entries, setEntries] = useState<Record<number, Entry>>({});
  const [selected, setSelected] = useState<Selected | null>(null);
  const [picking, setPicking] = useState(false);
  const [unsaved, setUnsaved] = useState(false);
  const scroll = useRef<ScrollView>(null);
  const cardTop = useRef<Record<number, number>>({});
  const rowTop = useRef<Record<number, number>>({});
  const busy = useRef(false);

  async function load() {
    const current = await store.openSession();
    if (!current) return back();
    const loaded: Record<number, Entry> = {};
    for (const exercise of current.exercises) {
      for (const set of exercise.sets) loaded[set.id] = { reps: entryText(set.reps), weight: entryText(set.weight) };
    }
    setEntries(loaded);
    setSession(current);
  }

  useEffect(() => { load().catch(showError); }, []);

  if (!session) return <View style={styles.screen} />;

  const entryOf = (setId: number): Entry => entries[setId] ?? { reps: '', weight: '' };

  /** Shows the new numbers and saves them right away. */
  function write(setId: number, entry: Entry) {
    setEntries((now) => ({ ...now, [setId]: entry }));
    store.saveSet(setId, { reps: parseEntry(entry.reps), weight: parseEntry(entry.weight) })
      .then(() => setUnsaved(false), (error) => { console.error(error); setUnsaved(true); });
  }

  const fields = session.exercises.flatMap((exercise) => exercise.sets.flatMap((set, index) =>
    (['reps', 'weight'] as Field[]).map((field) => ({ exercise, set, index, field }))));
  const position = selected ? fields.findIndex((f) => f.set.id === selected.setId && f.field === selected.field) : -1;
  const active = fields[position];
  const lastForActive = active?.exercise.last?.sets[active.index];

  function select(exerciseId: number, setId: number, field: Field) {
    setSelected({ setId, field, fresh: true });
    const top = (cardTop.current[exerciseId] ?? 0) + (rowTop.current[setId] ?? 0);
    scroll.current?.scrollTo({ y: Math.max(0, top - 130), animated: true });
  }

  function onKey(key: Key) {
    if (!selected) return;
    const entry = entryOf(selected.setId);
    // The first digit replaces an old number, so a correction doesn't need deleting first.
    const start = selected.fresh && key !== 'back' ? '' : entry[selected.field];
    write(selected.setId, { ...entry, [selected.field]: applyKey(start, key, selected.field) });
    setSelected({ ...selected, fresh: false });
  }

  function goNext(from: number) {
    const next = fields[from + 1];
    if (next) select(next.exercise.id, next.set.id, next.field);
    else setSelected(null);
  }

  function copyLast() {
    if (!active || !lastForActive) return;
    write(active.set.id, { reps: entryText(lastForActive.reps), weight: entryText(lastForActive.weight) });
    goNext(active.field === 'reps' ? position + 1 : position);
  }

  function updateSets(exerciseId: number, change: (sets: SessionExercise['sets']) => SessionExercise['sets']) {
    setSession((now) => now && {
      ...now,
      exercises: now.exercises.map((e) => (e.id === exerciseId ? { ...e, sets: change(e.sets) } : e)),
    });
  }

  async function addSet(exercise: SessionExercise) {
    try {
      const set = await store.addSet(exercise.id);
      updateSets(exercise.id, (sets) => [...sets, set]);
    } catch (error) {
      showError(error);
    }
  }

  function removeSet(exercise: SessionExercise, setId: number, number: number) {
    const remove = () => {
      store.removeSet(setId).then(() => {
        setSelected((now) => (now?.setId === setId ? null : now));
        updateSets(exercise.id, (sets) => sets.filter((s) => s.id !== setId));
      }, showError);
    };
    const entry = entryOf(setId);
    if (entry.reps === '' && entry.weight === '') remove();
    else confirm(`Remove set ${number}?`, `You entered ${describeSet({ reps: parseEntry(entry.reps), weight: parseEntry(entry.weight) })}.`, 'Remove', remove);
  }

  async function finish() {
    if (busy.current || !session) return;
    busy.current = true;
    try {
      // Save everything on screen once more, in case an earlier save failed.
      for (const { sets } of session.exercises) {
        for (const set of sets) {
          const entry = entryOf(set.id);
          await store.saveSet(set.id, { reps: parseEntry(entry.reps), weight: parseEntry(entry.weight) });
        }
      }
      const total = await store.finishSession(session.id);
      Alert.alert('Workout saved', `${total} ${total === 1 ? 'set' : 'sets'} logged. You’ll see these numbers next time.`);
      back();
    } catch (error) {
      showError(error);
    } finally {
      busy.current = false;
    }
  }

  function askFinish() {
    if (!session) return;
    const all = session.exercises.flatMap((e) => e.sets.map((s) => entryOf(s.id)));
    const blank = all.filter((e) => e.reps === '' && e.weight === '').length;
    if (blank === 0 || blank === all.length) return void finish();
    Alert.alert('Finish workout?', `${blank} empty ${blank === 1 ? 'set' : 'sets'} won’t be saved.`, [
      { text: 'Keep going', style: 'cancel' },
      { text: 'Finish', onPress: () => void finish() },
    ]);
  }

  function discard() {
    confirm('Discard this workout?', 'Today’s numbers will be deleted. Your earlier sessions stay as they are.', 'Discard',
      () => { store.discardSession(session!.id).then(back, showError); });
  }

  async function addExercises(ids: number[]) {
    setPicking(false);
    try {
      await store.addExercisesToSession(session!.id, ids);
      await load();
    } catch (error) {
      showError(error);
    }
  }

  return (
    <View style={styles.screen}>
      <Header
        title={session.workoutName}
        left={<LinkButton label="‹ Home" accessibilityLabel="Home" onPress={back} />}
        right={<LinkButton label="Finish" onPress={askFinish} />}
      />
      {unsaved && (
        <Text accessibilityRole="alert" style={styles.warning}>
          The last number didn’t save. Keep the app open and enter it again.
        </Text>
      )}
      <ScrollView ref={scroll} contentContainerStyle={styles.list}>
        {session.exercises.map((exercise) => (
          <View
            key={exercise.id}
            style={styles.card}
            onLayout={(event) => { cardTop.current[exercise.id] = event.nativeEvent.layout.y; }}
          >
            <View style={styles.cardTop}>
              <Text accessibilityRole="header" style={styles.name}>{exercise.name}</Text>
              <LinkButton label={guideFor(exercise) ? 'How to' : 'History'} accessibilityLabel={`${exercise.name}, how to and history`}
                onPress={() => open({ screen: 'exercise', exerciseId: exercise.exerciseId, name: exercise.name, bankId: exercise.bankId })} />
            </View>
            <Text style={styles.when}>
              {exercise.last
                ? `Last time: ${formatDay(exercise.last.startedAt)}`
                : 'First time doing this one. There’s nothing to compare to yet.'}
            </Text>
            <View style={styles.row}>
              <Text style={[styles.head, styles.number]}>Set</Text>
              <Text style={[styles.head, styles.last]}>Last time</Text>
              <Text style={[styles.head, styles.cellHead, styles.reps]}>Reps</Text>
              <Text style={[styles.head, styles.cellHead, styles.weight]}>Weight</Text>
              <View style={styles.remove} />
            </View>
            {exercise.sets.map((set, index) => {
              const last = exercise.last?.sets[index];
              return (
                <View
                  key={set.id}
                  style={styles.row}
                  onLayout={(event) => { rowTop.current[set.id] = event.nativeEvent.layout.y; }}
                >
                  <Text style={[styles.setNumber, styles.number]}>{index + 1}</Text>
                  <View style={styles.last} accessible
                    accessibilityLabel={last ? `Last time ${describeSet(last)}` : 'No last time for this set'}>
                    {last ? (
                      <Text style={styles.lastMain} numberOfLines={1} adjustsFontSizeToFit>
                        {last.reps !== null && last.weight !== null ? `${last.reps} × ${last.weight}` : describeSet(last)}
                      </Text>
                    ) : <Text style={styles.none}>None</Text>}
                  </View>
                  {(['reps', 'weight'] as Field[]).map((field) => {
                    const on = selected?.setId === set.id && selected.field === field;
                    const text = entryOf(set.id)[field];
                    return (
                      <Pressable
                        key={field}
                        accessibilityRole="button"
                        accessibilityLabel={`${exercise.name}, set ${index + 1}, ${field}`}
                        accessibilityValue={{ text: text || 'empty' }}
                        accessibilityState={{ selected: on }}
                        onPress={() => select(exercise.id, set.id, field)}
                        style={[styles.cell, styles[field], on && styles.cellOn]}
                      >
                        <Text style={styles.cellText} numberOfLines={1} adjustsFontSizeToFit>{text}</Text>
                      </Pressable>
                    );
                  })}
                  <Pressable
                    accessibilityRole="button"
                    accessibilityLabel={`Remove set ${index + 1} of ${exercise.name}`}
                    onPress={() => removeSet(exercise, set.id, index + 1)}
                    style={styles.remove}
                  >
                    <Text style={styles.removeText}>✕</Text>
                  </Pressable>
                </View>
              );
            })}
            <Button kind="quiet" label="Add set" onPress={() => void addSet(exercise)} />
          </View>
        ))}
        <Button kind="quiet" label="Add exercise for today" onPress={() => setPicking(true)} />
        <Button label="Finish workout" onPress={askFinish} />
        <View style={styles.discard}>
          <LinkButton label="Discard workout" tone="red" onPress={discard} />
        </View>
        <View style={{ height: insets.bottom }} />
      </ScrollView>
      {active && (
        <Keypad
          title={`${active.exercise.name}, set ${active.index + 1}: ${active.field === 'reps' ? 'reps' : 'weight in lb'}`}
          field={active.field}
          canCopy={lastForActive !== undefined}
          bottomInset={insets.bottom}
          onKey={onKey}
          onCopy={copyLast}
          onNext={() => goNext(position)}
          onClose={() => setSelected(null)}
        />
      )}
      <ExercisePicker
        visible={picking}
        alreadyAdded={session.exercises.map((e) => e.exerciseId)}
        onClose={() => setPicking(false)}
        onAdd={(added) => void addExercises(added.map((e) => e.id))}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
  warning: { backgroundColor: color.redWash, color: color.red, fontSize: 16, fontWeight: '600', padding: 14, marginHorizontal: 16, marginBottom: 10, borderRadius: 12 },
  list: { paddingHorizontal: 12, paddingBottom: 24, gap: 12 },
  card: { backgroundColor: color.card, borderRadius: 16, padding: 12, gap: 8 },
  cardTop: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  name: { flex: 1, fontSize: 22, fontWeight: '800', color: color.ink },
  when: { fontSize: 16, lineHeight: 22, color: color.soft, marginTop: -6 },
  row: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  head: { fontSize: 14, fontWeight: '600', color: color.soft },
  number: { width: 22 },
  setNumber: { fontSize: 18, fontWeight: '700', color: color.soft },
  // Last time gets all the spare width: it has to fit “10 × 147.5” without shrinking.
  last: { flex: 1 },
  reps: { width: 60 },
  weight: { width: 84 },
  lastMain: { fontSize: 20, fontWeight: '700', color: color.soft, fontVariant: ['tabular-nums'] },
  none: { fontSize: 16, color: color.soft },
  cellHead: { textAlign: 'center' },
  cell: { height: TAP, backgroundColor: color.card, borderRadius: 10, borderWidth: 2, borderColor: color.line, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 4 },
  cellOn: { borderColor: color.blue, backgroundColor: color.blueWash },
  cellText: { fontSize: 24, fontWeight: '800', color: color.ink, fontVariant: ['tabular-nums'] },
  remove: { width: 34, height: 44, alignItems: 'center', justifyContent: 'center' },
  removeText: { fontSize: 16, color: color.soft },
  discard: { alignItems: 'center' },
});
