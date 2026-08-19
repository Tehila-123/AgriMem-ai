import { NextResponse } from 'next/server';
import { getSession } from '@/lib/auth';
import { query } from '@/lib/db';
import { buildAgentContext, extractAndStoreMemory } from '@/lib/memory';
import { invokeChat } from '@/lib/bedrock';

export async function GET(request: Request) {
  const session = await getSession();
  if (!session) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  try {
    const { searchParams } = new URL(request.url);
    const conversationId = searchParams.get('conversationId');

    const convRes = await query(
      'SELECT id, title, created_at FROM conversations WHERE user_id = $1 ORDER BY updated_at DESC',
      [session.userId]
    );

    let messages: any[] = [];
    let activeConversationId = conversationId;

    if (!activeConversationId && convRes.rows.length > 0) {
      activeConversationId = convRes.rows[0].id;
    }

    if (activeConversationId) {
      const msgRes = await query(
        'SELECT id, role, content, created_at FROM messages WHERE conversation_id = $1 AND user_id = $2 ORDER BY created_at ASC',
        [activeConversationId, session.userId]
      );
      messages = msgRes.rows;
    }

    return NextResponse.json({ conversations: convRes.rows, activeConversationId, messages });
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
    const { message, conversationId } = await request.json();

    if (!message?.trim()) {
      return NextResponse.json({ error: 'Message content is required' }, { status: 400 });
    }

    let activeConvId = conversationId;

    // Create a new conversation if none exists
    if (!activeConvId) {
      const title = message.length > 40 ? message.substring(0, 40) + '...' : message;
      const newConv = await query(
        'INSERT INTO conversations (user_id, title) VALUES ($1, $2) RETURNING id',
        [session.userId, title]
      );
      activeConvId = newConv.rows[0].id;
    }

    // 1. Save user message
    await query(
      'INSERT INTO messages (conversation_id, user_id, role, content) VALUES ($1, $2, $3, $4)',
      [activeConvId, session.userId, 'user', message]
    );

    // 2. Extract and store relevant facts as long-term memory
    await extractAndStoreMemory(session.userId, message);

    // 3. Build agent context (farmer profile + semantically retrieved memories)
    const agentContext = await buildAgentContext(session.userId, message);

    // 4. Fetch recent conversation history (excluding the message we just inserted)
    const historyRes = await query(
      'SELECT role, content FROM messages WHERE conversation_id = $1 ORDER BY created_at DESC LIMIT 11',
      [activeConvId]
    );
    // Reverse to chronological order, then drop the last item (the user msg we just inserted)
    const recentHistory = historyRes.rows.reverse().slice(0, -1);

    // 5. Build system prompt — instructs the AI how to behave
    const systemPrompt = `You are AgriMem AI — a knowledgeable, friendly agricultural assistant with persistent memory powered by CockroachDB and Amazon Bedrock.

RULES:
- Answer every question directly and accurately, no matter what it is.
- For general questions (greetings, math, definitions, coding, etc.) answer normally and helpfully.
- For farm-related questions, use the farmer's profile and retrieved memories below to personalise your answer.
- Only reference past memories when they actually appear in the context below — never invent history.
- Be concise. Use bullet points or numbered lists when listing steps or options.
- Never prefix your response with "AgriMem AI:" — just reply naturally.

=== FARMER CONTEXT ===
${agentContext}`;

    // 6. Build the messages array for the AI (structured history + current message)
    const chatMessages: Array<{ role: 'user' | 'assistant'; content: string }> = [
      ...recentHistory
        .filter((h: any) => h.role === 'user' || h.role === 'assistant')
        .map((h: any) => ({ role: h.role as 'user' | 'assistant', content: h.content })),
      { role: 'user', content: message },
    ];

    // 7. Call AI (tries Bedrock → Groq → Gemini in order)
    const aiResponseText = await invokeChat(chatMessages, systemPrompt);

    // 8. Save AI response
    await query(
      'INSERT INTO messages (conversation_id, user_id, role, content) VALUES ($1, $2, $3, $4)',
      [activeConvId, session.userId, 'assistant', aiResponseText]
    );

    await query(
      'UPDATE conversations SET updated_at = clock_timestamp() WHERE id = $1',
      [activeConvId]
    );

    return NextResponse.json({
      success: true,
      conversationId: activeConvId,
      response: aiResponseText,
    });
  } catch (error: any) {
    console.error('Chat API error:', error);
    return NextResponse.json({ error: error.message || 'Internal server error' }, { status: 500 });
  }
}
