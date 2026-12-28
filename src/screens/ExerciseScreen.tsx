import { useState } from 'react';
import { ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { guideFor } from '../library/exercises';
import { describeSet, formatDay } from '../logic/entry';
import { confirm, showError, useApp, useLoad } from '../ui/app';
import { Button, Card, Empty, Header, LinkButton } from '../ui/components';
import { Guide } from '../ui/Guide';
import { color, TAP } from '../ui/theme';

export function ExerciseScreen({ exerciseId, name: startName, bankId }: { exerciseId: number; name: string; bankId: string | null }) {
  const { store, back } = useApp();
  const [history] = useLoad(() => store.exerciseHistory(exerciseId));
  const [name, setName] = useState(startName);
  // Found once, from the name it had when opened, so renaming it here doesn't hide the guide.
  const guide = guideFor({ name: startName, bankId });
  const [draft, setDraft] = useState<string | null>(null);

  async function rename() {
    try {
      setName(await store.renameExercise(exerciseId, draft ?? name));
      setDraft(null);
    } catch (error) {
      showError(error);
    }
  }

  function remove() {
    confirm(`Remove ${name}?`,
      'It comes off your list and out of saved workouts. Its history is kept, and comes back if you add the same name again.',
      'Remove', () => { store.removeExercise(exerciseId).then(back, showError); });
  }

  return (
    <View style={styles.screen}>
      <Header
        title={name}
        left={<LinkButton label="‹ Back" accessibilityLabel="Back" onPress={back} />}
        right={draft === null ? <LinkButton label="Rename" onPress={() => setDraft(name)} /> : undefined}
      />
      <ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={styles.list}>
        {draft !== null && (
          <Card>
            <TextInput value={draft} onChangeText={setDraft} autoFocus maxLength={60} returnKeyType="done"
              onSubmitEditing={() => void rename()} accessibilityLabel="Exercise name" style={styles.input} />
            <Button label="Save name" onPress={() => void rename()} />
            <Button kind="quiet" label="Cancel" onPress={() => setDraft(null)} />
          </Card>
        )}
        {guide && <Card><Guide exercise={guide} /></Card>}
        <Text style={styles.section}>History</Text>
        {history?.length === 0 && (
          <Empty title="You haven’t done this one yet" detail="Finish a workout that includes it and each session will be listed here." />
        )}
        {history?.map((session) => (
          <Card key={session.sessionId}>
            <View>
              <Text style={styles.day}>{formatDay(session.startedAt)}</Text>
              <Text style={styles.workout}>{session.workoutName}</Text>
            </View>
            {session.sets.map((set, index) => (
              <View key={index} style={styles.set}>
                <Text style={styles.setNumber}>Set {index + 1}</Text>
                <Text style={styles.setValue}>{describeSet(set)}</Text>
              </View>
            ))}
          </Card>
        ))}
        <View style={styles.delete}>
          <LinkButton label="Remove this exercise" tone="red" onPress={remove} />
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
  list: { paddingHorizontal: 16, paddingBottom: 40, gap: 12 },
  input: { minHeight: TAP, borderRadius: 12, paddingHorizontal: 16, fontSize: 18, color: color.ink, borderWidth: 1, borderColor: color.line },
  section: { fontSize: 22, fontWeight: '800', color: color.ink, marginTop: 8 },
  day: { fontSize: 18, fontWeight: '800', color: color.ink },
  workout: { fontSize: 16, color: color.soft },
  set: { flexDirection: 'row', justifyContent: 'space-between' },
  setNumber: { fontSize: 17, color: color.soft },
  setValue: { fontSize: 18, fontWeight: '700', color: color.ink, fontVariant: ['tabular-nums'] },
  delete: { marginTop: 12, alignItems: 'center' },
});
