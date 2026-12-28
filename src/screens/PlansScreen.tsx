import { useRef, useState } from 'react';
import { Alert, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { bankExercise, type BankExercise } from '../library/exercises';
import { PROGRAMS, STYLES, type Program, type ProgramDay, type Style } from '../library/programs';
import { showError, useApp } from '../ui/app';
import { Button, Card, Chip, Header, LinkButton } from '../ui/components';
import { GuideSheet } from '../ui/Guide';
import { color } from '../ui/theme';

const exercisesIn = (day: ProgramDay): BankExercise[] => day.exercises.flatMap((id) => bankExercise(id) ?? []);

/** Ready-made workouts to learn from or save as your own. */
export function PlansScreen() {
  const { store, back } = useApp();
  const insets = useSafeAreaInsets();
  const [style, setStyle] = useState<Style | null>(null);
  const [plan, setPlan] = useState<Program | null>(null);
  const [reading, setReading] = useState<BankExercise | null>(null);
  const busy = useRef(false);

  async function save(days: ProgramDay[]) {
    if (busy.current) return;
    busy.current = true;
    try {
      await store.addWorkouts(days.map((day) => ({ name: day.name, exercises: exercisesIn(day).map(({ id, name }) => ({ id, name })) })));
      Alert.alert('Added to your workouts', `${days.map((d) => d.name).join(', ')}. You can edit ${days.length === 1 ? 'it' : 'them'} any time.`);
      back();
    } catch (error) {
      showError(error);
    } finally {
      busy.current = false;
    }
  }

  if (!plan) {
    return (
      <ScrollView key="list" contentContainerStyle={styles.list}>
        <Header inList title="Ready-made workouts" left={<LinkButton label="‹ Home" accessibilityLabel="Home" onPress={back} />} />
        <View style={styles.chips}>
          {STYLES.map((s) => <Chip key={s} label={s} on={style === s} onPress={() => setStyle(style === s ? null : s)} />)}
        </View>
        {PROGRAMS.filter((p) => !style || p.style === style).map((p) => (
          <Pressable key={p.id} accessibilityRole="button" accessibilityLabel={p.name} onPress={() => setPlan(p)}
            style={({ pressed }) => [styles.plan, pressed && { opacity: 0.6 }]}>
            <Text style={styles.name}>{p.name}</Text>
            <Text style={styles.text}>{p.about}</Text>
            <Text style={styles.small}>{p.days.length === 1 ? '1 workout' : `${p.days.length} workouts`}. Good for: {p.goodFor.charAt(0).toLowerCase() + p.goodFor.slice(1)}.</Text>
          </Pressable>
        ))}
      </ScrollView>
    );
  }

  return (
    <View key={plan.id} style={styles.screen}>
      <ScrollView contentContainerStyle={styles.list}>
        <Header inList title={plan.name} left={<LinkButton label="‹ All workouts" accessibilityLabel="All workouts" onPress={() => setPlan(null)} />} />
        <Text style={styles.text}>{plan.about}</Text>
        <Card>
          <Text style={styles.heading}>How to run it</Text>
          {plan.plan.map((line) => <Text key={line} style={styles.text}>{line}</Text>)}
          <Text style={styles.small}>This is only a guide. Your sets start empty, like always.</Text>
        </Card>
        {plan.days.map((day) => (
          <Card key={day.name}>
            <Text style={styles.heading}>{day.name}</Text>
            {exercisesIn(day).map((exercise) => (
              <Pressable key={exercise.id} accessibilityRole="button" accessibilityLabel={`How to do ${exercise.name}`}
                onPress={() => setReading(exercise)} style={({ pressed }) => [styles.exercise, pressed && { opacity: 0.6 }]}>
                <Text style={styles.exerciseName}>{exercise.name}</Text>
                <Text style={styles.small}>{exercise.main.join(', ')}</Text>
              </Pressable>
            ))}
            {plan.days.length > 1 && <Button kind="quiet" label="Add just this one" onPress={() => void save([day])} />}
          </Card>
        ))}
      </ScrollView>
      <View style={[styles.bottom, { paddingBottom: insets.bottom + 12 }]}>
        <Button label={plan.days.length === 1 ? 'Add to my workouts' : `Add all ${plan.days.length} to my workouts`} onPress={() => void save(plan.days)} />
      </View>
      <GuideSheet exercise={reading} onClose={() => setReading(null)} />
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
  list: { paddingHorizontal: 16, paddingBottom: 32, gap: 12 },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  plan: { backgroundColor: color.card, borderRadius: 16, padding: 16, gap: 6 },
  name: { fontSize: 22, fontWeight: '800', color: color.ink },
  text: { fontSize: 17, lineHeight: 24, color: color.ink },
  small: { fontSize: 15, lineHeight: 21, color: color.soft },
  heading: { fontSize: 20, fontWeight: '800', color: color.ink },
  exercise: { minHeight: 48, justifyContent: 'center', borderTopWidth: 1, borderTopColor: color.line, paddingTop: 10 },
  exerciseName: { fontSize: 18, fontWeight: '600', color: color.blue },
  bottom: { paddingHorizontal: 16, paddingTop: 12 },
});
