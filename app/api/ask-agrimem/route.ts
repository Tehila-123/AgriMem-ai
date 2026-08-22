import { NextResponse } from 'next/server';
import { getSession } from '@/lib/auth';
import { query } from '@/lib/db';
import { invokeChat } from '@/lib/bedrock';
import { generateEmbedding } from '@/lib/bedrock';

interface FarmMemory {
  id: string;
  crop: string;
  category: string;
  description: string;
  ai_summary: string;
  date: string;
  location: string;
  status: string;
  tags: string[];
}

// ─── Semantic search in farm memories ────────────────────────────────────────
async function searchFarmMemories(userId: string, queryText: string): Promise<FarmMemory[]> {
  // 1. Try vector/semantic search
  try {
    const embedding = await generateEmbedding(queryText);
    const vectorString = `[${embedding.join(',')}]`;

    const res = await query(
      `SELECT fm.*, (e.embedding <=> $1::vector) AS distance
       FROM farm_memory_embeddings e
       JOIN farm_memories fm ON e.memory_id = fm.id
       WHERE e.user_id = $2
       ORDER BY e.embedding <=> $1::vector ASC
       LIMIT 5`,
      [vectorString, userId]
    );
    if (res.rows.length > 0) return res.rows;
  } catch (err) {
    console.error('Vector search failed, falling back to keyword search:', err);
  }

  // 2. Fallback: keyword search across description, crop, tags
  const keywords = queryText
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, '')
    .split(/\s+/)
    .filter((w) => w.length > 2)
    .slice(0, 5);

  if (keywords.length === 0) {
    const res = await query(
      `SELECT * FROM farm_memories WHERE user_id = $1 ORDER BY date DESC LIMIT 5`,
      [userId]
    );
    return res.rows;
  }

  const conditions = keywords
    .map((_, i) => `(LOWER(fm.description) LIKE $${i + 2} OR LOWER(fm.crop) LIKE $${i + 2} OR LOWER(fm.category) LIKE $${i + 2})`)
    .join(' OR ');

  const params: any[] = [userId, ...keywords.map((k) => `%${k}%`)];

  const res = await query(
    `SELECT fm.* FROM farm_memories fm
     WHERE fm.user_id = $1 AND (${conditions})
     ORDER BY fm.date DESC
     LIMIT 5`,
    params
  );

  // If nothing found by keywords, return 5 most recent
  if (res.rows.length === 0) {
    const fallback = await query(
      `SELECT * FROM farm_memories WHERE user_id = $1 ORDER BY date DESC LIMIT 5`,
      [userId]
    );
    return fallback.rows;
  }

  return res.rows;
}

// ─── Format memories for AI context ──────────────────────────────────────────
async function buildMemoryContext(memories: FarmMemory[], userId: string): Promise<string> {
  if (memories.length === 0) return 'No farm memories found.';

  let ctx = '';
  for (const m of memories) {
    const actionsRes = await query(
      `SELECT action_description, action_date FROM memory_actions WHERE memory_id = $1 ORDER BY action_date ASC`,
      [m.id]
    );
    const outcomesRes = await query(
      `SELECT outcome, notes, outcome_date FROM memory_outcomes WHERE memory_id = $1 ORDER BY outcome_date ASC`,
      [m.id]
    );

    ctx += `\n--- Memory: ${m.crop} (${new Date(m.date).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' })}) ---\n`;
    ctx += `Category: ${m.category}\n`;
    ctx += `Status: ${m.status}\n`;
    ctx += `Description: ${m.description}\n`;
    if (m.ai_summary) ctx += `Summary: ${m.ai_summary}\n`;
    if (m.location) ctx += `Location: ${m.location}\n`;
    if (m.tags?.length) ctx += `Tags: ${m.tags.join(', ')}\n`;

    if (actionsRes.rows.length > 0) {
      ctx += `Actions Taken:\n`;
      actionsRes.rows.forEach((a) => {
        ctx += `  • ${new Date(a.action_date).toLocaleDateString('en-GB')}: ${a.action_description}\n`;
      });
    }

    if (outcomesRes.rows.length > 0) {
      ctx += `Recorded Outcomes:\n`;
      outcomesRes.rows.forEach((o) => {
        ctx += `  • ${new Date(o.outcome_date).toLocaleDateString('en-GB')}: ${o.outcome}${o.notes ? ' — ' + o.notes : ''}\n`;
      });
    }
  }

  return ctx;
}

export async function POST(request: Request) {
  const session = await getSession();
  if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  try {
    const { question } = await request.json();
    if (!question?.trim()) {
      return NextResponse.json({ error: 'Question is required' }, { status: 400 });
    }

    // 1. Search farm memories for relevant records
    const relevantMemories = await searchFarmMemories(session.userId, question);

    // 2. Build context from retrieved memories
    const memoryContext = await buildMemoryContext(relevantMemories, session.userId);

    // 3. Count total memories for context
    const totalRes = await query('SELECT COUNT(*) FROM farm_memories WHERE user_id = $1', [session.userId]);
    const totalMemories = parseInt(totalRes.rows[0].count);

    // 4. System prompt with strict rules about grounding
    const systemPrompt = `You are AgriMem AI — a farm memory assistant. Your job is to answer questions about the farmer's own recorded farming experiences.

CRITICAL RULES:
1. ONLY answer based on the farm memories provided below. Do NOT invent history.
2. If the memories contain relevant information, cite it specifically (date, crop, what happened).
3. If NO relevant memory exists, clearly say: "I couldn't find a similar experience in your farm records."
4. Distinguish clearly between information FROM the farmer's records vs general agricultural knowledge.
5. When referencing a memory, mention the date and crop: e.g., "Based on your record from [date]..."
6. Help identify patterns if multiple similar events exist.
7. Be concise and practical.
8. The farmer has ${totalMemories} total farm memories recorded.

FARMER'S RELEVANT FARM MEMORIES:
${memoryContext}

Answer the farmer's question based PRIMARILY on the memories above. If you must supplement with general knowledge, clearly label it as "General farming knowledge:" not from their records.`;

    // 5. Generate AI answer
    const answer = await invokeChat(
      [{ role: 'user', content: question }],
      systemPrompt
    );

    return NextResponse.json({
      answer,
      sourcesCount: relevantMemories.length,
      sources: relevantMemories.map((m) => ({
        id: m.id,
        crop: m.crop,
        category: m.category,
        date: m.date,
        status: m.status,
        ai_summary: m.ai_summary || m.description.substring(0, 100),
      })),
      totalMemories,
    });
  } catch (err: any) {
    console.error('Ask AgriMem error:', err);
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
