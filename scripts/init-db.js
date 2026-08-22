/**
 * init-db.js — Run this once to create all tables and seed demo data.
 * Usage: node scripts/init-db.js
 */
require('dotenv').config({ path: '.env.local' });
const { Pool } = require('pg');

const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
  ssl: { rejectUnauthorized: false },
});

async function run() {
  const client = await pool.connect();
  console.log('✅ Connected to CockroachDB');

  try {
    await client.query('BEGIN');

    // ── Create tables ───────────────────────────────────────────────────────
    await client.query(`
      CREATE TABLE IF NOT EXISTS users (
        id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        email VARCHAR(255) UNIQUE NOT NULL,
        password_hash VARCHAR(255) NOT NULL,
        name VARCHAR(255) NOT NULL,
        created_at TIMESTAMP WITH TIME ZONE DEFAULT clock_timestamp(),
        updated_at TIMESTAMP WITH TIME ZONE DEFAULT clock_timestamp()
      );
    `);
    console.log('  ✓ users');

    await client.query(`
      CREATE TABLE IF NOT EXISTS farmer_profiles (
        id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
        full_name VARCHAR(255) NOT NULL,
        country VARCHAR(100),
        region VARCHAR(100),
        farm_size VARCHAR(100),
        main_crops TEXT[],
        farming_experience VARCHAR(100),
        farming_goals TEXT,
        created_at TIMESTAMP WITH TIME ZONE DEFAULT clock_timestamp(),
        updated_at TIMESTAMP WITH TIME ZONE DEFAULT clock_timestamp(),
        UNIQUE(user_id)
      );
    `);
    console.log('  ✓ farmer_profiles');

    await client.query(`
      CREATE TABLE IF NOT EXISTS farm_memories (
        id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
        crop VARCHAR(255) NOT NULL,
        category VARCHAR(100) NOT NULL DEFAULT 'General',
        description TEXT NOT NULL,
        ai_summary TEXT,
        date DATE NOT NULL DEFAULT CURRENT_DATE,
        location VARCHAR(255),
        status VARCHAR(50) NOT NULL DEFAULT 'active',
        tags TEXT[],
        photo_url TEXT,
        created_at TIMESTAMP WITH TIME ZONE DEFAULT clock_timestamp(),
        updated_at TIMESTAMP WITH TIME ZONE DEFAULT clock_timestamp()
      );
    `);
    console.log('  ✓ farm_memories');

    await client.query(`
      CREATE TABLE IF NOT EXISTS memory_actions (
        id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        memory_id UUID NOT NULL REFERENCES farm_memories(id) ON DELETE CASCADE,
        user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
        action_description TEXT NOT NULL,
        action_date DATE NOT NULL DEFAULT CURRENT_DATE,
        created_at TIMESTAMP WITH TIME ZONE DEFAULT clock_timestamp()
      );
    `);
    console.log('  ✓ memory_actions');

    await client.query(`
      CREATE TABLE IF NOT EXISTS memory_outcomes (
        id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        memory_id UUID NOT NULL REFERENCES farm_memories(id) ON DELETE CASCADE,
        user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
        outcome VARCHAR(50) NOT NULL DEFAULT 'improved',
        notes TEXT,
        outcome_date DATE NOT NULL DEFAULT CURRENT_DATE,
        created_at TIMESTAMP WITH TIME ZONE DEFAULT clock_timestamp()
      );
    `);
    console.log('  ✓ memory_outcomes');

    await client.query(`
      CREATE TABLE IF NOT EXISTS farm_memory_embeddings (
        id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        memory_id UUID NOT NULL REFERENCES farm_memories(id) ON DELETE CASCADE,
        user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
        content TEXT NOT NULL,
        embedding VECTOR(1536),
        created_at TIMESTAMP WITH TIME ZONE DEFAULT clock_timestamp()
      );
    `);
    console.log('  ✓ farm_memory_embeddings');

    // Try to create HNSW index (may fail on older CockroachDB — non-fatal)
    try {
      await client.query(`
        CREATE INDEX IF NOT EXISTS farm_memory_embeddings_hnsw_idx
          ON farm_memory_embeddings USING HNSW (embedding vector_cosine_ops);
      `);
      console.log('  ✓ HNSW vector index');
    } catch (e) {
      console.log('  ⚠ HNSW index skipped (vector extension may not be available)');
    }

    await client.query(`
      CREATE TABLE IF NOT EXISTS conversations (
        id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
        title VARCHAR(255) NOT NULL DEFAULT 'New Conversation',
        created_at TIMESTAMP WITH TIME ZONE DEFAULT clock_timestamp(),
        updated_at TIMESTAMP WITH TIME ZONE DEFAULT clock_timestamp()
      );
    `);
    console.log('  ✓ conversations');

    await client.query(`
      CREATE TABLE IF NOT EXISTS messages (
        id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        conversation_id UUID NOT NULL REFERENCES conversations(id) ON DELETE CASCADE,
        user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
        role VARCHAR(50) NOT NULL,
        content TEXT NOT NULL,
        created_at TIMESTAMP WITH TIME ZONE DEFAULT clock_timestamp()
      );
    `);
    console.log('  ✓ messages');

    await client.query(`
      CREATE TABLE IF NOT EXISTS memories (
        id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
        memory_type VARCHAR(100) NOT NULL,
        content TEXT NOT NULL,
        importance VARCHAR(50) NOT NULL DEFAULT 'medium',
        created_at TIMESTAMP WITH TIME ZONE DEFAULT clock_timestamp(),
        updated_at TIMESTAMP WITH TIME ZONE DEFAULT clock_timestamp()
      );
    `);
    console.log('  ✓ memories');

    await client.query(`
      CREATE TABLE IF NOT EXISTS memory_embeddings (
        id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        memory_id UUID REFERENCES memories(id) ON DELETE CASCADE,
        user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
        content TEXT NOT NULL,
        embedding VECTOR(1536),
        created_at TIMESTAMP WITH TIME ZONE DEFAULT clock_timestamp()
      );
    `);
    console.log('  ✓ memory_embeddings');

    // ── Indexes ─────────────────────────────────────────────────────────────
    const indexes = [
      `CREATE INDEX IF NOT EXISTS idx_farm_memories_user_id ON farm_memories(user_id)`,
      `CREATE INDEX IF NOT EXISTS idx_farm_memories_status ON farm_memories(status)`,
      `CREATE INDEX IF NOT EXISTS idx_memory_actions_memory_id ON memory_actions(memory_id)`,
      `CREATE INDEX IF NOT EXISTS idx_memory_outcomes_memory_id ON memory_outcomes(memory_id)`,
      `CREATE INDEX IF NOT EXISTS idx_farmer_profiles_user_id ON farmer_profiles(user_id)`,
      `CREATE INDEX IF NOT EXISTS idx_conversations_user_id ON conversations(user_id)`,
      `CREATE INDEX IF NOT EXISTS idx_messages_conversation_id ON messages(conversation_id)`,
      `CREATE INDEX IF NOT EXISTS idx_memories_user_id ON memories(user_id)`,
    ];
    for (const idx of indexes) {
      try { await client.query(idx); } catch (_) {}
    }
    console.log('  ✓ indexes');

    await client.query('COMMIT');
    console.log('\n🎉 All tables created successfully!\n');

    // ── Seed demo data (demo user + 3 farm memories) ─────────────────────────
    console.log('🌱 Seeding demo data...');

    // Create demo user (password: demo1234)
    const bcrypt = require('bcryptjs');
    const passwordHash = await bcrypt.hash('demo1234', 10);

    const userRes = await client.query(
      `INSERT INTO users (email, password_hash, name)
       VALUES ('demo@agrimem.ai', $1, 'Demo Farmer')
       ON CONFLICT (email) DO UPDATE SET name = 'Demo Farmer'
       RETURNING id`,
      [passwordHash]
    );
    const userId = userRes.rows[0].id;
    console.log(`  ✓ Demo user created (email: demo@agrimem.ai, password: demo1234)`);

    // Create farmer profile
    await client.query(
      `INSERT INTO farmer_profiles (user_id, full_name, country, region, farm_size, main_crops, farming_experience, farming_goals)
       VALUES ($1, 'Demo Farmer', 'Rwanda', 'Northern Province', '2 hectares', ARRAY['Tomato', 'Maize', 'Potato'], '5 years', 'Increase yield by 30% and reduce crop losses')
       ON CONFLICT (user_id) DO NOTHING`,
      [userId]
    );
    console.log('  ✓ Farmer profile created');

    // Seed Memory 1: Tomato yellow leaves (resolved)
    const mem1 = await client.query(
      `INSERT INTO farm_memories (user_id, crop, category, description, ai_summary, date, location, status, tags)
       VALUES ($1, 'Tomato', 'Plant Health',
         'My tomato leaves have been turning yellow for the last few days. Some of the lower leaves are drooping and I noticed the yellowing is starting from the bottom of the plant going upward.',
         'Tomato plants showing progressive yellowing from lower leaves, likely nutrient deficiency or overwatering.',
         '2026-08-20', 'Field A - Section 2', 'resolved',
         ARRAY['tomato', 'yellow leaves', 'plant health', 'nutrient deficiency'])
       RETURNING id`,
      [userId]
    );
    const mem1Id = mem1.rows[0].id;
    await client.query(
      `INSERT INTO memory_actions (memory_id, user_id, action_description, action_date)
       VALUES ($1, $2, 'Applied nitrogen-rich fertilizer (NPK 20-10-10) to the base of each plant. Also reduced watering frequency from daily to every 2 days.', '2026-08-21')`,
      [mem1Id, userId]
    );
    await client.query(
      `INSERT INTO memory_outcomes (memory_id, user_id, outcome, notes, outcome_date)
       VALUES ($1, $2, 'improved', 'After 7 days the yellowing stopped and new green leaves appeared. Plants look healthy now.', '2026-08-27')`,
      [mem1Id, userId]
    );
    console.log('  ✓ Memory 1: Tomato yellow leaves (resolved)');

    // Seed Memory 2: Maize brown spots
    const mem2 = await client.query(
      `INSERT INTO farm_memories (user_id, crop, category, description, ai_summary, date, location, status, tags)
       VALUES ($1, 'Maize', 'Pest & Disease',
         'Brown spots appearing on maize leaves. The spots are circular with yellow borders, about 1-2cm in diameter. I noticed them mostly on older lower leaves first.',
         'Maize showing circular brown spots with yellow halos, consistent with grey leaf spot (Cercospora) or northern corn leaf blight.',
         '2026-09-05', 'Field B', 'resolved',
         ARRAY['maize', 'brown spots', 'fungal disease', 'leaf spot'])
       RETURNING id`,
      [userId]
    );
    const mem2Id = mem2.rows[0].id;
    await client.query(
      `INSERT INTO memory_actions (memory_id, user_id, action_description, action_date)
       VALUES ($1, $2, 'Consulted local agricultural officer. Applied recommended fungicide (Mancozeb) as foliar spray. Removed heavily infected lower leaves to reduce spore spread.', '2026-09-07')`,
      [mem2Id, userId]
    );
    await client.query(
      `INSERT INTO memory_outcomes (memory_id, user_id, outcome, notes, outcome_date)
       VALUES ($1, $2, 'improved', 'Spots stopped spreading after second fungicide application. Yield was slightly reduced but crop survived.', '2026-09-20')`,
      [mem2Id, userId]
    );
    console.log('  ✓ Memory 2: Maize brown spots (resolved)');

    // Seed Memory 3: Potato poor growth
    const mem3 = await client.query(
      `INSERT INTO farm_memories (user_id, crop, category, description, ai_summary, date, location, status, tags)
       VALUES ($1, 'Potato', 'Soil',
         'Potato plants showing poor growth. Plants are stunted compared to last season. Leaves are small and pale green. Soil in this area has not been amended in 2 years.',
         'Potato plants stunted with pale green leaves, likely caused by soil nutrient depletion after 2 seasons without soil amendment.',
         '2026-10-10', 'Field C - Lower section', 'monitoring',
         ARRAY['potato', 'poor growth', 'stunted', 'soil nutrients'])
       RETURNING id`,
      [userId]
    );
    const mem3Id = mem3.rows[0].id;
    await client.query(
      `INSERT INTO memory_actions (memory_id, user_id, action_description, action_date)
       VALUES ($1, $2, 'Adjusted watering schedule — changed from daily shallow watering to deep watering every 3 days. Added organic compost around the base of each plant.', '2026-10-12')`,
      [mem3Id, userId]
    );
    await client.query(
      `INSERT INTO memory_outcomes (memory_id, user_id, outcome, notes, outcome_date)
       VALUES ($1, $2, 'no_change', 'After 2 weeks, growth has not significantly improved. Plants still look stunted. May need soil testing.', '2026-10-26')`,
      [mem3Id, userId]
    );
    console.log('  ✓ Memory 3: Potato poor growth (monitoring)');

    console.log('\n✅ Demo data seeded successfully!');
    console.log('   Login with: demo@agrimem.ai / demo1234\n');

  } catch (err) {
    await client.query('ROLLBACK');
    console.error('❌ Error:', err.message);
    process.exit(1);
  } finally {
    client.release();
    await pool.end();
  }
}

run();
