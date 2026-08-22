const { Pool } = require('pg');

const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
  ssl: { rejectUnauthorized: false },
  connectionTimeoutMillis: 20000,
});

async function main() {
  try {
    console.log('Connecting to CockroachDB...');
    const client = await pool.connect();
    console.log('✅ Connected!');

    // Check DB version
    const ver = await client.query('SELECT current_database(), version()');
    console.log('DB:', ver.rows[0].current_database);
    console.log('Version:', ver.rows[0].version.split(' ').slice(0, 3).join(' '));

    // List existing tables
    const tables = await client.query(
      "SELECT table_name FROM information_schema.tables WHERE table_schema='public' ORDER BY table_name"
    );
    console.log('\nExisting tables:');
    if (tables.rows.length === 0) {
      console.log('  (none — schema has not been applied yet)');
    } else {
      tables.rows.forEach(r => console.log(' ', r.table_name));
    }

    client.release();
  } catch (err) {
    console.error('❌ Connection failed:', err.message);
    console.error('Code:', err.code);
  } finally {
    await pool.end();
  }
}

main();
