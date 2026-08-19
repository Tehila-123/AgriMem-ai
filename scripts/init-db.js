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

const dbUrl = process.env.DATABASE_URL;
if (!dbUrl) {
  console.error('DATABASE_URL is missing in .env.local');
  process.exit(1);
}

const pool = new Pool({
  connectionString: dbUrl,
  ssl: { rejectUnauthorized: false },
});

async function main() {
  console.log('Connecting to CockroachDB...');
  const client = await pool.connect();
  try {
    const versionRes = await client.query('SELECT version()');
    console.log('Connected to CockroachDB:', versionRes.rows[0].version);

    console.log('Executing schema.sql...');
    const schemaFile = fs.readFileSync(path.resolve(__dirname, '../schema.sql'), 'utf8');
    
    // Execute the full schema
    await client.query(schemaFile);
    console.log('Schema executed successfully!');

    // Check all tables
    const tablesRes = await client.query(
      "SELECT table_name FROM information_schema.tables WHERE table_schema = 'public' ORDER BY table_name"
    );
    console.log('Tables created in CockroachDB:', tablesRes.rows.map(r => r.table_name));
  } catch (err) {
    console.error('Error executing schema:', err);
  } finally {
    client.release();
    await pool.end();
  }
}

main();
