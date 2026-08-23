import {
  BedrockRuntimeClient,
  InvokeModelCommand,
} from '@aws-sdk/client-bedrock-runtime';

export type ChatMessage = { role: 'user' | 'assistant'; content: string };

const REGION = process.env.AWS_REGION || 'us-east-1';

// ─── Credential helpers ───────────────────────────────────────────────────────

function hasBedrockCredentials(): boolean {
  const key = process.env.AWS_ACCESS_KEY_ID ?? '';
  return key.length > 0 && key !== 'your_aws_access_key';
}

function hasGroqKey(): boolean {
  const key = process.env.GROQ_API_KEY ?? '';
  return key.length > 0 && key !== 'your_groq_api_key';
}

function hasGeminiKey(): boolean {
  const key = process.env.GEMINI_API_KEY ?? '';
  return key.length > 0 && key !== 'your_gemini_api_key';
}

// ─── Provider implementations ─────────────────────────────────────────────────

function getBedrockClient() {
  return new BedrockRuntimeClient({
    region: REGION,
    credentials: {
      accessKeyId: process.env.AWS_ACCESS_KEY_ID ?? '',
      secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY ?? '',
      sessionToken: process.env.AWS_SESSION_TOKEN,
    },
  });
}

async function invokeViaAWSBedrock(messages: ChatMessage[], systemPrompt: string): Promise<string> {
  const client = getBedrockClient();
  const modelId = process.env.BEDROCK_MODEL_ID ?? 'anthropic.claude-3-haiku-20240307-v1:0';

  const payload = {
    anthropic_version: 'bedrock-2023-05-31',
    max_tokens: 1500,
    system: systemPrompt,
    messages,
  };

  const command = new InvokeModelCommand({
    modelId,
    contentType: 'application/json',
    accept: 'application/json',
    body: JSON.stringify(payload),
  });

  const response = await client.send(command);
  const decoder = new TextDecoder();
  const result = JSON.parse(decoder.decode(response.body));
  return result.content?.[0]?.text ?? '';
}

/**
 * Groq — free tier, Llama 3.3 70B Versatile.
 * Get a free key at https://console.groq.com (no credit card required).
 */
async function invokeViaGroq(messages: ChatMessage[], systemPrompt: string): Promise<string> {
  // If a specific model is pinned via env var, use only that
  const pinnedModel = (process.env.GROQ_MODEL ?? '').trim();

  // Otherwise try models in preference order — different Groq accounts have different access
  const modelsToTry = pinnedModel
    ? [pinnedModel]
    : [
        'qwen/qwen3.6-27b',
        'openai/gpt-oss-120b',
        'openai/gpt-oss-20b',
        'groq/compound',
        'groq/compound-mini',
        'allam-2-7b',
      ];

  for (const model of modelsToTry) {
    const response = await fetch('https://api.groq.com/openai/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${process.env.GROQ_API_KEY}`,
      },
      body: JSON.stringify({
        model,
        messages: [
          { role: 'system', content: systemPrompt },
          ...messages,
        ],
        max_tokens: 300,
        temperature: 0.3,
      }),
    });

    if (response.status === 404 || response.status === 400) {
      // Model not available on this account — try next
      continue;
    }

    if (response.status === 413) {
      // Request too large — trim history and retry with just the last message
      const trimmedMessages = messages.slice(-2); // keep only the last exchange
      const retryResponse = await fetch('https://api.groq.com/openai/v1/chat/completions', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${process.env.GROQ_API_KEY}`,
        },
        body: JSON.stringify({
          model,
          messages: [
            { role: 'system', content: systemPrompt.slice(0, 1000) }, // truncate system prompt too
            ...trimmedMessages,
          ],
          max_tokens: 300,
          temperature: 0.3,
        }),
      });
      if (retryResponse.ok) {
        const retryData = await retryResponse.json();
        const text = retryData.choices?.[0]?.message?.content ?? '';
        if (text.trim()) return text;
      }
      continue;
    }

    if (!response.ok) {
      const err = await response.text();
      throw new Error(`Groq API error ${response.status}: ${err}`);
    }

    const data = await response.json();
    const text = data.choices?.[0]?.message?.content ?? '';
    if (text.trim()) return text;
  }

  throw new Error('No Groq model available for this API key.');
}

/**
 * Google Gemini — free tier, gemini-2.0-flash.
 * Get a free key at https://aistudio.google.com/apikey (no credit card required).
 */
async function invokeViaGemini(messages: ChatMessage[], systemPrompt: string): Promise<string> {
  const apiKey = process.env.GEMINI_API_KEY;

  // Try models in preference order — different accounts have different access
  const pinnedModel = (process.env.GEMINI_MODEL ?? '').trim();
  const modelsToTry = pinnedModel
    ? [pinnedModel]
    : [
        'gemini-3.6-flash',
        'gemini-2.5-flash',
        'gemini-2.0-flash',
        'gemini-flash-latest',
      ];

  // Convert to Gemini's content format (no 'system' role — use system_instruction instead)
  const contents = messages.map((m) => ({
    role: m.role === 'assistant' ? 'model' : 'user',
    parts: [{ text: m.content }],
  }));

  let lastError: Error | null = null;

  for (const model of modelsToTry) {
    // AQ. keys (new Auth key format) require x-goog-api-key header.
    // AIza keys (legacy) work with ?key= query param too, but header works for both.
    const response = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`,
      {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-goog-api-key': apiKey!,
        },
        body: JSON.stringify({
          system_instruction: { parts: [{ text: systemPrompt }] },
          contents,
          generationConfig: { maxOutputTokens: 1500, temperature: 0.7 },
        }),
      }
    );

    // Log and skip on client errors so we can see what's actually failing
    if (!response.ok) {
      const err = await response.text();
      console.error(`Gemini model ${model} error ${response.status}:`, err);
      // 401/403 = bad key — no point trying other models
      if (response.status === 401 || response.status === 403) {
        throw new Error(`Gemini API key rejected (${response.status}): ${err}`);
      }
      // 404/400 = model not available — try next
      continue;
    }

    const data = await response.json();
    const text = data.candidates?.[0]?.content?.parts?.[0]?.text ?? '';
    if (text.trim()) return text;
  }

  throw lastError ?? new Error('No Gemini model available for this API key.');
}

