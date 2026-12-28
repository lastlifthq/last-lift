import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { formatDay } from '../logic/entry';
import { showError, useApp, useLoad, type Tab } from '../ui/app';
import { Button, Card, Empty, Header, LinkButton } from '../ui/components';
import { color, TAP } from '../ui/theme';

export function HomeScreen() {
  const { tab, setTab } = useApp();
  const insets = useSafeAreaInsets();
  return (
    <View style={styles.screen}>
      <View style={styles.content}>{tab === 'workouts' ? <Workouts /> : <Exercises />}</View>
      <View style={[styles.tabs, { paddingBottom: insets.bottom }]}>
        {(['workouts', 'exercises'] as Tab[]).map((name) => (
          <Pressable
            key={name}
            accessibilityRole="tab"
            accessibilityState={{ selected: tab === name }}
            onPress={() => setTab(name)}
            style={styles.tab}
          >
            <Text style={[styles.tabText, tab === name && styles.tabOn]}>
              {name === 'workouts' ? 'Workouts' : 'Exercises'}
            </Text>
          </Pressable>
        ))}
      </View>
    </View>
  );
}

function Workouts() {
  const { store, open } = useApp();
  const [data] = useLoad(async () => ({ workouts: await store.listWorkouts(), session: await store.openSession() }));

  async function start(workoutId: number) {
    try {
      await store.startSession(workoutId);
      open({ screen: 'session' });
    } catch (error) {
      showError(error);
    }
  }

  return (
    <ScrollView contentContainerStyle={styles.list}>
      <Header inList title="Last Lift" />
      {data?.session && (
        <View style={styles.resume}>
          <Text style={styles.resumeTitle}>{data.session.workoutName} is in progress</Text>
          <Text style={styles.resumeText}>Started {formatDay(data.session.startedAt).toLowerCase()}. Every set you entered is saved.</Text>
          <Pressable
            accessibilityRole="button"
            onPress={() => open({ screen: 'session' })}
            style={({ pressed }) => [styles.resumeButton, pressed && { opacity: 0.7 }]}
          >
            <Text style={styles.resumeButtonText}>Continue workout</Text>
          </Pressable>
        </View>
      )}
      {data?.workouts.length === 0 && (
        <Empty
          title="Make your first workout"
          detail="Pick the exercises and that’s it. You enter reps and weight as you lift, and next time you’ll see what you did."
        />
      )}
      {data?.workouts.map((workout) => (
        <Card key={workout.id}>
          <View style={styles.cardTop}>
            <Text style={styles.cardTitle}>{workout.name}</Text>
            <LinkButton label="Edit" accessibilityLabel={`Edit ${workout.name}`}
              onPress={() => open({ screen: 'editWorkout', workoutId: workout.id })} />
          </View>
          <Text style={styles.cardText}>
            {workout.exercises.map((e) => e.name).join(', ') || 'No exercises yet. Tap Edit to add some.'}
          </Text>
          {!data.session && workout.exercises.length > 0 && (
            <Button label={`Start ${workout.name}`} onPress={() => void start(workout.id)} />
          )}
        </Card>
      ))}
      {data && (
        <Button
          kind={data.workouts.length === 0 ? 'primary' : 'quiet'}
          label="New workout"
          onPress={() => open({ screen: 'editWorkout', workoutId: null })}
        />
      )}
    </ScrollView>
  );
}

function Exercises() {
  const { store, open } = useApp();
  const [exercises] = useLoad(store.listExercises);
  return (
    <ScrollView contentContainerStyle={styles.list}>
      <Header inList title="Exercises" />
      {exercises?.length === 0 && (
        <Empty title="No exercises yet" detail="Create them while making a workout. Their history will show up here." />
      )}
      {exercises?.map((exercise) => (
        <Pressable
          key={exercise.id}
          accessibilityRole="button"
          onPress={() => open({ screen: 'exercise', exerciseId: exercise.id, name: exercise.name })}
          style={({ pressed }) => [styles.exercise, pressed && { opacity: 0.6 }]}
        >
          <Text style={styles.exerciseName}>{exercise.name}</Text>
          <Text style={styles.cardText}>
            {exercise.lastDone === null ? 'Never done' : `Last done ${formatDay(exercise.lastDone)}`}
          </Text>
        </Pressable>
      ))}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
  content: { flex: 1 },
  list: { paddingHorizontal: 16, paddingBottom: 24, gap: 12 },
  tabs: { flexDirection: 'row', backgroundColor: color.card, borderTopWidth: 1, borderTopColor: color.line },
  tab: { flex: 1, minHeight: TAP, alignItems: 'center', justifyContent: 'center' },
  tabText: { fontSize: 17, fontWeight: '600', color: color.soft },
  tabOn: { color: color.blue, fontWeight: '800' },
  resume: { backgroundColor: color.blue, borderRadius: 16, padding: 16, gap: 8 },
  resumeTitle: { fontSize: 22, fontWeight: '800', color: color.onBlue },
  resumeText: { fontSize: 16, lineHeight: 22, color: color.onBlue },
  resumeButton: { minHeight: TAP, borderRadius: 12, backgroundColor: color.card, alignItems: 'center', justifyContent: 'center', marginTop: 4 },
  resumeButtonText: { fontSize: 18, fontWeight: '700', color: color.blue },
  cardTop: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  cardTitle: { flex: 1, fontSize: 22, fontWeight: '800', color: color.ink },
  cardText: { fontSize: 16, lineHeight: 22, color: color.soft },
  exercise: { backgroundColor: color.card, borderRadius: 12, padding: 16, gap: 4 },
  exerciseName: { fontSize: 18, fontWeight: '700', color: color.ink },
});
