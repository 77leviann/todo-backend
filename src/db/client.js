import { neon } from '@neondatabase/serverless';

let sqlClient;
let activeDatabaseUrl;

export function getSql() {
  const databaseUrl = process.env.DATABASE_URL;

  if (!databaseUrl) {
    const error = new Error('DATABASE_URL is not configured');
    error.code = 'DATABASE_URL_MISSING';
    throw error;
  }

  // Reusing this lightweight HTTP query function is safe in a warm Vercel
  // function. Recreate it only when the environment URL changes.
  if (!sqlClient || activeDatabaseUrl !== databaseUrl) {
    sqlClient = neon(databaseUrl);
    activeDatabaseUrl = databaseUrl;
  }

  return sqlClient;
}
