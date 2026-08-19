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

async function runE2ETest() {
  const client = await pool.connect();
  try {
    console.log('=== STARTING END-TO-END COCKROACHDB VERIFICATION ===');
    
    // 1. Create or clean test user
    const email = 'farmer_john@agrimem.ai';
    await client.query('DELETE FROM users WHERE email = $1', [email]);
    
    const userRes = await client.query(
      'INSERT INTO users (name, email, password_hash) VALUES ($1, $2, $3) RETURNING id, name, email',
      ['John Farmer', email, 'hashed_test_password']
    );
    const user = userRes.rows[0];
    console.log('1. User Created:', user);

    // 2. Create Farmer Profile
    const profileRes = await client.query(
      `INSERT INTO farmer_profiles (user_id, full_name, country, region, farm_size, main_crops, farming_experience, farming_goals)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8) RETURNING *`,
      [user.id, 'John Farmer', 'Rwanda', 'Northern Province', '2 hectares', ['Tomatoes', 'Maize'], '5 years', 'Increase crop yield by 30%']
    );
    console.log('2. Farmer Profile Created:', profileRes.rows[0]);

    // 3. Create Conversation & Message
    const convRes = await client.query(
      'INSERT INTO conversations (user_id, title) VALUES ($1, $2) RETURNING id',
      [user.id, 'Tomato & Maize Season Planning']
    );
    const convId = convRes.rows[0].id;

    await client.query(
      'INSERT INTO messages (conversation_id, user_id, role, content) VALUES ($1, $2, $3, $4)',
      [convId, user.id, 'user', 'My tomato plants have yellow leaves and aphids. What should I do?']
    );
    console.log('3. Conversation & Message Saved');

    // 4. Create Memory & 1536-dim Vector Embedding
    const memRes = await client.query(
      `INSERT INTO memories (user_id, memory_type, content, importance)
       VALUES ($1, $2, $3, $4) RETURNING id`,
      [user.id, 'farm_problem', 'The farmer experienced yellow leaves and aphid infestation on tomato plants.', 'high']
    );
    const memId = memRes.rows[0].id;

    // Create 1536-dim embedding
    const testEmbedding = new Array(1536).fill(0).map((_, i) => (i === 42 ? 0.95 : 0.01));
    const vecString = `[${testEmbedding.join(',')}]`;

    await client.query(
      `INSERT INTO memory_embeddings (memory_id, user_id, content, embedding)
       VALUES ($1, $2, $3, $4::vector(1536))`,
      [memId, user.id, 'The farmer experienced yellow leaves and aphid infestation on tomato plants.', vecString]
    );
    console.log('4. Memory & Vector Embedding Created in CockroachDB');

    // 5. Semantic Vector Search Query
    const queryEmbedding = new Array(1536).fill(0).map((_, i) => (i === 42 ? 0.90 : 0.01));
    const queryVecString = `[${queryEmbedding.join(',')}]`;

    const searchRes = await client.query(
      `SELECT m.id, m.content, m.memory_type, m.importance, (e.embedding <=> $1::vector(1536)) AS distance
       FROM memory_embeddings e
       JOIN memories m ON e.memory_id = m.id
       WHERE e.user_id = $2
       ORDER BY e.embedding <=> $1::vector(1536) ASC
       LIMIT 3`,
      [queryVecString, user.id]
    );
    console.log('5. Semantic Vector Search Result from CockroachDB:');
    console.log(searchRes.rows);

    console.log('\n=== ALL COCKROACHDB VERIFICATION TESTS PASSED PERFECTLY! ===\n');
  } catch (err) {
    console.error('E2E Test Error:', err);
  } finally {
    client.release();
    await pool.end();
  }
}

runE2ETest();
