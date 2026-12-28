import { useEffect, useRef, useState } from 'react';
import { ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import type { Exercise } from '../data/store';
import { confirm, showError, useApp } from '../ui/app';
import { Button, Header, LinkButton } from '../ui/components';
import { ExercisePicker } from '../ui/ExercisePicker';
import { color, TAP } from '../ui/theme';

export function EditWorkoutScreen({ workoutId }: { workoutId: number | null }) {
  const { store, back } = useApp();
  const insets = useSafeAreaInsets();
  const [name, setName] = useState('');
  const [exercises, setExercises] = useState<Exercise[]>([]);
  const [picking, setPicking] = useState(false);
  const [changed, setChanged] = useState(false);
  const busy = useRef(false);

  useEffect(() => {
    if (workoutId === null) return;
    store.listWorkouts().then((all) => {
      const workout = all.find((w) => w.id === workoutId);
      if (workout) {
        setName(workout.name);
        setExercises(workout.exercises);
      }
    }, showError);
  }, [store, workoutId]);

  function change(next: Exercise[]) {
    setExercises(next);
    setChanged(true);
  }

  function moveUp(index: number) {
    const next = [...exercises];
    next.splice(index - 1, 0, ...next.splice(index, 1));
    change(next);
  }

  async function save() {
    if (busy.current) return;
    busy.current = true;
    try {
      await store.saveWorkout(workoutId, name, exercises.map((e) => e.id));
      back();
    } catch (error) {
      showError(error);
    } finally {
      busy.current = false;
    }
  }

  function leave() {
    if (changed) confirm('Leave without saving?', 'Your changes to this workout will be lost.', 'Leave', back);
    else back();
  }

  function remove() {
    confirm(`Delete ${name}?`, 'This removes the saved workout. Everything you logged stays in your history.', 'Delete',
      () => { store.deleteWorkout(workoutId!).then(back, showError); });
  }

  return (
    <View style={styles.screen}>
      <Header title={workoutId === null ? 'New workout' : 'Edit workout'} left={<LinkButton label="Cancel" onPress={leave} />} />
      <ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={styles.list}>
        <Text style={styles.label}>Name</Text>
        <TextInput
          value={name}
          onChangeText={(text) => { setName(text); setChanged(true); }}
          placeholder="Push day"
          placeholderTextColor={color.soft}
          accessibilityLabel="Workout name"
          returnKeyType="done"
          maxLength={40}
          style={styles.input}
        />
        <Text style={styles.label}>Exercises</Text>
        {exercises.map((exercise, index) => (
          <View key={exercise.id} style={styles.row}>
            <Text style={styles.name}>{exercise.name}</Text>
            {index > 0 && (
              <LinkButton label="Move up" accessibilityLabel={`Move ${exercise.name} up`} onPress={() => moveUp(index)} />
            )}
            <LinkButton label="Remove" tone="red" accessibilityLabel={`Remove ${exercise.name}`}
              onPress={() => change(exercises.filter((e) => e.id !== exercise.id))} />
          </View>
        ))}
        <Button kind="quiet" label="Add exercises" onPress={() => setPicking(true)} />
        {workoutId !== null && (
          <View style={styles.delete}>
            <LinkButton label="Delete this workout" tone="red" onPress={remove} />
          </View>
        )}
      </ScrollView>
      <View style={[styles.bottom, { paddingBottom: insets.bottom + 12 }]}>
        <Button label="Save workout" onPress={() => void save()} />
      </View>
      <ExercisePicker
        visible={picking}
        alreadyAdded={exercises.map((e) => e.id)}
        onClose={() => setPicking(false)}
        onAdd={(added) => { change([...exercises, ...added]); setPicking(false); }}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
  list: { paddingHorizontal: 16, paddingBottom: 24, gap: 10 },
  label: { fontSize: 16, fontWeight: '700', color: color.soft, marginTop: 8 },
  input: { minHeight: TAP, borderRadius: 12, backgroundColor: color.card, paddingHorizontal: 16, fontSize: 20, fontWeight: '600', color: color.ink, borderWidth: 1, borderColor: color.line },
  row: { minHeight: TAP, borderRadius: 12, backgroundColor: color.card, paddingHorizontal: 16, paddingVertical: 6, flexDirection: 'row', alignItems: 'center', gap: 16 },
  name: { flex: 1, fontSize: 18, fontWeight: '600', color: color.ink },
  delete: { marginTop: 20, alignItems: 'center' },
  bottom: { paddingHorizontal: 16, paddingTop: 12 },
});
