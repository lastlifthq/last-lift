import { useEffect, useState } from 'react';
import { Modal, ScrollView, StyleSheet, Text, View } from 'react-native';
import type { BankPick, Exercise, ExerciseSummary } from '../data/store';
import { guideFor, type BankExercise } from '../library/exercises';
import { showError, useApp } from './app';
import { Button, LinkButton } from './components';
import { ExerciseSearch } from './ExerciseSearch';
import { Guide } from './Guide';
import { color } from './theme';

/** Pick several exercises, read how to do one, or type a new name to create one. */
export function ExercisePicker({ visible, alreadyAdded, onClose, onAdd }: {
  visible: boolean; alreadyAdded: number[]; onClose: () => void; onAdd: (exercises: Exercise[]) => void;
}) {
  const { store } = useApp();
  const [all, setAll] = useState<ExerciseSummary[]>([]);
  const [picked, setPicked] = useState<Exercise[]>([]);
  const [reading, setReading] = useState<{ title: string; guide: BankExercise; pick: () => void; picked: boolean } | null>(null);

  useEffect(() => {
    if (!visible) return;
    setPicked([]);
    setReading(null);
    store.listExercises().then(setAll, showError);
  }, [visible, store]);

  const has = (id: number) => picked.some((e) => e.id === id);
  const toggle = (exercise: Exercise) =>
    setPicked((now) => (now.some((e) => e.id === exercise.id) ? now.filter((e) => e.id !== exercise.id) : [...now, exercise]));
  const pickNew = (exercise: Exercise) =>
    setPicked((now) => (alreadyAdded.includes(exercise.id) || now.some((e) => e.id === exercise.id) ? now : [...now, exercise]));

  async function addFromBank({ id, name }: BankPick) {
    try {
      const [exercise] = await store.addFromBank([{ id, name }]);
      setAll(await store.listExercises());
      if (exercise) pickNew(exercise);
    } catch (error) {
      showError(error);
    }
  }

  async function create(name: string) {
    try {
      const exercise = await store.addExercise(name);
      setAll(await store.listExercises());
      pickNew(exercise);
    } catch (error) {
      showError(error);
      throw error;
    }
  }

  function read(exercise: ExerciseSummary) {
    const guide = guideFor(exercise);
    if (!guide) return;
    const done = has(exercise.id) || alreadyAdded.includes(exercise.id);
    setReading({ title: exercise.name, guide, picked: done, pick: () => toggle(exercise) });
  }

  return (
    <Modal visible={visible} animationType="slide" presentationStyle="pageSheet" onRequestClose={onClose}>
      <View style={styles.sheet}>
        <View style={styles.top}>
          {reading && <LinkButton label="‹ All exercises" accessibilityLabel="All exercises" onPress={() => setReading(null)} />}
          {!reading && <Text accessibilityRole="header" style={styles.title}>Add exercises</Text>}
          {!reading && <LinkButton label="Cancel" onPress={onClose} />}
        </View>
        {reading && (
          <ScrollView contentContainerStyle={styles.guide}>
            <Text accessibilityRole="header" style={styles.title}>{reading.title}</Text>
            <Guide exercise={reading.guide} />
          </ScrollView>
        )}
        {/* Hidden rather than closed while reading, so your search and filters are still there after. */}
        <View style={reading ? styles.hidden : styles.search}>
          <ExerciseSearch
            exercises={all}
            onOpen={read}
            onOpenBank={(guide) => setReading({ title: guide.name, guide, picked: false, pick: () => void addFromBank(guide) })}
            onAdd={(pick) => void addFromBank(pick)}
            onCreate={create}
            checked={{ ids: picked.map((e) => e.id), locked: alreadyAdded, toggle }}
          />
        </View>
        <View style={styles.bottom}>
          {reading ? (
            <Button label={reading.picked ? 'Already picked' : 'Pick this exercise'} disabled={reading.picked}
              onPress={() => { reading.pick(); setReading(null); }} />
          ) : (
            <Button
              label={picked.length === 0 ? 'Pick an exercise' : `Add ${picked.length} exercise${picked.length === 1 ? '' : 's'}`}
              disabled={picked.length === 0}
              onPress={() => onAdd(picked)}
            />
          )}
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  sheet: { flex: 1, backgroundColor: color.floor },
  top: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 16, paddingTop: 16, paddingBottom: 8 },
  title: { fontSize: 24, fontWeight: '800', color: color.ink },
  search: { flex: 1 },
  hidden: { display: 'none' },
  guide: { paddingHorizontal: 16, paddingBottom: 24, gap: 12 },
  bottom: { paddingHorizontal: 16, paddingTop: 12, paddingBottom: 36 },
});
