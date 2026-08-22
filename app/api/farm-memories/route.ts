import { NextResponse } from 'next/server';
import { getSession } from '@/lib/auth';
import { query } from '@/lib/db';
import { invokeChat } from '@/lib/bedrock';
import { generateEmbedding } from '@/lib/bedrock';

// ─── GET: fetch all farm memories with actions & outcomes ─────────────────────
export async function GET(request: Request) {
  const session = await getSession();
  if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  try {
    const { searchParams } = new URL(request.url);
    const crop = searchParams.get('crop');
    const status = searchParams.get('status');
    const category = searchParams.get('category');
    const id = searchParams.get('id');

    // Single memory detail
    if (id) {
      const memRes = await query(
        `SELECT * FROM farm_memories WHERE id = $1 AND user_id = $2`,
        [id, session.userId]
      );
      if (!memRes.rows[0]) return NextResponse.json({ error: 'Not found' }, { status: 404 });

      const actionsRes = await query(
        `SELECT * FROM memory_actions WHERE memory_id = $1 ORDER BY action_date ASC`,
        [id]
      );
      const outcomesRes = await query(
        `SELECT * FROM memory_outcomes WHERE memory_id = $1 ORDER BY outcome_date ASC`,
        [id]
      );

      return NextResponse.json({
        memory: memRes.rows[0],
        actions: actionsRes.rows,
        outcomes: outcomesRes.rows,
      });
    }

    // Build dynamic query
    let sql = `SELECT fm.*,
      (SELECT COUNT(*) FROM memory_actions ma WHERE ma.memory_id = fm.id) AS action_count,
      (SELECT mo.outcome FROM memory_outcomes mo WHERE mo.memory_id = fm.id ORDER BY mo.outcome_date DESC LIMIT 1) AS latest_outcome
      FROM farm_memories fm
      WHERE fm.user_id = $1`;
    const params: any[] = [session.userId];
    let paramIdx = 2;

    if (crop) { sql += ` AND LOWER(fm.crop) = LOWER($${paramIdx})`; params.push(crop); paramIdx++; }
    if (status) { sql += ` AND fm.status = $${paramIdx}`; params.push(status); paramIdx++; }
    if (category) { sql += ` AND fm.category = $${paramIdx}`; params.push(category); paramIdx++; }

    sql += ` ORDER BY fm.date DESC, fm.created_at DESC`;

    const res = await query(sql, params);

    // Stats
    const statsRes = await query(
      `SELECT
        COUNT(*) FILTER (WHERE status = 'active') AS active,
        COUNT(*) FILTER (WHERE status = 'resolved') AS resolved,
        COUNT(*) FILTER (WHERE status = 'monitoring') AS monitoring,
        COUNT(*) AS total
       FROM farm_memories WHERE user_id = $1`,
      [session.userId]
    );

    return NextResponse.json({ memories: res.rows, stats: statsRes.rows[0] });
  } catch (err: any) {
    console.error('GET farm-memories error:', err);
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}

// ─── POST: create a new farm memory (with AI organization) ────────────────────
export async function POST(request: Request) {
  const session = await getSession();
  if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  try {
    const body = await request.json();
    const { crop, description, date, location, photo_url, preview } = body;

    if (!crop?.trim() || !description?.trim()) {
      return NextResponse.json({ error: 'Crop and description are required' }, { status: 400 });
    }

    // ── AI organization ──────────────────────────────────────────────────────
    const systemPrompt = `You are AgriMem AI, an agricultural expert. Analyze the farmer's description and return ONLY valid JSON (no markdown, no explanation) with this exact structure:
{
  "category": "one of: Plant Health, Pest & Disease, Weather, Soil, Harvest, Planting, Equipment, Other",
  "ai_summary": "A concise 1-2 sentence summary of the farming event",
  "tags": ["tag1", "tag2", "tag3"],
  "status": "active"
}`;

    let aiResult = { category: 'General', ai_summary: '', tags: [] as string[], status: 'active' };

    try {
      const aiRaw = await invokeChat(
        [{ role: 'user', content: `Crop: ${crop}\nDescription: ${description}` }],
        systemPrompt
      );
      // Extract JSON from response (handle potential markdown wrapping)
      const jsonMatch = aiRaw.match(/\{[\s\S]*\}/);
      if (jsonMatch) {
        const parsed = JSON.parse(jsonMatch[0]);
        aiResult = {
          category: parsed.category || 'General',
          ai_summary: parsed.ai_summary || '',
          tags: Array.isArray(parsed.tags) ? parsed.tags : [],
          status: parsed.status || 'active',
        };
      }
    } catch (aiErr) {
      console.error('AI organization failed:', aiErr);
      // Fallback: basic categorization
      const lower = description.toLowerCase();
      if (lower.includes('yellow') || lower.includes('wilt') || lower.includes('spot') || lower.includes('rot')) {
        aiResult.category = 'Plant Health';
      } else if (lower.includes('pest') || lower.includes('insect') || lower.includes('bug') || lower.includes('disease') || lower.includes('fungus')) {
        aiResult.category = 'Pest & Disease';
      } else if (lower.includes('harvest') || lower.includes('yield')) {
        aiResult.category = 'Harvest';
      } else if (lower.includes('rain') || lower.includes('drought') || lower.includes('flood') || lower.includes('weather')) {
        aiResult.category = 'Weather';
      }
      aiResult.ai_summary = description.substring(0, 120);
      aiResult.tags = [crop.toLowerCase()];
    }

    // If just a preview (AI preview before saving), return without DB write
    if (preview) {
      return NextResponse.json({ preview: { ...aiResult, crop, description, date, location } });
    }

    // ── Insert into DB ────────────────────────────────────────────────────────
    const res = await query(
      `INSERT INTO farm_memories (user_id, crop, category, description, ai_summary, date, location, status, tags, photo_url)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10)
       RETURNING *`,
      [
        session.userId,
        crop.trim(),
        aiResult.category,
        description.trim(),
        aiResult.ai_summary,
        date || new Date().toISOString().split('T')[0],
        location?.trim() || null,
        aiResult.status,
        aiResult.tags,
        photo_url || null,
      ]
    );

    const newMemory = res.rows[0];

    // ── Store embedding for semantic search ───────────────────────────────────
    try {
      const embeddingText = `${crop} ${aiResult.category} ${description} ${aiResult.tags.join(' ')}`;
      const embedding = await generateEmbedding(embeddingText);
      const vectorString = `[${embedding.join(',')}]`;
      await query(
        `INSERT INTO farm_memory_embeddings (memory_id, user_id, content, embedding)
         VALUES ($1, $2, $3, $4::vector)`,
        [newMemory.id, session.userId, embeddingText, vectorString]
      );
    } catch (embErr) {
      console.error('Embedding storage failed (non-fatal):', embErr);
    }

    return NextResponse.json({ success: true, memory: newMemory }, { status: 201 });
  } catch (err: any) {
    console.error('POST farm-memories error:', err);
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}

// ─── PATCH: update memory status, or add action/outcome ──────────────────────
export async function PATCH(request: Request) {
  const session = await getSession();
  if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  try {
    const body = await request.json();
    const { id, type, status, action_description, action_date, outcome, notes, outcome_date } = body;

    if (!id) return NextResponse.json({ error: 'Memory ID required' }, { status: 400 });

    // Verify ownership
    const ownerCheck = await query(
      'SELECT id FROM farm_memories WHERE id = $1 AND user_id = $2',
      [id, session.userId]
    );
    if (!ownerCheck.rows[0]) return NextResponse.json({ error: 'Not found' }, { status: 404 });

    if (type === 'status_update') {
      await query(
        `UPDATE farm_memories SET status = $1, updated_at = clock_timestamp() WHERE id = $2 AND user_id = $3`,
        [status, id, session.userId]
      );
      return NextResponse.json({ success: true });
    }

    if (type === 'add_action') {
      if (!action_description?.trim()) {
        return NextResponse.json({ error: 'Action description required' }, { status: 400 });
      }
      const res = await query(
        `INSERT INTO memory_actions (memory_id, user_id, action_description, action_date)
         VALUES ($1, $2, $3, $4) RETURNING *`,
        [id, session.userId, action_description.trim(), action_date || new Date().toISOString().split('T')[0]]
      );
      await query(`UPDATE farm_memories SET updated_at = clock_timestamp() WHERE id = $1`, [id]);
      return NextResponse.json({ success: true, action: res.rows[0] });
    }

    if (type === 'add_outcome') {
      if (!outcome) return NextResponse.json({ error: 'Outcome required' }, { status: 400 });
      const res = await query(
        `INSERT INTO memory_outcomes (memory_id, user_id, outcome, notes, outcome_date)
         VALUES ($1, $2, $3, $4, $5) RETURNING *`,
        [id, session.userId, outcome, notes?.trim() || null, outcome_date || new Date().toISOString().split('T')[0]]
      );
      // Auto-update memory status based on outcome
      const newStatus = outcome === 'improved' ? 'resolved' : outcome === 'worsened' ? 'active' : 'monitoring';
      await query(
        `UPDATE farm_memories SET status = $1, updated_at = clock_timestamp() WHERE id = $2`,
        [newStatus, id]
      );
      return NextResponse.json({ success: true, outcome: res.rows[0] });
    }

    return NextResponse.json({ error: 'Invalid type' }, { status: 400 });
  } catch (err: any) {
    console.error('PATCH farm-memories error:', err);
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}

// ─── DELETE: remove a farm memory ────────────────────────────────────────────
export async function DELETE(request: Request) {
  const session = await getSession();
  if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  try {
    const { searchParams } = new URL(request.url);
    const id = searchParams.get('id');
    if (!id) return NextResponse.json({ error: 'ID required' }, { status: 400 });

    await query('DELETE FROM farm_memories WHERE id = $1 AND user_id = $2', [id, session.userId]);
    return NextResponse.json({ success: true });
  } catch (err: any) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
