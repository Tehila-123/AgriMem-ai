const fs = require('fs');
const path = require('path');
const { Pool } = require('pg');

function loadEnv() {
  const envPath = path.resolve(__dirname, '../.env.local');
  if (fs.existsSync(envPath)) {
    const lines = fs.readFileSync(envPath, 'utf8').split('\n');
    for (const line of lines) {
      const trimmed = line.trim();
      if (trimmed && !trimmed.startsWith('#')) {
        const parts = trimmed.split('=');
        const key = parts[0].trim();
        const value = parts.slice(1).join('=').trim();
        process.env[key] = value;
      }
    }
  }
}

loadEnv();

const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
  ssl: { rejectUnauthorized: false },
});

async function testVectorSearch() {
  const client = await pool.connect();
  try {
    console.log('Testing vector functionality in CockroachDB...');
    
    // Check vector type support
    const res = await client.query("SELECT '[0.1, 0.2, 0.3]'::vector(3) <=> '[0.1, 0.2, 0.3]'::vector(3) AS dist");
    console.log('Cosine distance calculation success:', res.rows[0]);

    console.log('Testing 1536 dimension vector...');
    const testVec1 = new Array(1536).fill(0.01);
    const testVec2 = new Array(1536).fill(0.02);
    const vecStr1 = `[${testVec1.join(',')}]`;
    const vecStr2 = `[${testVec2.join(',')}]`;

    const res1536 = await client.query(
      `SELECT $1::vector(1536) <=> $2::vector(1536) AS dist`,
      [vecStr1, vecStr2]
    );
    console.log('1536-dim vector distance calculation success:', res1536.rows[0]);
  } catch (err) {
    console.error('Vector test error:', err);
  } finally {
    client.release();
    await pool.end();
  }
}

testVectorSearch();
