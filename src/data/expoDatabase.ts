import * as SQLite from 'expo-sqlite';
import type { Database } from './database';

export async function openPhoneDatabase(): Promise<Database> {
  const db = await SQLite.openDatabaseAsync('lastlift.db');
  return {
    exec: (sql) => db.execAsync(sql),
    run: async (sql, params = []) => {
      const result = await db.runAsync(sql, params);
      return { lastId: result.lastInsertRowId, changes: result.changes };
    },
    all: <T,>(sql: string, params: (string | number | null)[] = []) => db.getAllAsync<T>(sql, params),
  };
}
