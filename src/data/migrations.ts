import type { Database } from './database';

/**
 * Each entry upgrades the database by one version. Only ever add to the end:
 * phones that already have data run just the entries they are missing.
 */
export const MIGRATIONS: string[] = [
  `
  CREATE TABLE exercises (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL COLLATE NOCASE UNIQUE,
    hidden INTEGER NOT NULL DEFAULT 0,
    created_at INTEGER NOT NULL
  );

  CREATE TABLE workouts (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    created_at INTEGER NOT NULL
  );

  -- A saved workout is only an ordered list of exercises. It has no reps or weight.
  CREATE TABLE workout_exercises (
    workout_id INTEGER NOT NULL REFERENCES workouts(id) ON DELETE CASCADE,
    exercise_id INTEGER NOT NULL REFERENCES exercises(id),
    position INTEGER NOT NULL,
    PRIMARY KEY (workout_id, exercise_id)
  );

  -- One row per time you train. finished_at stays empty until you tap Finish.
  -- Times are UTC milliseconds, so other data can be matched to a session later.
  CREATE TABLE sessions (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    workout_id INTEGER REFERENCES workouts(id) ON DELETE SET NULL,
    workout_name TEXT NOT NULL,
    started_at INTEGER NOT NULL,
    finished_at INTEGER
  );
  CREATE UNIQUE INDEX one_open_session ON sessions((1)) WHERE finished_at IS NULL;

  CREATE TABLE session_exercises (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    session_id INTEGER NOT NULL REFERENCES sessions(id) ON DELETE CASCADE,
    exercise_id INTEGER NOT NULL REFERENCES exercises(id),
    position INTEGER NOT NULL,
    UNIQUE (session_id, exercise_id)
  );
  CREATE INDEX session_exercises_by_exercise ON session_exercises(exercise_id);

  -- Set number is the order of ids within a session exercise.
  CREATE TABLE sets (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    session_exercise_id INTEGER NOT NULL REFERENCES session_exercises(id) ON DELETE CASCADE,
    reps INTEGER,
    weight REAL
  );
  CREATE INDEX sets_by_session_exercise ON sets(session_exercise_id);
  `,
  // Links an exercise to its guide in the built-in bank, so renaming it keeps the guide.
  `
  ALTER TABLE exercises ADD COLUMN bank_id TEXT;
  CREATE UNIQUE INDEX exercises_by_bank ON exercises(bank_id) WHERE bank_id IS NOT NULL;
  `,
];

export async function migrate(db: Database): Promise<void> {
  await db.exec('PRAGMA foreign_keys = ON;');
  const rows = await db.all<{ user_version: number }>('PRAGMA user_version');
  const current = rows[0]?.user_version ?? 0;
  for (let version = current; version < MIGRATIONS.length; version++) {
    await db.exec('BEGIN');
    try {
      await db.exec(MIGRATIONS[version]!);
      await db.exec(`PRAGMA user_version = ${version + 1}`);
      await db.exec('COMMIT');
    } catch (error) {
      await db.exec('ROLLBACK');
      throw error;
    }
  }
}
