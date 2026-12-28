import { DatabaseSync } from 'node:sqlite';
import type { Database } from '../src/data/database';

export function openTestDatabase(path = ':memory:'): Database {
  const db = new DatabaseSync(path);
  return {
    exec: async (sql) => db.exec(sql),
    run: async (sql, params = []) => {
      const result = db.prepare(sql).run(...params);
      return { lastId: Number(result.lastInsertRowid), changes: Number(result.changes) };
    },
    all: async <T,>(sql: string, params: (string | number | null)[] = []) =>
      db.prepare(sql).all(...params).map((row) => ({ ...row })) as T[],
  };
}
