import { NextResponse } from 'next/server';
import { getSession } from '@/lib/auth';
import { query } from '@/lib/db';

export async function GET() {
  const session = await getSession();
  if (!session) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  try {
    const memoriesRes = await query(
      'SELECT id, memory_type, content, importance, created_at FROM memories WHERE user_id = $1 ORDER BY created_at DESC',
      [session.userId]
    );
    const profileRes = await query('SELECT * FROM farmer_profiles WHERE user_id = $1', [session.userId]);

    return NextResponse.json({
      memories: memoriesRes.rows,
      profile: profileRes.rows[0] || null,
    });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

export async function DELETE(request: Request) {
  const session = await getSession();
  if (!session) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  try {
    const { searchParams } = new URL(request.url);
    const id = searchParams.get('id');

    if (!id) {
      return NextResponse.json({ error: 'Memory ID required' }, { status: 400 });
    }

    await query('DELETE FROM memories WHERE id = $1 AND user_id = $2', [id, session.userId]);
    await query('DELETE FROM memory_embeddings WHERE memory_id = $1 AND user_id = $2', [id, session.userId]);

    return NextResponse.json({ success: true });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
