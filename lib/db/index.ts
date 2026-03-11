import Database from 'better-sqlite3';
import path from 'path';
import fs from 'fs';
import { SCHEMA_SQL, MIGRATION_ADD_FSB_SQL } from './schema';

const DB_DIR = path.join(process.cwd(), '.data');
const DB_PATH = process.env.DATABASE_PATH
  ? path.join(process.cwd(), process.env.DATABASE_PATH)
  : path.join(DB_DIR, 'interview-prep.db');

let db: Database.Database | null = null;

export function getDb(): Database.Database {
  if (db) return db;

  if (!fs.existsSync(DB_DIR)) {
    fs.mkdirSync(DB_DIR, { recursive: true });
  }

  db = new Database(DB_PATH);
  db.pragma('journal_mode = WAL');
  db.pragma('foreign_keys = ON');
  db.pragma('synchronous = NORMAL');

  // Initialize schema
  db.exec(SCHEMA_SQL);

  // Migrate existing DBs to support the FSB role (check if topics table lacks FSB in its CHECK constraint)
  const topicsSchema = (db.prepare(`SELECT sql FROM sqlite_master WHERE type='table' AND name='topics'`).get() as { sql: string } | undefined)?.sql ?? '';
  if (!topicsSchema.includes('FSB')) {
    db.exec(MIGRATION_ADD_FSB_SQL);
  }

  // Run seed if fresh DB
  const { runSeedIfNeeded } = require('./seed');
  runSeedIfNeeded(db);

  return db;
}

// Graceful shutdown
if (typeof process !== 'undefined') {
  process.on('exit', () => db?.close());
  process.on('SIGINT', () => {
    db?.close();
    process.exit(0);
  });
}