// ─── Main exported function ────────────────────────────────────────────────────

/**
 * invokeChat — tries AI providers in priority order:
 *  1. AWS Bedrock (if AWS_ACCESS_KEY_ID is set and not a placeholder)
 *  2. Google Gemini Flash (if GEMINI_API_KEY is set — free at aistudio.google.com)
 *  3. Groq / Llama 3.3 70B (if GROQ_API_KEY is set — free at console.groq.com)
 *  4. Returns a clear setup message so the user knows what to do
 */
export async function invokeChat(messages: ChatMessage[], systemPrompt: string): Promise<string> {
  // 1. AWS Bedrock
  if (hasBedrockCredentials()) {
    try {
      const result = await invokeViaAWSBedrock(messages, systemPrompt);
      if (result.trim()) return result;
    } catch (err) {
      console.error('Bedrock failed, falling back:', err);
    }
  }

  // 2. Google Gemini (free — primary provider where Groq is geo-blocked)
  if (hasGeminiKey()) {
    try {
      const result = await invokeViaGemini(messages, systemPrompt);
      if (result.trim()) return result;
    } catch (err) {
      console.error('Gemini failed, falling back:', err);
    }
  }

  // 3. Groq (free — Llama 3.3 70B)
  if (hasGroqKey()) {
    try {
      const result = await invokeViaGroq(messages, systemPrompt);
      if (result.trim()) return result;
    } catch (err) {
      console.error('Groq failed:', err);
    }
  }

  // 4. No provider configured
  const lastUserMessage = [...messages].reverse().find((m) => m.role === 'user')?.content ?? '';
  return buildNoProviderMessage(lastUserMessage);
}

/**
 * Legacy export kept for any code that still calls invokeBedrockClaude.
 * Converts the old flat-prompt call into the new structured format.
 */
export async function invokeBedrockClaude(prompt: string, systemPrompt?: string): Promise<string> {
  const sys = systemPrompt ?? DEFAULT_SYSTEM_PROMPT;
  // Extract the last user message from the flat prompt string
  const parts = prompt.split('Farmer:');
  const lastPart = parts[parts.length - 1]?.split('AgriMem AI:')[0]?.trim() ?? prompt.trim();
  return invokeChat([{ role: 'user', content: lastPart }], sys);
}

