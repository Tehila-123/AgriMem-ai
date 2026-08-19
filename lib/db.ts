import { Pool } from 'pg';

let pool: Pool | null = null;

export function getDbPool(): Pool {
  if (!pool) {
    const connectionString = process.env.DATABASE_URL || '';
    
    if (!connectionString) {
      console.warn('Warning: DATABASE_URL is not set in environment variables.');
    }

    pool = new Pool({
      connectionString,
      ssl: connectionString.includes('localhost') ? false : { rejectUnauthorized: false },
      connectionTimeoutMillis: 15000, // 15 seconds for cloud TLS handshake
      idleTimeoutMillis: 30000,
      max: 10,
    });

    pool.on('error', (err) => {
      console.error('Unexpected error on idle CockroachDB client:', err);
    });
  }
  return pool;
}

export async function query(text: string, params?: any[]) {
  const db = getDbPool();
  try {
    const res = await db.query(text, params);
    return res;
  } catch (error: any) {
    console.error('Database query error:', error.message);
    throw error;
  }
}
