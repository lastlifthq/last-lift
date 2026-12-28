import { useEffect, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import type { ExerciseSummary } from '../data/store';
import { averages, periodLabel, tidyNumber, type LoggedSetRow, type Measure, type Period, type PeriodAverage } from '../logic/progress';
import { showError, useApp, useLoad } from '../ui/app';
import { Card, Empty, Header, LinkButton, Segments } from '../ui/components';
import { color, TAP } from '../ui/theme';

const PERIODS: { value: Period; label: string }[] = [
  { value: 'day', label: 'Day' }, { value: 'week', label: 'Week' }, { value: 'month', label: 'Month' }, { value: 'year', label: 'Year' },
];
const MEASURES: { value: Measure; label: string }[] = [{ value: 'weight', label: 'Weight' }, { value: 'reps', label: 'Reps' }];
/** More dots than this get too crowded to read on a phone. The list below shows them all. */
const MOST_DOTS = 12;

export function ProgressTab() {
  const { store } = useApp();
  const [exercises] = useLoad(store.listExercises);
  const [chosen, setChosen] = useState<ExerciseSummary | null>(null);
  const [choosing, setChoosing] = useState(false);
  const [rows, setRows] = useState<LoggedSetRow[] | null>(null);
  const [measure, setMeasure] = useState<Measure>('weight');
  const [period, setPeriod] = useState<Period>('week');

  const done = (exercises ?? []).filter((e) => e.lastDone !== null).sort((a, b) => b.lastDone! - a.lastDone!);
  const exercise = chosen ?? done[0];
  const exerciseId = exercise?.id;

  useEffect(() => {
    if (exerciseId === undefined) return;
    let current = true;
    setRows(null);
    store.allSets(exerciseId).then((result) => { if (current) setRows(result); }, showError);
    return () => { current = false; };
  }, [store, exerciseId]);

  if (!exercises) return null;
  if (!exercise) {
    return (
      <ScrollView contentContainerStyle={styles.list}>
        <Header inList title="Progress" />
        <Empty title="Nothing to chart yet" detail="Finish a workout and you’ll see how your average weight and reps change over time." />
      </ScrollView>
    );
  }

  const points = averages(rows ?? [], measure, period);
  const latest = points[points.length - 1], first = points[0];
  const unit = measure === 'weight' ? ' lb' : ' reps';
  const change = latest && first ? Math.round((latest.average - first.average) * 10) / 10 : 0;

  return (
    <ScrollView contentContainerStyle={styles.list}>
      <Header inList title="Progress" />
      <View style={styles.pick}>
        <Text style={styles.pickName}>{exercise.name}</Text>
        {done.length > 1 && <LinkButton label={choosing ? 'Close' : 'Change'} accessibilityLabel="Change exercise" onPress={() => setChoosing((on) => !on)} />}
      </View>
      {choosing && (
        <Card>
          {done.map((e) => (
            <Pressable key={e.id} accessibilityRole="button" accessibilityState={{ selected: e.id === exercise.id }}
              onPress={() => { setChosen(e); setChoosing(false); }} style={styles.option}>
              <Text style={[styles.optionText, e.id === exercise.id && { color: color.blue }]}>{e.name}</Text>
            </Pressable>
          ))}
        </Card>
      )}
      <Segments options={MEASURES} value={measure} onChange={setMeasure} />
      <Segments options={PERIODS} value={period} onChange={setPeriod} />

      {rows && !latest && (
        <Empty title={`No ${measure} logged`} detail={measure === 'weight' ? 'You’ve only logged reps for this one. Tap Reps above.' : 'You’ve only logged weight for this one. Tap Weight above.'} />
      )}
      {latest && first && (
        <Card>
          <View>
            <Text style={styles.small}>Average per set, {periodLabel(latest.start, period).replace(/^W/, 'w')}</Text>
            <Text style={styles.big}>{tidyNumber(latest.average)}{unit}</Text>
            {points.length > 1 && (
              <Text style={styles.change}>
                {change === 0 ? 'Same as' : `${change > 0 ? 'Up' : 'Down'} ${tidyNumber(Math.abs(change))}${unit} since`} {periodLabel(first.start, period).replace(/^W/, 'the w')}
              </Text>
            )}
          </View>
          {points.length > 1
            ? <Chart points={points.slice(-MOST_DOTS)} period={period} unit={unit} />
            : <Text style={styles.small}>Do this exercise in another {period} and a line will start here.</Text>}
        </Card>
      )}
      {points.length > 0 && (
        <Card>
          <View style={styles.tableRow}>
            <Text style={[styles.head, styles.when]}>{PERIODS.find((p) => p.value === period)!.label}</Text>
            <Text style={[styles.head, styles.value]}>Average</Text>
            <Text style={[styles.head, styles.value]}>{measure === 'weight' ? 'Heaviest' : 'Most'}</Text>
            <Text style={[styles.head, styles.sets]}>Sets</Text>
          </View>
          {[...points].reverse().map((p) => (
            <View key={p.start} style={styles.tableRow}>
              <Text style={[styles.cell, styles.when]}>{periodLabel(p.start, period)}</Text>
              <Text style={[styles.cell, styles.value, styles.strong]}>{tidyNumber(p.average)}</Text>
              <Text style={[styles.cell, styles.value]}>{tidyNumber(p.best)}</Text>
              <Text style={[styles.cell, styles.sets]}>{p.sets}</Text>
            </View>
          ))}
        </Card>
      )}
    </ScrollView>
  );
}

const HEIGHT = 170, DOT = 12, PAD = 14;

/** A line of averages, evenly spaced. Periods when you didn't do the exercise are left out. */
function Chart({ points, period, unit }: { points: PeriodAverage[]; period: Period; unit: string }) {
  const [width, setWidth] = useState(0);
  const values = points.map((p) => p.average);
  const low = Math.min(...values), high = Math.max(...values), range = high - low || 1;
  const at = points.map((p, i) => ({
    x: PAD + (i / (points.length - 1)) * (width - PAD * 2),
    y: high === low ? HEIGHT / 2 : PAD + ((high - p.average) / range) * (HEIGHT - PAD * 2),
  }));
  const label = (p: PeriodAverage) => periodLabel(p.start, period, true);
  return (
    <View accessible accessibilityLabel={`Chart. Lowest ${tidyNumber(low)}${unit}, highest ${tidyNumber(high)}${unit}, over ${points.length} points.`}>
      <Text style={styles.axis}>{tidyNumber(high)}{unit}</Text>
      <View style={styles.plot} onLayout={(event) => setWidth(event.nativeEvent.layout.width)}>
        {width > 0 && at.slice(1).map((to, i) => {
          const from = at[i]!;
          const length = Math.hypot(to.x - from.x, to.y - from.y);
          return (
            <View key={i} style={[styles.line, {
              width: length, left: (from.x + to.x - length) / 2, top: (from.y + to.y) / 2 - 1.5,
              transform: [{ rotate: `${Math.atan2(to.y - from.y, to.x - from.x)}rad` }],
            }]} />
          );
        })}
        {width > 0 && at.map((p, i) => <View key={i} style={[styles.dot, { left: p.x - DOT / 2, top: p.y - DOT / 2 }]} />)}
      </View>
      {high !== low && <Text style={styles.axis}>{tidyNumber(low)}{unit}</Text>}
      <View style={styles.dates}>
        <Text style={styles.axis}>{label(points[0]!)}</Text>
        <Text style={styles.axis}>{label(points[points.length - 1]!)}</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  list: { paddingHorizontal: 16, paddingBottom: 24, gap: 12 },
  pick: { minHeight: TAP, flexDirection: 'row', alignItems: 'center', gap: 12, backgroundColor: color.card, borderRadius: 12, paddingHorizontal: 16 },
  pickName: { flex: 1, fontSize: 20, fontWeight: '800', color: color.ink },
  option: { minHeight: 48, justifyContent: 'center' },
  optionText: { fontSize: 18, fontWeight: '600', color: color.ink },
  small: { fontSize: 16, lineHeight: 22, color: color.soft },
  big: { fontSize: 40, fontWeight: '800', color: color.ink, fontVariant: ['tabular-nums'] },
  change: { fontSize: 17, lineHeight: 23, fontWeight: '600', color: color.blue },
  axis: { fontSize: 14, color: color.soft },
  plot: { height: HEIGHT, borderTopWidth: 1, borderBottomWidth: 1, borderColor: color.line },
  line: { position: 'absolute', height: 3, borderRadius: 1.5, backgroundColor: color.blue },
  dot: { position: 'absolute', width: DOT, height: DOT, borderRadius: DOT / 2, backgroundColor: color.blue, borderWidth: 2, borderColor: color.card },
  dates: { flexDirection: 'row', justifyContent: 'space-between', marginTop: 4 },
  tableRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  head: { fontSize: 14, fontWeight: '700', color: color.soft },
  cell: { fontSize: 16, lineHeight: 22, color: color.ink, fontVariant: ['tabular-nums'] },
  strong: { fontWeight: '800' },
  when: { flex: 1 },
  value: { width: 68, textAlign: 'right' },
  sets: { width: 38, textAlign: 'right' },
});
