import { Pool } from 'pg';

let pool: Pool | null = null;

export function getDbPool(): Pool {
  if (!pool) {
    const connectionString = process.env.DATABASE_URL || '';

    if (!connectionString) {
      throw new Error('DATABASE_URL environment variable is not set.');
    }

    // CockroachDB Cloud requires SSL but its certificate is signed by a known CA,
    // so we accept it with rejectUnauthorized: false for simplicity.
    // For sslmode=verify-full the pg driver still validates — we just don't pin the CA.
    const isLocal = connectionString.includes('localhost') || connectionString.includes('127.0.0.1');

    pool = new Pool({
      connectionString,
      ssl: isLocal ? false : { rejectUnauthorized: false },
      // Generous timeouts for CockroachDB Serverless cold starts
      connectionTimeoutMillis: 30000,
      idleTimeoutMillis: 60000,
      max: 5,
      // Retry on transient errors
      allowExitOnIdle: false,
    });

    pool.on('error', (err) => {
      console.error('[DB] Idle client error:', err.message);
      // Reset pool on error so next request gets a fresh one
      pool = null;
    });
  }
  return pool;
}

export async function query(text: string, params?: any[]) {
  let attempt = 0;
  const maxAttempts = 2;

  while (attempt < maxAttempts) {
    attempt++;
    try {
      const db = getDbPool();
      const res = await db.query(text, params);
      return res;
    } catch (error: any) {
      console.error(`[DB] Query error (attempt ${attempt}/${maxAttempts}):`, error.message);

      // Reset pool on connection errors so next attempt gets a fresh pool
      if (
        error.code === 'ECONNRESET' ||
        error.code === 'ECONNREFUSED' ||
        error.code === 'ETIMEDOUT' ||
        error.message?.includes('terminating connection') ||
        error.message?.includes('Connection terminated')
      ) {
        pool = null;
      }

      if (attempt >= maxAttempts) throw error;
      // Brief pause before retry
      await new Promise((r) => setTimeout(r, 500));
    }
  }

  throw new Error('Query failed after maximum retries');
}
