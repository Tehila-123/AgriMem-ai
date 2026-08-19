import { NextResponse } from 'next/server';
import { getSession } from '@/lib/auth';
import { query } from '@/lib/db';

export async function GET() {
  const session = await getSession();
  if (!session) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  try {
    const res = await query('SELECT * FROM farmer_profiles WHERE user_id = $1', [session.userId]);
    return NextResponse.json({ profile: res.rows[0] || null });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

export async function POST(request: Request) {
  const session = await getSession();
  if (!session) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  try {
    const { full_name, country, region, farm_size, main_crops, farming_experience, farming_goals } = await request.json();

    const cropsArray = Array.isArray(main_crops) ? main_crops : (main_crops ? main_crops.split(',').map((c: string) => c.trim()) : []);

    const res = await query(
      `INSERT INTO farmer_profiles (user_id, full_name, country, region, farm_size, main_crops, farming_experience, farming_goals, updated_at)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, clock_timestamp())
       ON CONFLICT (user_id)
       DO UPDATE SET full_name = $2, country = $3, region = $4, farm_size = $5, main_crops = $6, farming_experience = $7, farming_goals = $8, updated_at = clock_timestamp()
       RETURNING *`,
      [session.userId, full_name, country, region, farm_size, cropsArray, farming_experience, farming_goals]
    );

    return NextResponse.json({ success: true, profile: res.rows[0] });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
