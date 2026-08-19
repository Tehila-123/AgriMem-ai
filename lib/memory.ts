import { query } from './db';
import { generateEmbedding } from './bedrock';

export async function getFarmerProfile(userId: string) {
  const res = await query('SELECT * FROM farmer_profiles WHERE user_id = $1', [userId]);
  return res.rows[0] || null;
}

export async function getRecentMemories(userId: string, limit = 5) {
  const res = await query(
    'SELECT * FROM memories WHERE user_id = $1 ORDER BY created_at DESC LIMIT $2',
    [userId, limit]
  );
  return res.rows;
}

/**
 * Perform semantic vector similarity search in CockroachDB using HNSW vector index
 */
export async function searchSimilarMemories(userId: string, queryText: string, limit = 3) {
  try {
    const embedding = await generateEmbedding(queryText);
    const vectorString = `[${embedding.join(',')}]`;

    const res = await query(
      `SELECT m.content, m.memory_type, m.importance, (e.embedding <=> $1::vector) AS distance
       FROM memory_embeddings e
       JOIN memories m ON e.memory_id = m.id
       WHERE e.user_id = $2
       ORDER BY e.embedding <=> $1::vector ASC
       LIMIT $3`,
      [vectorString, userId, limit]
    );

    return res.rows;
  } catch (error) {
    console.error('Vector search error:', error);
    // Fallback to recent memories if vector distance search fails
    const fallback = await getRecentMemories(userId, limit);
    return fallback.map(m => ({ ...m, distance: 0 }));
  }
}

/**
 * Extract important facts and save to memories and memory_embeddings
 */
export async function extractAndStoreMemory(userId: string, userMessage: string) {
  const lower = userMessage.toLowerCase();
  const trimmed = userMessage.trim();

  // Skip very short or meaningless messages
  if (trimmed.length < 15) return;

  // Skip purely conversational filler that carries no farm information
  const fillerPatterns = /^(yes|no|ok|okay|thanks|thank you|sure|alright|got it|understood|hello|hi|hey|good|great|nice|cool|wow|really|exactly|right|i see|i know|agreed|sounds good|perfect|absolutely|definitely)[\s!.,?]*$/i;
  if (fillerPatterns.test(trimmed)) return;

  let memoryType = 'general';
  let importance = 'medium';
  let shouldStore = false;

  if (lower.includes('grow') || lower.includes('farm') || lower.includes('acre') || lower.includes('hectare') || lower.includes('crop') || lower.includes('plant')) {
    memoryType = 'profile_fact';
    importance = 'high';
    shouldStore = true;
  } else if (lower.includes('pest') || lower.includes('disease') || lower.includes('aphid') || lower.includes('yellow') || lower.includes('blight') || lower.includes('rot') || lower.includes('problem') || lower.includes('insect') || lower.includes('bug') || lower.includes('wilt') || lower.includes('fungus') || lower.includes('mold')) {
    memoryType = 'farm_problem';
    importance = 'high';
    shouldStore = true;
  } else if (lower.includes('goal') || lower.includes('want to') || lower.includes('harvest') || lower.includes('increase') || lower.includes('improve') || lower.includes('plan')) {
    memoryType = 'goal';
    importance = 'medium';
    shouldStore = true;
  } else if (trimmed.length > 60) {
    // Only store longer conversational messages that likely contain real info
    memoryType = 'conversation_fact';
    importance = 'low';
    shouldStore = true;
  }

  if (!shouldStore) return;

  try {
    // Basic deduplication: skip if identical content was already stored for this user
    const dedupCheck = await query(
      `SELECT id FROM memories WHERE user_id = $1 AND content = $2 LIMIT 1`,
      [userId, trimmed]
    );
    if (dedupCheck.rows.length > 0) return; // Already stored this exact message

    // Insert into memories
    const memoryRes = await query(
      `INSERT INTO memories (user_id, memory_type, content, importance)
       VALUES ($1, $2, $3, $4) RETURNING id`,
      [userId, memoryType, trimmed, importance]
    );

    const memoryId = memoryRes.rows[0].id;
    const embedding = await generateEmbedding(trimmed);
    const vectorString = `[${embedding.join(',')}]`;

    // Insert into memory_embeddings
    await query(
      `INSERT INTO memory_embeddings (memory_id, user_id, content, embedding)
       VALUES ($1, $2, $3, $4::vector)`,
      [memoryId, userId, trimmed, vectorString]
    );
  } catch (error) {
    console.error('Failed to store memory and embedding:', error);
  }
}

/**
 * Build rich context for Amazon Bedrock combining profile, semantic memories, and conversation
 */
export async function buildAgentContext(userId: string, currentMessage: string): Promise<string> {
  const profile = await getFarmerProfile(userId);
  const relevantMemories = await searchSimilarMemories(userId, currentMessage, 4);

  let contextString = '=== FARMER PROFILE ===\n';
  if (profile) {
    contextString += `Name: ${profile.full_name}\n`;
    contextString += `Country: ${profile.country}, Region: ${profile.region}\n`;
    contextString += `Farm Size: ${profile.farm_size}\n`;
    contextString += `Main Crops: ${profile.main_crops?.join(', ')}\n`;
    contextString += `Experience: ${profile.farming_experience}\n`;
    contextString += `Goals: ${profile.farming_goals}\n`;
  } else {
    contextString += 'No profile created yet.\n';
  }

  contextString += '\n=== RELEVANT LONG-TERM MEMORIES (Retrieved via Semantic Vector Search) ===\n';
  if (relevantMemories.length > 0) {
    relevantMemories.forEach((m, idx) => {
      contextString += `${idx + 1}. [Type: ${m.memory_type}, Importance: ${m.importance || 'medium'}] ${m.content}\n`;
    });
  } else {
    contextString += 'No specific previous memories found.\n';
  }

  return contextString;
}
