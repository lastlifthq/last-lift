import { useEffect, useState } from 'react';
import { Modal, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import type { Exercise } from '../data/store';
import { showError, useApp } from './app';
import { Button, LinkButton } from './components';
import { color, TAP } from './theme';

/** Search your exercises, pick several, or type a new name to create one. */
export function ExercisePicker({ visible, alreadyAdded, onClose, onAdd }: {
  visible: boolean; alreadyAdded: number[]; onClose: () => void; onAdd: (exercises: Exercise[]) => void;
}) {
  const { store } = useApp();
  const [all, setAll] = useState<Exercise[]>([]);
  const [text, setText] = useState('');
  const [picked, setPicked] = useState<Exercise[]>([]);

  useEffect(() => {
    if (!visible) return;
    setText('');
    setPicked([]);
    store.listExercises().then(setAll, showError);
  }, [visible, store]);

  const query = text.trim().replace(/\s+/g, ' ');
  const matches = all.filter((e) => e.name.toLowerCase().includes(query.toLowerCase()));
  const isNew = query !== '' && !all.some((e) => e.name.toLowerCase() === query.toLowerCase());

  function toggle(exercise: Exercise) {
    setPicked((now) =>
      now.some((e) => e.id === exercise.id) ? now.filter((e) => e.id !== exercise.id) : [...now, exercise]);
  }

  async function create() {
    try {
      const exercise = await store.addExercise(query);
      setAll(await store.listExercises());
      setPicked((now) => (now.some((e) => e.id === exercise.id) ? now : [...now, exercise]));
      setText('');
    } catch (error) {
      showError(error);
    }
  }

  return (
    <Modal visible={visible} animationType="slide" presentationStyle="pageSheet" onRequestClose={onClose}>
      <View style={styles.sheet}>
        <View style={styles.top}>
          <Text accessibilityRole="header" style={styles.title}>Add exercises</Text>
          <LinkButton label="Cancel" onPress={onClose} />
        </View>
        <TextInput
          value={text}
          onChangeText={setText}
          onSubmitEditing={() => { if (isNew) void create(); }}
          submitBehavior="submit"
          placeholder="Search or type a new exercise"
          placeholderTextColor={color.soft}
          accessibilityLabel="Search or type a new exercise"
          autoCorrect={false}
          autoCapitalize="sentences"
          returnKeyType="done"
          maxLength={60}
          style={styles.input}
        />
        <ScrollView keyboardShouldPersistTaps="handled" automaticallyAdjustKeyboardInsets contentContainerStyle={styles.list}>
          {isNew && <Button kind="quiet" label={`Create “${query}”`} onPress={() => void create()} />}
          {matches.map((exercise) => {
            const added = alreadyAdded.includes(exercise.id);
            const on = added || picked.some((e) => e.id === exercise.id);
            return (
              <Pressable
                key={exercise.id}
                accessibilityRole="checkbox"
                accessibilityLabel={exercise.name}
                accessibilityState={{ checked: on, disabled: added }}
                disabled={added}
                onPress={() => toggle(exercise)}
                style={[styles.row, on && styles.rowOn]}
              >
                <Text style={styles.name}>{exercise.name}</Text>
                <Text style={styles.mark}>{added ? 'Added' : on ? '✓' : ''}</Text>
              </Pressable>
            );
          })}
          {all.length === 0 && !isNew && (
            <Text style={styles.hint}>Type any name above, like “Bench press”, to create your first exercise.</Text>
          )}
        </ScrollView>
        <View style={styles.bottom}>
          <Button
            label={picked.length === 0 ? 'Pick an exercise' : `Add ${picked.length} exercise${picked.length === 1 ? '' : 's'}`}
            disabled={picked.length === 0}
            onPress={() => onAdd(picked)}
          />
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  sheet: { flex: 1, backgroundColor: color.floor },
  top: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 16, paddingTop: 16, paddingBottom: 8 },
  title: { fontSize: 24, fontWeight: '800', color: color.ink },
  input: { marginHorizontal: 16, minHeight: TAP, borderRadius: 12, backgroundColor: color.card, paddingHorizontal: 16, fontSize: 18, color: color.ink, borderWidth: 1, borderColor: color.line },
  list: { padding: 16, gap: 8 },
  row: { minHeight: TAP, borderRadius: 12, backgroundColor: color.card, paddingHorizontal: 16, paddingVertical: 10, flexDirection: 'row', alignItems: 'center', gap: 12 },
  rowOn: { backgroundColor: color.blueWash },
  name: { flex: 1, fontSize: 18, fontWeight: '600', color: color.ink },
  mark: { fontSize: 16, fontWeight: '700', color: color.blue },
  hint: { fontSize: 17, lineHeight: 24, color: color.soft, paddingVertical: 12 },
  bottom: { paddingHorizontal: 16, paddingTop: 12, paddingBottom: 36 },
});
