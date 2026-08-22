import { NextResponse } from 'next/server';
import { query } from '@/lib/db';
import { hashPassword, createSession } from '@/lib/auth';

export async function POST(request: Request) {
  try {
    const { name, email, password } = await request.json();

    if (!name || !email || !password) {
      return NextResponse.json({ error: 'Missing required fields' }, { status: 400 });
    }

    if (password.length < 6) {
      return NextResponse.json({ error: 'Password must be at least 6 characters' }, { status: 400 });
    }

    try {
      // Check if user already exists
      const existing = await query('SELECT id FROM users WHERE email = $1', [email]);
      if (existing.rows.length > 0) {
        return NextResponse.json({ error: 'User with this email already exists' }, { status: 409 });
      }

      const passwordHash = await hashPassword(password);

      const res = await query(
        'INSERT INTO users (name, email, password_hash) VALUES ($1, $2, $3) RETURNING id, name, email',
        [name, email, passwordHash]
      );

      const user = res.rows[0];

      // Create a minimal blank profile — user fills it in on the Profile page
      await query(
        `INSERT INTO farmer_profiles
           (user_id, full_name, country, region, farm_size, main_crops, farming_experience, farming_goals)
         VALUES ($1, $2, '', '', '', '{}', '', '')
         ON CONFLICT (user_id) DO NOTHING`,
        [user.id, name]
      );

      await createSession({ userId: user.id, email: user.email, name: user.name });

      return NextResponse.json({ success: true, user: { id: user.id, name: user.name, email: user.email } });
    } catch (dbErr: any) {
      console.error('Database error during signup:', dbErr.message, dbErr.code);
      // Return the real error so it can be debugged; mask connection string details
      const msg = dbErr.message?.includes('ECONNREFUSED') || dbErr.message?.includes('ETIMEDOUT')
        ? 'Cannot reach the database. Check your DATABASE_URL and network connection.'
        : dbErr.message || 'Database error during signup';
      return NextResponse.json({ error: msg }, { status: 500 });
    }
  } catch (error: any) {
    return NextResponse.json({ error: error.message || 'Internal server error' }, { status: 500 });
  }
}
