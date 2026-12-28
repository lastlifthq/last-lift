import assert from 'node:assert/strict';
import { test } from 'node:test';
import { createStore } from '../src/data/store';
import { BANK, bankExercise, guideFor, matches } from '../src/library/exercises';
import { PROGRAMS } from '../src/library/programs';
import { averages, periodStart } from '../src/logic/progress';
import { openTestDatabase } from './nodeDatabase';

const pick = (id: string) => ({ id, name: bankExercise(id)!.name });
const names = (search: string, filters = {}) => BANK.filter((e) => matches(e, e.name, search, filters)).map((e) => e.name);

test('every bank exercise is complete, and no name points to two exercises', () => {
  const seen = new Map<string, string>();
  for (const e of BANK) {
    assert.ok(e.about && e.watchFor && e.main.length > 0 && e.steps.length >= 2, e.id);
    assert.ok(!e.helps.some((m) => e.main.includes(m)), `${e.id} lists a muscle twice`);
    for (const name of [e.name, ...(e.also ?? [])].map((n) => n.toLowerCase())) {
      assert.ok(!seen.has(name), `${name}: ${seen.get(name)} and ${e.id}`);
      seen.set(name, e.id);
    }
  }
  assert.equal(new Set(BANK.map((e) => e.id)).size, BANK.length);
});

test('ready-made workouts only use bank exercises, once each per day', () => {
  for (const day of PROGRAMS.flatMap((p) => p.days)) {
    assert.equal(new Set(day.exercises).size, day.exercises.length, day.name);
    for (const id of day.exercises) assert.ok(bankExercise(id), `${day.name}: ${id}`);
  }
});

test('filters combine, and search finds muscles and other names', () => {
  assert.ok(names('', { kind: 'Push', muscle: 'Triceps', equipment: 'Barbell' }).includes('Barbell bench press'));
  assert.ok(!names('', { kind: 'Push', equipment: 'Barbell' }).includes('Dumbbell bench press'));
  assert.ok(names('chest').includes('Push-up'));
  assert.deepEqual(names('rdl'), ['Romanian deadlift']);
  assert.ok(names('', { unusual: true }).every((n) => BANK.find((e) => e.name === n)!.unusual));
});

test('a made-up exercise is found by name but hidden by filters', () => {
  assert.ok(matches(undefined, 'Kevin special', 'kevin', {}));
  assert.ok(!matches(undefined, 'Kevin special', '', { kind: 'Push' }));
});

test('an exercise typed before the bank existed gets its guide by name', () => {
  assert.equal(guideFor({ name: 'bench  press', bankId: null })?.id, 'benchPress');
  assert.equal(guideFor({ name: 'Farmers walk', bankId: null })?.id, 'farmersCarry');
  assert.equal(guideFor({ name: 'Kevin special', bankId: null }), undefined);
});

test('adding from the bank reuses an existing exercise, and a rename keeps the link', async () => {
  const store = await createStore(openTestDatabase());
  const mine = await store.addExercise('push-up');
  const [first] = await store.addFromBank([pick('pushUp')]);
  assert.equal(first!.id, mine.id);
  await store.renameExercise(mine.id, 'My push-ups');
  const [again] = await store.addFromBank([pick('pushUp')]);
  assert.equal(again!.id, mine.id);
  assert.equal(guideFor((await store.listExercises())[0]!)?.id, 'pushUp');
});

test('adding a ready-made plan makes ordinary workouts with no preset numbers', async () => {
  const store = await createStore(openTestDatabase());
  const plan = PROGRAMS.find((p) => p.id === 'pushPullLegs')!;
  await store.addWorkouts(plan.days.map((d) => ({ name: d.name, exercises: d.exercises.map(pick) })));
  const workouts = await store.listWorkouts();
  assert.deepEqual(workouts.map((w) => w.name), ['Push day', 'Pull day', 'Leg day']);
  await store.startSession(workouts[0]!.id);
  const session = await store.openSession();
  assert.ok(session!.exercises.every((e) => e.last === null && e.sets.every((s) => s.reps === null && s.weight === null)));
});

test('a phone with the first version’s data upgrades and keeps it', async () => {
  const db = openTestDatabase();
  const { MIGRATIONS } = await import('../src/data/migrations');
  await db.exec(MIGRATIONS[0]!);
  await db.exec('PRAGMA user_version = 1');
  await db.run('INSERT INTO exercises (name, created_at) VALUES (?, ?)', ['Bench press', 1]);
  const store = await createStore(db);
  assert.equal(guideFor((await store.listExercises())[0]!)?.id, 'benchPress');
});

const at = (y: number, m: number, d: number, h = 18) => new Date(y, m - 1, d, h).getTime();

test('averages count every set and group by calendar period', () => {
  const rows = [
    { startedAt: at(2025, 12, 31), reps: 10, weight: 100 },
    { startedAt: at(2026, 1, 1), reps: 8, weight: 110 },
    { startedAt: at(2026, 1, 1), reps: 6, weight: 130 },
    { startedAt: at(2026, 1, 1), reps: 12, weight: null },
  ];
  assert.deepEqual(averages(rows, 'weight', 'day').map((p) => [p.average, p.best, p.sets]), [[100, 100, 1], [120, 130, 2]]);
  assert.equal(averages(rows, 'reps', 'day')[1]!.average, 26 / 3);
  assert.equal(averages(rows, 'weight', 'week').length, 1);
  assert.equal(averages(rows, 'weight', 'month').length, 2);
  assert.equal(averages(rows, 'weight', 'year').length, 2);
  assert.deepEqual(averages([], 'weight', 'day'), []);
});

test('weeks start on Sunday, even across a clock change', () => {
  assert.equal(periodStart(at(2026, 3, 14), 'week'), at(2026, 3, 8, 0));
  assert.equal(periodStart(at(2026, 3, 8, 0), 'week'), at(2026, 3, 8, 0));
});

test('progress leaves out the workout still in progress', async () => {
  const store = await createStore(openTestDatabase());
  const lift = await store.addExercise('Row');
  await store.startSession(await store.saveWorkout(null, 'Back', [lift.id]));
  const session = (await store.openSession())!;
  await store.saveSet(session.exercises[0]!.sets[0]!.id, { reps: 5, weight: 95 });
  assert.equal((await store.allSets(lift.id)).length, 0);
  await store.finishSession(session.id);
  assert.equal((await store.allSets(lift.id)).length, 1);
});
