import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
export const BACKEND_ROOT = path.resolve(__dirname, '..');

// Load backend/.env if present (Node's built-in loader — no dotenv dependency needed)
const envFile = path.join(BACKEND_ROOT, '.env');
if (fs.existsSync(envFile)) {
  process.loadEnvFile(envFile);
}

// The database file name starts with a dot so file watchers such as VS Code's Live Server
// ignore it (otherwise every database write would reload the page).
const DEFAULT_DB = 'data/.eduflow.db';
const OLD_DEFAULT_DB = 'data/eduflow.db';

// On Vercel the app's files are read-only, so the demo database lives in /tmp. It is
// rebuilt with the sample data whenever Vercel starts a fresh instance (demo mode).
export const ON_VERCEL = Boolean(process.env.VERCEL);

function resolveDbPath() {
  const wanted = process.env.DB_PATH;
  if (!wanted && ON_VERCEL) return '/tmp/eduflow.db';
  if (wanted && wanted !== OLD_DEFAULT_DB) return path.resolve(BACKEND_ROOT, wanted);
  const target = path.resolve(BACKEND_ROOT, DEFAULT_DB);
  const old = path.resolve(BACKEND_ROOT, OLD_DEFAULT_DB);
  // Move a database created by an earlier version so no data is lost.
  if (!fs.existsSync(target) && fs.existsSync(old)) {
    for (const suffix of ['', '-wal', '-shm']) {
      if (fs.existsSync(old + suffix)) fs.renameSync(old + suffix, target + suffix);
    }
  }
  return target;
}

const DEV_SECRET = 'eduflow-dev-secret-do-not-use-in-production';

export const config = {
  port: Number(process.env.PORT) || 5050,
  // Never use the public development secret on a hosted demo: fall back to a random one.
  jwtSecret: process.env.JWT_SECRET || (ON_VERCEL ? crypto.randomBytes(32).toString('hex') : DEV_SECRET),
  jwtExpiresIn: Number(process.env.JWT_EXPIRES_IN) || 60 * 60 * 24 * 7,
  clientUrls: (process.env.CLIENT_URL || 'http://localhost:5173')
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean),
  dbPath: resolveDbPath(),
  isProduction: process.env.NODE_ENV === 'production',
};

if (config.jwtSecret === DEV_SECRET && config.isProduction) {
  console.warn('[eduflow] WARNING: JWT_SECRET is not set. Set it in backend/.env before deploying.');
}
