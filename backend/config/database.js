import fs from 'node:fs';
import path from 'node:path';
import { DatabaseSync } from 'node:sqlite';
import { config } from './env.js';
import { SCHEMA } from '../models/schema.js';

fs.mkdirSync(path.dirname(config.dbPath), { recursive: true });

export const db = new DatabaseSync(config.dbPath);
db.exec('PRAGMA journal_mode = WAL;');
db.exec('PRAGMA foreign_keys = ON;');
db.exec('PRAGMA busy_timeout = 5000;');

const statementCache = new Map();

/** Returns a cached prepared statement for static SQL. */
export function sql(text) {
  let stmt = statementCache.get(text);
  if (!stmt) {
    stmt = db.prepare(text);
    statementCache.set(text, stmt);
  }
  return stmt;
}

/** Runs `fn` inside a transaction, rolling back on error. */
export function transaction(fn) {
  db.exec('BEGIN');
  try {
    const result = fn();
    db.exec('COMMIT');
    return result;
  } catch (err) {
    db.exec('ROLLBACK');
    throw err;
  }
}

export function createSchema() {
  db.exec(SCHEMA);
}

export function dropAll() {
  db.exec('PRAGMA foreign_keys = OFF;');
  const tables = db
    .prepare("SELECT name FROM sqlite_master WHERE type='table' AND name NOT LIKE 'sqlite_%'")
    .all();
  for (const { name } of tables) db.exec(`DROP TABLE IF EXISTS "${name}"`);
  db.exec('PRAGMA foreign_keys = ON;');
}

export function isEmpty() {
  const row = db.prepare('SELECT COUNT(*) AS n FROM courses').get();
  return row.n === 0;
}