const DEFAULT_SYSTEM_PROMPT =
  'You are AgriMem AI, an expert agricultural assistant. Answer the user\'s questions helpfully and accurately.';

function buildNoProviderMessage(userQuestion: string): string {
  const q = userQuestion.toLowerCase().trim();

  // Handle the most basic inputs so the app feels minimally usable
  if (/^(hi|hello|hey)\b/.test(q)) {
    return "Hello! I'm AgriMem AI. To get full AI responses, add a free **GROQ_API_KEY** to your `.env.local` file — get one at https://console.groq.com. It takes about 2 minutes.";
  }
  if (/how are you/.test(q)) {
    return "I'm running in limited mode right now. Add a free **GROQ_API_KEY** to your `.env.local` file to unlock full AI capabilities (https://console.groq.com).";
  }
  if (/what is your name|who are you/.test(q)) {
    return "I'm AgriMem AI — an agricultural assistant with persistent memory. I need an AI provider key to answer questions fully. Add **GROQ_API_KEY** to `.env.local` (free at https://console.groq.com).";
  }

  return `⚠️ **No AI provider configured yet.**

To make AgriMem AI fully functional, add one of these to your **.env.local** file and restart the server:

**Option 1 — Groq (recommended, free, very fast):**
\`GROQ_API_KEY=gsk_...\`
→ Get a free key at: https://console.groq.com

**Option 2 — Google Gemini (free):**
\`GEMINI_API_KEY=AI...\`
→ Get a free key at: https://aistudio.google.com/apikey

**Option 3 — AWS Bedrock:**
\`AWS_ACCESS_KEY_ID=...\`
\`AWS_SECRET_ACCESS_KEY=...\`

Your question was: *"${userQuestion}"*
Once you add a key and restart the dev server (\`npm run dev\`), I will answer this properly.`;
}

// ─── Embeddings ───────────────────────────────────────────────────────────────

/**
 * generateEmbedding — returns a 1536-dim vector for semantic memory search.
 * Provider priority: AWS Bedrock Titan v2 → Google Gemini text-embedding-004 → random fallback.
 *
 * NOTE: The random fallback means memory retrieval won't be semantically accurate.
 * Add real credentials for meaningful vector search.
 */
export async function generateEmbedding(text: string): Promise<number[]> {
  // 1. AWS Bedrock Titan Embed v2
  if (hasBedrockCredentials()) {
    try {
      const client = getBedrockClient();
      const command = new InvokeModelCommand({
        modelId: 'amazon.titan-embed-text-v2:0',
        contentType: 'application/json',
        accept: 'application/json',
        body: JSON.stringify({ inputText: text, dimensions: 1536, normalize: true }),
      });
      const response = await client.send(command);
      const decoder = new TextDecoder();
      const result = JSON.parse(decoder.decode(response.body));
      if (result.embedding?.length) return result.embedding as number[];
    } catch (err) {
      console.error('Bedrock embedding error:', err);
    }
  }

  // 2. Google Gemini text-embedding-004 (free, 768 dims — padded to 1536)
  if (hasGeminiKey()) {
    try {
  const response = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/text-embedding-004:embedContent`,
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'x-goog-api-key': process.env.GEMINI_API_KEY!,
          },
          body: JSON.stringify({
            model: 'models/text-embedding-004',
            content: { parts: [{ text }] },
            taskType: 'SEMANTIC_SIMILARITY',
          }),
        }
      );

      if (!response.ok) {
        const errText = await response.text();
        console.error(`Gemini embedding error ${response.status}:`, errText);
      } else {
        const data = await response.json();
        const embedding: number[] = data.embedding?.values ?? [];
        if (embedding.length > 0) {
          // Pad 768 → 1536 or truncate if larger
          if (embedding.length === 1536) return embedding;
          if (embedding.length < 1536) {
            return [...embedding, ...new Array(1536 - embedding.length).fill(0)];
          }
          return embedding.slice(0, 1536);
        }
      }
    } catch (err) {
      console.error('Gemini embedding error:', err);
    }
  }

  // 3. Random fallback — memory search runs but results won't be meaningful
  console.warn('No embedding provider configured — using random vector. Semantic search will not be accurate.');
  return Array.from({ length: 1536 }, () => (Math.random() - 0.5) * 0.02);
}
