import { NextResponse } from 'next/server';
import { query } from '@/lib/db';
import { verifyPassword, createSession } from '@/lib/auth';

export async function POST(request: Request) {
  try {
    const { email, password } = await request.json();

    if (!email || !password) {
      return NextResponse.json({ error: 'Missing email or password' }, { status: 400 });
    }

    try {
      const res = await query('SELECT * FROM users WHERE email = $1', [email]);
      if (res.rows.length === 0) {
        return NextResponse.json({ error: 'Invalid email or password' }, { status: 401 });
      }

      const user = res.rows[0];
      const isValid = await verifyPassword(password, user.password_hash);

      if (!isValid) {
        return NextResponse.json({ error: 'Invalid email or password' }, { status: 401 });
      }

      await createSession({ userId: user.id, email: user.email, name: user.name });

      return NextResponse.json({ success: true, user: { id: user.id, name: user.name, email: user.email } });
    } catch (dbErr: any) {
      return NextResponse.json({
        error: 'CockroachDB connection error. Please make sure CockroachDB is running and schema.sql has been executed.',
        details: dbErr.message
      }, { status: 500 });
    }
  } catch (error: any) {
    return NextResponse.json({ error: error.message || 'Internal server error' }, { status: 500 });
  }
}
