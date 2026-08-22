-- AgriMem AI — Full Database Schema
-- Run against CockroachDB (compatible with PostgreSQL 13+)

-- ─── Users ────────────────────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS users (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    email VARCHAR(255) UNIQUE NOT NULL,
    password_hash VARCHAR(255) NOT NULL,
    name VARCHAR(255) NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT clock_timestamp(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT clock_timestamp()
);

-- ─── Farmer Profiles ──────────────────────────────────────────────────────────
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

-- ─── Farm Memories (core feature) ─────────────────────────────────────────────
-- Each row is a complete farming event/experience
CREATE TABLE IF NOT EXISTS farm_memories (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    crop VARCHAR(255) NOT NULL,
    category VARCHAR(100) NOT NULL DEFAULT 'General',
    -- categories: Plant Health, Pest & Disease, Weather, Soil, Harvest, Planting, Equipment, Other
    description TEXT NOT NULL,
    ai_summary TEXT,
    date DATE NOT NULL DEFAULT CURRENT_DATE,
    location VARCHAR(255),
    status VARCHAR(50) NOT NULL DEFAULT 'active',
    -- status: active, resolved, monitoring
    tags TEXT[],
    photo_url TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT clock_timestamp(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT clock_timestamp()
);

-- ─── Memory Actions ────────────────────────────────────────────────────────────
-- Actions taken in response to a farm memory event
CREATE TABLE IF NOT EXISTS memory_actions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    memory_id UUID NOT NULL REFERENCES farm_memories(id) ON DELETE CASCADE,
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    action_description TEXT NOT NULL,
    action_date DATE NOT NULL DEFAULT CURRENT_DATE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT clock_timestamp()
);

-- ─── Memory Outcomes ──────────────────────────────────────────────────────────
-- Follow-up outcomes/results recorded by the farmer
CREATE TABLE IF NOT EXISTS memory_outcomes (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    memory_id UUID NOT NULL REFERENCES farm_memories(id) ON DELETE CASCADE,
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    outcome VARCHAR(50) NOT NULL DEFAULT 'improved',
    -- outcome: improved, no_change, worsened
    notes TEXT,
    outcome_date DATE NOT NULL DEFAULT CURRENT_DATE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT clock_timestamp()
);

-- ─── AI-Organized Memory Embeddings (for semantic search) ─────────────────────
CREATE TABLE IF NOT EXISTS farm_memory_embeddings (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    memory_id UUID NOT NULL REFERENCES farm_memories(id) ON DELETE CASCADE,
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    content TEXT NOT NULL,
    embedding VECTOR(1536),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT clock_timestamp()
);

CREATE INDEX IF NOT EXISTS farm_memory_embeddings_hnsw_idx
    ON farm_memory_embeddings USING HNSW (embedding vector_cosine_ops);

-- ─── Legacy: Chat Conversations & Messages ────────────────────────────────────
CREATE TABLE IF NOT EXISTS conversations (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    title VARCHAR(255) NOT NULL DEFAULT 'New Conversation',
    created_at TIMESTAMP WITH TIME ZONE DEFAULT clock_timestamp(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT clock_timestamp()
);

CREATE TABLE IF NOT EXISTS messages (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    conversation_id UUID NOT NULL REFERENCES conversations(id) ON DELETE CASCADE,
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    role VARCHAR(50) NOT NULL,
    content TEXT NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT clock_timestamp()
);

-- ─── Legacy: Memories & Embeddings ───────────────────────────────────────────
CREATE TABLE IF NOT EXISTS memories (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    memory_type VARCHAR(100) NOT NULL,
    content TEXT NOT NULL,
    importance VARCHAR(50) NOT NULL DEFAULT 'medium',
    created_at TIMESTAMP WITH TIME ZONE DEFAULT clock_timestamp(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT clock_timestamp()
);

CREATE TABLE IF NOT EXISTS memory_embeddings (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    memory_id UUID REFERENCES memories(id) ON DELETE CASCADE,
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    content TEXT NOT NULL,
    embedding VECTOR(1536),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT clock_timestamp()
);

CREATE INDEX IF NOT EXISTS memory_embeddings_hnsw_idx
    ON memory_embeddings USING HNSW (embedding vector_cosine_ops);

-- ─── Indexes ──────────────────────────────────────────────────────────────────
CREATE INDEX IF NOT EXISTS idx_farm_memories_user_id ON farm_memories(user_id);
CREATE INDEX IF NOT EXISTS idx_farm_memories_status ON farm_memories(status);
CREATE INDEX IF NOT EXISTS idx_farm_memories_crop ON farm_memories(crop);
CREATE INDEX IF NOT EXISTS idx_memory_actions_memory_id ON memory_actions(memory_id);
CREATE INDEX IF NOT EXISTS idx_memory_outcomes_memory_id ON memory_outcomes(memory_id);
CREATE INDEX IF NOT EXISTS idx_farmer_profiles_user_id ON farmer_profiles(user_id);
CREATE INDEX IF NOT EXISTS idx_conversations_user_id ON conversations(user_id);
CREATE INDEX IF NOT EXISTS idx_messages_conversation_id ON messages(conversation_id);
CREATE INDEX IF NOT EXISTS idx_memories_user_id ON memories(user_id);
