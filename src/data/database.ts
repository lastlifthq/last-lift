/**
 * The small set of database calls the app needs. The phone uses expo-sqlite;
 * the tests use Node's built-in SQLite, so both run the same SQL.
 */
export type SqlValue = string | number | null;

export interface Database {
  exec(sql: string): Promise<void>;
  run(sql: string, params?: SqlValue[]): Promise<{ lastId: number; changes: number }>;
  all<T>(sql: string, params?: SqlValue[]): Promise<T[]>;
}
