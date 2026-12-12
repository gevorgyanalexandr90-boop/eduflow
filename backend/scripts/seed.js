// Usage: npm run seed   → wipes the database and re-seeds the sample data.
import { createSchema, dropAll } from '../config/database.js';
import { seedDatabase } from '../seed/seed.js';

if (process.argv.includes('--reset')) {
  dropAll();
  console.log('[eduflow] Database cleared.');
}
createSchema();
seedDatabase();
