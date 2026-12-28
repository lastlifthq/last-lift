import { StatusBar } from 'expo-status-bar';
import { useEffect, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { SafeAreaProvider, useSafeAreaInsets } from 'react-native-safe-area-context';
import { openPhoneDatabase } from './src/data/expoDatabase';
import { createStore, type Store } from './src/data/store';
import { EditWorkoutScreen } from './src/screens/EditWorkoutScreen';
import { ExerciseScreen } from './src/screens/ExerciseScreen';
import { HomeScreen } from './src/screens/HomeScreen';
import { PlansScreen } from './src/screens/PlansScreen';
import { SessionScreen } from './src/screens/SessionScreen';
import { AppContext, type Route, type Tab } from './src/ui/app';
import { Button, Empty } from './src/ui/components';
import { color } from './src/ui/theme';

export default function App() {
  return (
    <SafeAreaProvider>
      <StatusBar style="dark" />
      <Main />
    </SafeAreaProvider>
  );
}

function Main() {
  const insets = useSafeAreaInsets();
  const [store, setStore] = useState<Store | null>(null);
  const [failed, setFailed] = useState(false);
  const [stack, setStack] = useState<Route[]>([{ screen: 'home' }]);
  const [tab, setTab] = useState<Tab>('workouts');

  function start() {
    setFailed(false);
    openPhoneDatabase().then(createStore).then(setStore, (error) => { console.error(error); setFailed(true); });
  }
  useEffect(start, []);

  const route = stack[stack.length - 1] ?? { screen: 'home' };
  return (
    <View style={[styles.app, { paddingTop: insets.top }]}>
      {failed && (
        <View style={styles.message}>
          <Empty title="Couldn’t open your workouts" detail="Nothing has been deleted. Try again, or close and reopen the app." />
          <Button label="Try again" onPress={start} />
        </View>
      )}
      {!failed && !store && <Text style={styles.loading}>Opening your workouts…</Text>}
      {!failed && store && (
        <AppContext.Provider
          value={{
            store,
            tab,
            setTab,
            open: (next) => setStack((now) => [...now, next]),
            back: () => setStack((now) => (now.length > 1 ? now.slice(0, -1) : now)),
          }}
        >
          {route.screen === 'home' && <HomeScreen />}
          {route.screen === 'editWorkout' && <EditWorkoutScreen workoutId={route.workoutId} />}
          {route.screen === 'session' && <SessionScreen />}
          {route.screen === 'plans' && <PlansScreen />}
          {route.screen === 'exercise' && <ExerciseScreen exerciseId={route.exerciseId} name={route.name} bankId={route.bankId} />}
        </AppContext.Provider>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  app: { flex: 1, backgroundColor: color.floor },
  message: { padding: 16 },
  loading: { padding: 24, fontSize: 17, color: color.soft },
});
