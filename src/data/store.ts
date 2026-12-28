import type { Database } from './database';
import type { LoggedSetRow } from '../logic/progress';
import { migrate } from './migrations';

export interface Exercise { id: number; name: string; bankId: string | null }
export interface BankPick { id: string; name: string }
export interface ExerciseSummary extends Exercise { lastDone: number | null }
export interface Workout { id: number; name: string; exercises: Exercise[] }
export interface LoggedSet { reps: number | null; weight: number | null }
export interface CurrentSet extends LoggedSet { id: number }
export interface PastSession { sessionId: number; workoutName: string; startedAt: number; sets: LoggedSet[] }
export interface SessionExercise {
  id: number;
  exerciseId: number;
  name: string;
  bankId: string | null;
  sets: CurrentSet[];
  /** Null means this exercise has never been logged before. */
  last: PastSession | null;
}
export interface Session { id: number; workoutName: string; startedAt: number; exercises: SessionExercise[] }

/** An error whose message is safe to show on screen as is. */
export class UserError extends Error {}

const LOGGED = '(st.reps IS NOT NULL OR st.weight IS NOT NULL)';

export async function createStore(db: Database, now: () => number = Date.now) {
  await migrate(db);

  // Every call waits its turn, so a fast series of taps is saved in order and
  // nothing can land in the middle of another call's transaction.
  let queue: Promise<unknown> = Promise.resolve();
  function inTurn<A extends unknown[], R>(work: (...args: A) => Promise<R>) {
    return (...args: A): Promise<R> => {
      const result = queue.then(() => work(...args));
      queue = result.catch(() => undefined);
      return result;
    };
  }

  async function transaction<T>(work: () => Promise<T>): Promise<T> {
    await db.exec('BEGIN');
    try {
      const result = await work();
      await db.exec('COMMIT');
      return result;
    } catch (error) {
      await db.exec('ROLLBACK');
      throw error;
    }
  }

  const first = async <T,>(sql: string, params: (string | number | null)[] = []) =>
    (await db.all<T>(sql, params))[0] ?? null;

  function cleanName(name: string, what: string): string {
    const clean = name.trim().replace(/\s+/g, ' ');
    if (!clean) throw new UserError(`Give the ${what} a name first.`);
    return clean;
  }

  /**
   * Finished sessions that contain at least one logged set of this exercise,
   * newest first. The open session is left out because it isn't finished.
   */
  async function pastSessions(exerciseId: number, limit: number): Promise<PastSession[]> {
    const found = await db.all<{ seId: number; sessionId: number; workoutName: string; startedAt: number }>(
      `SELECT se.id AS seId, s.id AS sessionId, s.workout_name AS workoutName, s.started_at AS startedAt
         FROM session_exercises se JOIN sessions s ON s.id = se.session_id
        WHERE se.exercise_id = ? AND s.finished_at IS NOT NULL
          AND EXISTS (SELECT 1 FROM sets st WHERE st.session_exercise_id = se.id AND ${LOGGED})
        ORDER BY s.started_at DESC, s.id DESC
        LIMIT ?`,
      [exerciseId, limit],
    );
    const result: PastSession[] = [];
    for (const { seId, ...session } of found) {
      const sets = await db.all<LoggedSet>(
        `SELECT st.reps, st.weight FROM sets st WHERE st.session_exercise_id = ? AND ${LOGGED} ORDER BY st.id`,
        [seId],
      );
      result.push({ ...session, sets });
    }
    return result;
  }

  async function lastTime(exerciseId: number): Promise<PastSession | null> {
    return (await pastSessions(exerciseId, 1))[0] ?? null;
  }

  async function addToSession(sessionId: number, exerciseId: number, position: number) {
    const { lastId } = await db.run(
      'INSERT INTO session_exercises (session_id, exercise_id, position) VALUES (?, ?, ?)',
      [sessionId, exerciseId, position],
    );
    // As many empty rows as last time, or one if there is no last time.
    const rows = (await lastTime(exerciseId))?.sets.length ?? 1;
    for (let i = 0; i < rows; i++) {
      await db.run('INSERT INTO sets (session_exercise_id) VALUES (?)', [lastId]);
    }
  }

  async function openSession(): Promise<Session | null> {
    const session = await first<{ id: number; workoutName: string; startedAt: number }>(
      'SELECT id, workout_name AS workoutName, started_at AS startedAt FROM sessions WHERE finished_at IS NULL',
    );
    if (!session) return null;
    const rows = await db.all<{ id: number; exerciseId: number; name: string; bankId: string | null }>(
      `SELECT se.id, se.exercise_id AS exerciseId, e.name, e.bank_id AS bankId
         FROM session_exercises se JOIN exercises e ON e.id = se.exercise_id
        WHERE se.session_id = ? ORDER BY se.position, se.id`,
      [session.id],
    );
    const exercises: SessionExercise[] = [];
    for (const row of rows) {
      const sets = await db.all<CurrentSet>(
        'SELECT id, reps, weight FROM sets WHERE session_exercise_id = ? ORDER BY id',
        [row.id],
      );
      exercises.push({ ...row, sets, last: await lastTime(row.exerciseId) });
    }
    return { ...session, exercises };
  }

  async function writeWorkoutExercises(workoutId: number, exerciseIds: number[]) {
    await db.run('DELETE FROM workout_exercises WHERE workout_id = ?', [workoutId]);
    for (const [position, exerciseId] of exerciseIds.entries()) {
      await db.run('INSERT INTO workout_exercises (workout_id, exercise_id, position) VALUES (?, ?, ?)', [
        workoutId, exerciseId, position,
      ]);
    }
  }

  async function fromBank(picks: BankPick[]): Promise<Exercise[]> {
    const added: Exercise[] = [];
    for (const pick of picks) {
      const found =
        (await first<Exercise>('SELECT id, name, bank_id AS bankId FROM exercises WHERE bank_id = ?', [pick.id])) ??
        (await first<Exercise>('SELECT id, name, bank_id AS bankId FROM exercises WHERE name = ?', [pick.name]));
      if (found) {
        await db.run('UPDATE exercises SET hidden = 0, bank_id = COALESCE(bank_id, ?) WHERE id = ?', [pick.id, found.id]);
        added.push({ ...found, bankId: found.bankId ?? pick.id });
      } else {
        const { lastId } = await db.run('INSERT INTO exercises (name, bank_id, created_at) VALUES (?, ?, ?)', [pick.name, pick.id, now()]);
        added.push({ id: lastId, name: pick.name, bankId: pick.id });
      }
    }
    return added;
  }

  // Finished sessions are never changed: every write below checks for this.
  const IN_OPEN_SESSION = `session_exercise_id IN (
    SELECT se.id FROM session_exercises se JOIN sessions s ON s.id = se.session_id WHERE s.finished_at IS NULL)`;

  return {
    // ----- Exercises -----
    listExercises: inTurn(() =>
      db.all<ExerciseSummary>(
        `SELECT e.id, e.name, e.bank_id AS bankId,
                (SELECT MAX(s.started_at) FROM session_exercises se JOIN sessions s ON s.id = se.session_id
                  WHERE se.exercise_id = e.id AND s.finished_at IS NOT NULL
                    AND EXISTS (SELECT 1 FROM sets st WHERE st.session_exercise_id = se.id AND ${LOGGED})) AS lastDone
           FROM exercises e WHERE e.hidden = 0 ORDER BY e.name COLLATE NOCASE`,
      )),

    /** Adds an exercise. A name that already exists gives back that exercise with its history. */
    addExercise: inTurn(async (name: string): Promise<Exercise> => {
      const clean = cleanName(name, 'exercise');
      const existing = await first<Exercise>('SELECT id, name, bank_id AS bankId FROM exercises WHERE name = ?', [clean]);
      if (existing) {
        await db.run('UPDATE exercises SET hidden = 0 WHERE id = ?', [existing.id]);
        return existing;
      }
      const { lastId } = await db.run('INSERT INTO exercises (name, created_at) VALUES (?, ?)', [clean, now()]);
      return { id: lastId, name: clean, bankId: null };
    }),

    /** Adds exercises from the built-in bank, reusing the ones you already have along with their history. */
    addFromBank: inTurn((picks: BankPick[]) => transaction(() => fromBank(picks))),

    renameExercise: inTurn(async (id: number, name: string): Promise<string> => {
      const clean = cleanName(name, 'exercise');
      const clash = await first('SELECT id FROM exercises WHERE name = ? AND id <> ?', [clean, id]);
      if (clash) throw new UserError(`You already have an exercise called “${clean}”.`);
      await db.run('UPDATE exercises SET name = ? WHERE id = ?', [clean, id]);
      return clean;
    }),

    /** Takes an exercise out of lists and saved workouts. Its past sessions are kept. */
    removeExercise: inTurn((id: number) =>
      transaction(async () => {
        await db.run('DELETE FROM workout_exercises WHERE exercise_id = ?', [id]);
        await db.run('UPDATE exercises SET hidden = 1 WHERE id = ?', [id]);
      })),

    exerciseHistory: inTurn((exerciseId: number) => pastSessions(exerciseId, -1)),
    lastTime: inTurn(lastTime),

    /** Every set ever finished for an exercise, oldest first, for the Progress tab. */
    allSets: inTurn((exerciseId: number) =>
      db.all<LoggedSetRow>(
        `SELECT s.started_at AS startedAt, st.reps, st.weight
           FROM sets st JOIN session_exercises se ON se.id = st.session_exercise_id JOIN sessions s ON s.id = se.session_id
          WHERE se.exercise_id = ? AND s.finished_at IS NOT NULL AND ${LOGGED}
          ORDER BY s.started_at, st.id`, [exerciseId],
      )),

    // ----- Saved workouts -----
    listWorkouts: inTurn(async (): Promise<Workout[]> => {
      const workouts = await db.all<{ id: number; name: string }>('SELECT id, name FROM workouts ORDER BY id');
      const rows = await db.all<Exercise & { workoutId: number }>(
        `SELECT we.workout_id AS workoutId, e.id, e.name, e.bank_id AS bankId
           FROM workout_exercises we JOIN exercises e ON e.id = we.exercise_id ORDER BY we.position`,
      );
      return workouts.map((w) => ({
        ...w,
        exercises: rows.filter((r) => r.workoutId === w.id).map(({ id, name, bankId }) => ({ id, name, bankId })),
      }));
    }),

    /** Pass null as the id to create a new workout. */
    saveWorkout: inTurn(async (id: number | null, name: string, exerciseIds: number[]) => {
      const clean = cleanName(name, 'workout');
      if (exerciseIds.length === 0) throw new UserError('Add at least one exercise first.');
      return transaction(async () => {
        let workoutId = id;
        if (workoutId === null) {
          workoutId = (await db.run('INSERT INTO workouts (name, created_at) VALUES (?, ?)', [clean, now()])).lastId;
        } else {
          await db.run('UPDATE workouts SET name = ? WHERE id = ?', [clean, workoutId]);
        }
        await writeWorkoutExercises(workoutId, exerciseIds);
        return workoutId;
      });
    }),

    /** Saves ready-made workouts as your own, so you can change them however you like. */
    addWorkouts: inTurn((days: { name: string; exercises: BankPick[] }[]) =>
      transaction(async () => {
        for (const day of days) {
          const exercises = await fromBank(day.exercises);
          const { lastId } = await db.run('INSERT INTO workouts (name, created_at) VALUES (?, ?)', [day.name, now()]);
          await writeWorkoutExercises(lastId, [...new Set(exercises.map((e) => e.id))]);
        }
      })),

    /** Deletes the saved list only. Sessions done with it stay in history. */
    deleteWorkout: inTurn(async (id: number) => {
      await db.run('DELETE FROM workouts WHERE id = ?', [id]);
    }),

    // ----- The workout in progress -----
    openSession: inTurn(openSession),

    startSession: inTurn(async (workoutId: number) => {
      if (await first('SELECT id FROM sessions WHERE finished_at IS NULL')) {
        throw new UserError('Finish or discard your current workout first.');
      }
      const workout = await first<{ name: string }>('SELECT name FROM workouts WHERE id = ?', [workoutId]);
      const exercises = await db.all<{ id: number }>(
        'SELECT exercise_id AS id FROM workout_exercises WHERE workout_id = ? ORDER BY position', [workoutId],
      );
      if (!workout || exercises.length === 0) throw new UserError('Add an exercise to this workout first.');
      await transaction(async () => {
        const { lastId } = await db.run(
          'INSERT INTO sessions (workout_id, workout_name, started_at) VALUES (?, ?, ?)',
          [workoutId, workout.name, now()],
        );
        for (const [position, exercise] of exercises.entries()) await addToSession(lastId, exercise.id, position);
      });
    }),

    /** Adds exercises to today's session only; the saved workout doesn't change. */
    addExercisesToSession: inTurn(async (sessionId: number, exerciseIds: number[]) => {
      const open = await first('SELECT id FROM sessions WHERE id = ? AND finished_at IS NULL', [sessionId]);
      if (!open) throw new UserError('That workout is already finished.');
      await transaction(async () => {
        const row = await first<{ next: number }>(
          'SELECT COALESCE(MAX(position), -1) + 1 AS next FROM session_exercises WHERE session_id = ?', [sessionId],
        );
        let position = row?.next ?? 0;
        for (const id of exerciseIds) await addToSession(sessionId, id, position++);
      });
    }),

    saveSet: inTurn(async (setId: number, values: LoggedSet) => {
      const { changes } = await db.run(
        `UPDATE sets SET reps = ?, weight = ? WHERE id = ? AND ${IN_OPEN_SESSION}`,
        [values.reps, values.weight, setId],
      );
      if (changes === 0) throw new Error('Set is not in an open session');
    }),

    addSet: inTurn(async (sessionExerciseId: number): Promise<CurrentSet> => {
      const { lastId, changes } = await db.run(
        `INSERT INTO sets (session_exercise_id)
         SELECT se.id FROM session_exercises se JOIN sessions s ON s.id = se.session_id
          WHERE se.id = ? AND s.finished_at IS NULL`,
        [sessionExerciseId],
      );
      if (changes === 0) throw new Error('Exercise is not in an open session');
      return { id: lastId, reps: null, weight: null };
    }),

    removeSet: inTurn(async (setId: number) => {
      await db.run(`DELETE FROM sets WHERE id = ? AND ${IN_OPEN_SESSION}`, [setId]);
    }),

    /** Keeps every set that has a number, drops the empty rows, and closes the session. */
    finishSession: inTurn(async (sessionId: number): Promise<number> => {
      const row = await first<{ total: number }>(
        `SELECT COUNT(*) AS total FROM sets st JOIN session_exercises se ON se.id = st.session_exercise_id
          WHERE se.session_id = ? AND ${LOGGED}`, [sessionId],
      );
      const total = row?.total ?? 0;
      if (total === 0) throw new UserError('Enter at least one set before finishing, or discard this workout.');
      await transaction(async () => {
        await db.run(
          `DELETE FROM sets WHERE reps IS NULL AND weight IS NULL
              AND session_exercise_id IN (SELECT id FROM session_exercises WHERE session_id = ?)`, [sessionId],
        );
        await db.run('UPDATE sessions SET finished_at = ? WHERE id = ? AND finished_at IS NULL', [now(), sessionId]);
      });
      return total;
    }),

    /** Throws away the workout in progress. Finished sessions can't be discarded. */
    discardSession: inTurn(async (sessionId: number) => {
      await db.run('DELETE FROM sessions WHERE id = ? AND finished_at IS NULL', [sessionId]);
    }),
  };
}

export type Store = Awaited<ReturnType<typeof createStore>>;
