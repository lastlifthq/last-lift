import assert from 'node:assert/strict';
import { mkdtempSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { test } from 'node:test';
import { createStore, type LoggedSet, type Store } from '../src/data/store';
import { openTestDatabase } from './nodeDatabase';

const DAY = 86_400_000;

async function setup() {
  const clock = { time: Date.UTC(2026, 0, 1) };
  const store = await createStore(openTestDatabase(), () => clock.time);
  const bench = await store.addExercise('Bench press');
  const row = await store.addExercise('Barbell row');
  const push = await store.saveWorkout(null, 'Push', [bench.id]);
  const full = await store.saveWorkout(null, 'Full body', [row.id, bench.id]);
  return { store, clock, bench, row, push, full };
}

/** Type sets for one exercise in the open session, adding rows when needed. */
async function log(store: Store, exerciseId: number, sets: [number | null, number | null][]) {
  const session = await store.openSession();
  const exercise = session!.exercises.find((e) => e.exerciseId === exerciseId)!;
  for (const [i, [reps, weight]] of sets.entries()) {
    const id = exercise.sets[i]?.id ?? (await store.addSet(exercise.id)).id;
    await store.saveSet(id, { reps, weight });
  }
}

async function train(store: Store, workoutId: number, exerciseId: number, sets: [number, number][]) {
  await store.startSession(workoutId);
  await log(store, exerciseId, sets);
  await store.finishSession((await store.openSession())!.id);
}

const pairs = (sets: LoggedSet[] | undefined) => sets?.map((s) => [s.reps, s.weight]);

test('an exercise never done has no last time, just one empty row', async () => {
  const { store, push } = await setup();
  await store.startSession(push);
  const exercise = (await store.openSession())!.exercises[0]!;
  assert.equal(exercise.last, null);
  assert.deepEqual(pairs(exercise.sets), [[null, null]]);
});

test('the next session shows every set from last time beside empty fields', async () => {
  const { store, clock, push, bench } = await setup();
  await train(store, push, bench.id, [[10, 135], [8, 145], [6, 147.5]]);
  clock.time += 2 * DAY;
  await store.startSession(push);
  const exercise = (await store.openSession())!.exercises[0]!;
  assert.deepEqual(pairs(exercise.last?.sets), [[10, 135], [8, 145], [6, 147.5]]);
  assert.deepEqual(pairs(exercise.sets), [[null, null], [null, null], [null, null]]);
});

test('last time follows the exercise across different workouts', async () => {
  const { store, clock, push, full, bench } = await setup();
  await train(store, push, bench.id, [[10, 135]]);
  clock.time += DAY;
  await train(store, full, bench.id, [[5, 185]]);
  clock.time += DAY;
  assert.deepEqual(pairs((await store.lastTime(bench.id))?.sets), [[5, 185]]);
});

test('a session where the exercise was skipped is passed over', async () => {
  const { store, clock, full, bench, row } = await setup();
  await train(store, full, bench.id, [[10, 135]]);
  clock.time += DAY;
  await train(store, full, row.id, [[12, 95]]);
  assert.deepEqual(pairs((await store.lastTime(bench.id))?.sets), [[10, 135]]);
});

test('numbers in the workout in progress never count as last time', async () => {
  const { store, clock, push, bench } = await setup();
  await train(store, push, bench.id, [[10, 135]]);
  clock.time += DAY;
  await store.startSession(push);
  await log(store, bench.id, [[9, 155]]);
  assert.deepEqual(pairs((await store.openSession())!.exercises[0]!.last?.sets), [[10, 135]]);
});

test('a discarded workout leaves last time as it was', async () => {
  const { store, clock, push, bench } = await setup();
  await train(store, push, bench.id, [[10, 135]]);
  clock.time += DAY;
  await store.startSession(push);
  await log(store, bench.id, [[1, 999]]);
  await store.discardSession((await store.openSession())!.id);
  assert.deepEqual(pairs((await store.lastTime(bench.id))?.sets), [[10, 135]]);
});

test('two sessions at the same moment: the later one wins', async () => {
  const { store, push, bench } = await setup();
  await train(store, push, bench.id, [[10, 100]]);
  await train(store, push, bench.id, [[10, 105]]);
  assert.deepEqual(pairs((await store.lastTime(bench.id))?.sets), [[10, 105]]);
});

test('history keeps every session, newest first, and old numbers never change', async () => {
  const { store, clock, push, bench } = await setup();
  for (const weight of [100, 105, 110]) {
    await train(store, push, bench.id, [[10, weight]]);
    clock.time += DAY;
  }
  const history = await store.exerciseHistory(bench.id);
  assert.deepEqual(history.map((s) => pairs(s.sets)), [[[10, 110]], [[10, 105]], [[10, 100]]]);
});

test('a finished session refuses every kind of edit', async () => {
  const { store, push, bench } = await setup();
  await store.startSession(push);
  await log(store, bench.id, [[10, 135]]);
  const session = (await store.openSession())!;
  const exercise = session.exercises[0]!;
  await store.finishSession(session.id);
  await assert.rejects(store.saveSet(exercise.sets[0]!.id, { reps: 1, weight: 1 }));
  await assert.rejects(store.addSet(exercise.id));
  await assert.rejects(store.addExercisesToSession(session.id, [bench.id]));
  await store.removeSet(exercise.sets[0]!.id);
  await store.discardSession(session.id);
  assert.deepEqual(pairs((await store.lastTime(bench.id))?.sets), [[10, 135]]);
});

test('removing a middle set moves later sets up; empty rows are dropped at finish', async () => {
  const { store, push, bench } = await setup();
  await store.startSession(push);
  await log(store, bench.id, [[10, 100], [9, 110], [8, 120], [null, null]]);
  const session = (await store.openSession())!;
  await store.removeSet(session.exercises[0]!.sets[1]!.id);
  assert.equal(await store.finishSession(session.id), 2);
  assert.deepEqual(pairs((await store.lastTime(bench.id))?.sets), [[10, 100], [8, 120]]);
});

test('bodyweight sets (no weight) and zero are both kept as entered', async () => {
  const { store, push, bench } = await setup();
  await store.startSession(push);
  await log(store, bench.id, [[12, null], [0, 225]]);
  await store.finishSession((await store.openSession())!.id);
  assert.deepEqual(pairs((await store.lastTime(bench.id))?.sets), [[12, null], [0, 225]]);
});

test('an empty workout cannot be finished', async () => {
  const { store, push } = await setup();
  await store.startSession(push);
  await assert.rejects(store.finishSession((await store.openSession())!.id), /at least one set/);
  assert.ok(await store.openSession());
});

test('only one workout can be open at a time', async () => {
  const { store, push, full } = await setup();
  await store.startSession(push);
  await assert.rejects(store.startSession(full), /current workout/);
});

test('sets survive the app closing before Finish', async () => {
  const path = join(mkdtempSync(join(tmpdir(), 'lastlift-')), 'test.db');
  const before = await createStore(openTestDatabase(path));
  const squat = await before.addExercise('Squat');
  await before.startSession(await before.saveWorkout(null, 'Legs', [squat.id]));
  await log(before, squat.id, [[5, 225]]);
  const after = await createStore(openTestDatabase(path));
  assert.deepEqual(pairs((await after.openSession())!.exercises[0]!.sets), [[5, 225]]);
});

test('fast taps are saved in order and do not break a transaction', async () => {
  const { store, push, bench } = await setup();
  await store.startSession(push);
  const session = (await store.openSession())!;
  const id = session.exercises[0]!.sets[0]!.id;
  const saves = [1, 13, 135].map((weight) => store.saveSet(id, { reps: 10, weight }));
  await Promise.all([...saves, store.finishSession(session.id)]);
  assert.deepEqual(pairs((await store.lastTime(bench.id))?.sets), [[10, 135]]);
});

test('renaming, editing or deleting things keeps history', async () => {
  const { store, push, bench } = await setup();
  await train(store, push, bench.id, [[10, 135]]);
  await store.renameExercise(bench.id, 'Flat bench');
  await store.deleteWorkout(push);
  await store.removeExercise(bench.id);
  assert.ok(!(await store.listExercises()).some((e) => e.id === bench.id));
  const again = await store.addExercise('  flat   BENCH ');
  assert.equal(again.id, bench.id);
  const [past] = await store.exerciseHistory(bench.id);
  assert.equal(past?.workoutName, 'Push');
  assert.deepEqual(pairs(past?.sets), [[10, 135]]);
});

test('an exercise cannot be renamed over another one', async () => {
  const { store, bench } = await setup();
  await assert.rejects(store.renameExercise(bench.id, 'barbell ROW'), /already have/);
});

test('adding an exercise mid-workout brings its last time and leaves the saved workout alone', async () => {
  const { store, clock, push, full, bench, row } = await setup();
  await train(store, full, row.id, [[12, 95], [10, 100]]);
  clock.time += DAY;
  await store.startSession(push);
  await store.addExercisesToSession((await store.openSession())!.id, [row.id]);
  const added = (await store.openSession())!.exercises[1]!;
  assert.deepEqual(pairs(added.last?.sets), [[12, 95], [10, 100]]);
  assert.equal(added.sets.length, 2);
  const saved = (await store.listWorkouts()).find((w) => w.id === push)!;
  assert.deepEqual(saved.exercises.map((e) => e.id), [bench.id]);
});
