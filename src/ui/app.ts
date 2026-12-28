import { createContext, useContext, useEffect, useState } from 'react';
import { Alert } from 'react-native';
import { UserError, type Store } from '../data/store';

export type Route =
  | { screen: 'home' }
  | { screen: 'editWorkout'; workoutId: number | null }
  | { screen: 'session' }
  | { screen: 'plans' }
  | { screen: 'exercise'; exerciseId: number; name: string; bankId: string | null };

export type Tab = 'workouts' | 'exercises' | 'progress';

export interface AppContextValue {
  store: Store;
  open: (route: Route) => void;
  back: () => void;
  tab: Tab;
  setTab: (tab: Tab) => void;
}

export const AppContext = createContext<AppContextValue | null>(null);

export function useApp(): AppContextValue {
  const value = useContext(AppContext);
  if (!value) throw new Error('useApp must be used inside AppContext');
  return value;
}

export function showError(error: unknown) {
  if (error instanceof UserError) Alert.alert(error.message);
  else {
    console.error(error);
    Alert.alert('That didn’t work', 'Your saved workouts are still on this phone. Please try again.');
  }
}

export function confirm(title: string, detail: string, action: string, onYes: () => void) {
  Alert.alert(title, detail, [
    { text: 'Cancel', style: 'cancel' },
    { text: action, style: 'destructive', onPress: onYes },
  ]);
}

/** Loads something when the screen opens. Undefined means still loading. */
export function useLoad<T>(load: () => Promise<T>): [T | undefined, () => void] {
  const [value, setValue] = useState<T>();
  const [round, setRound] = useState(0);
  useEffect(() => {
    let current = true;
    load().then((result) => { if (current) setValue(result); }, showError);
    return () => { current = false; };
    // Reloads only when asked to, not every time the screen redraws.
  }, [round]);
  return [value, () => setRound((n) => n + 1)];
}
