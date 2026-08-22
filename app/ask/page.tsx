'use client';

import { useState, useEffect, useRef, Suspense } from 'react';
import Navbar from '@/components/Navbar';
import Link from 'next/link';
import { useAuth } from '@/components/AuthContext';
import { useSearchParams } from 'next/navigation';
import {
  Send, Sparkles, Loader2, User, BookOpen, Lock, LogIn, Plus,
  ChevronRight, AlertCircle,
} from 'lucide-react';

interface Message {
  role: 'user' | 'assistant';
  content: string;
  sources?: Array<{ id: string; crop: string; date: string; category: string; ai_summary: string }>;
  isLoading?: boolean;
}

const EXAMPLE_QUESTIONS = [
  'Have I experienced this tomato problem before?',
  'What problems have I had with my crops?',
  'What treatments worked before?',
  'What happened the last time I had yellow leaves?',
  'Which actions resulted in improvement?',
  'Show me problems from last month',
  'What is my most common crop issue?',
];

function AskPageContent() {
  const { authenticated, loading: authLoading, openAuthModal, user } = useAuth();
  const searchParams = useSearchParams();
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [totalMemories, setTotalMemories] = useState<number | null>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    if (!authLoading && !authenticated) {
      openAuthModal('Ask AgriMem AI', '/ask');
    }
  }, [authenticated, authLoading]);

  // Pre-fill question from URL
  useEffect(() => {
    const q = searchParams.get('q');
    if (q) {
      setInput(decodeURIComponent(q));
    }
  }, [searchParams]);

  // Load total memory count
  useEffect(() => {
    if (authenticated) {
      fetch('/api/farm-memories')
        .then((r) => r.json())
        .then((d) => { if (d.stats) setTotalMemories(parseInt(d.stats.total)); })
        .catch(() => {});
    }
  }, [authenticated]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  async function sendMessage(question?: string) {
    const q = (question || input).trim();
    if (!q || loading) return;
    setInput('');
    setLoading(true);

    const userMsg: Message = { role: 'user', content: q };
    const loadingMsg: Message = { role: 'assistant', content: '', isLoading: true };
    setMessages((prev) => [...prev, userMsg, loadingMsg]);

    try {
      const res = await fetch('/api/ask-agrimem', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ question: q }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed');

      setMessages((prev) => {
        const updated = [...prev];
        updated[updated.length - 1] = {
          role: 'assistant',
          content: data.answer,
          sources: data.sources || [],
        };
        return updated;
      });
    } catch (err: any) {
      setMessages((prev) => {
        const updated = [...prev];
        updated[updated.length - 1] = {
          role: 'assistant',
          content: `Sorry, I couldn't process that. ${err.message}`,
        };
        return updated;
      });
    } finally {
      setLoading(false);
    }
  }

  function handleKeyDown(e: React.KeyboardEvent) {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      sendMessage();
    }
  }

  if (authLoading) {
    return (
      <div className="min-h-screen flex flex-col bg-background">
        <Navbar />
        <div className="flex-1 flex items-center justify-center">
          <Loader2 className="w-8 h-8 animate-spin text-agri-600" />
        </div>
      </div>
    );
  }

  if (!authenticated) {
    return (
      <div className="min-h-screen flex flex-col bg-background">
        <Navbar />
        <div className="flex-1 flex items-center justify-center p-4">
          <div className="bg-background p-10 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-xl text-center space-y-5 max-w-md w-full">
            <div className="w-16 h-16 bg-agri-100 dark:bg-agri-950 rounded-3xl flex items-center justify-center text-agri-600 mx-auto">
              <Lock className="w-8 h-8" />
            </div>
            <h1 className="text-2xl font-extrabold">Ask AgriMem AI</h1>
            <p className="text-sm text-slate-500">Sign in to ask questions about your farm history.</p>
            <button onClick={() => openAuthModal('Ask AgriMem AI', '/ask')}
              className="w-full py-3.5 rounded-xl bg-agri-600 text-white font-bold flex items-center justify-center gap-2 shadow-lg">
              <LogIn className="w-4 h-4" /> Log In
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col bg-background">
      <Navbar />
      <div className="flex-1 flex flex-col max-w-4xl w-full mx-auto px-4 py-6">

        {/* Header */}
        <div className="flex items-start gap-3 mb-6">
          <div className="bg-agri-600 p-3 rounded-2xl text-white shadow-lg shrink-0">
            <Sparkles className="w-6 h-6" />
          </div>
          <div>
            <h1 className="text-xl font-extrabold tracking-tight">Ask AgriMem AI</h1>
            <p className="text-sm text-slate-500">
              AI answers based on <strong>your</strong> recorded farm history.
              {totalMemories !== null && (
                <span className="text-agri-600 font-semibold ml-1">{totalMemories} memories available.</span>
              )}
            </p>
          </div>
        </div>

        {/* Info banner */}
        <div className="bg-agri-50 dark:bg-agri-950/40 border border-agri-200 dark:border-agri-800 rounded-2xl p-3 mb-6 text-xs text-agri-700 dark:text-agri-300 flex items-start gap-2">
          <Sparkles className="w-3.5 h-3.5 shrink-0 mt-0.5" />
          <span>AgriMem AI searches your farm records first. It will only reference events <strong>you</strong> actually recorded — it will not invent farming history.</span>
        </div>

        {/* Chat area */}
        <div className="flex-1 space-y-5 mb-4 min-h-0">

          {/* Empty state */}
          {messages.length === 0 && (
            <div className="space-y-4">
              <div className="bg-background rounded-2xl border border-slate-200 dark:border-slate-800 p-5 space-y-3">
                <p className="text-sm font-bold">Try asking:</p>
                <div className="flex flex-wrap gap-2">
                  {EXAMPLE_QUESTIONS.map((q) => (
                    <button key={q} onClick={() => sendMessage(q)}
                      className="px-3 py-1.5 rounded-xl bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-xs font-medium text-slate-700 dark:text-slate-300 hover:border-agri-400 hover:text-agri-600 transition text-left">
                      {q}
                    </button>
                  ))}
                </div>
              </div>

              {totalMemories === 0 && (
                <div className="bg-amber-50 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-800 rounded-2xl p-4 flex items-start gap-3">
                  <AlertCircle className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
                  <div className="text-sm">
                    <p className="font-bold text-amber-700 dark:text-amber-300">No farm memories yet</p>
                    <p className="text-amber-600 dark:text-amber-400 text-xs mt-0.5">
                      AgriMem AI can only answer based on your recorded experiences.{' '}
                      <Link href="/memories/add" className="font-bold underline">Add your first memory</Link> to get started.
                    </p>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* Messages */}
          {messages.map((msg, i) => (
            <div key={i} className={`flex items-start gap-3 ${msg.role === 'user' ? 'flex-row-reverse' : ''}`}>
              {/* Avatar */}
              <div className={`w-8 h-8 rounded-xl flex items-center justify-center shrink-0 ${
                msg.role === 'user'
                  ? 'bg-agri-600 text-white'
                  : 'bg-slate-100 dark:bg-slate-800 text-agri-600'
              }`}>
                {msg.role === 'user' ? <User className="w-4 h-4" /> : <Sparkles className="w-4 h-4" />}
              </div>

              <div className="flex-1 min-w-0 space-y-2 max-w-xl">
                {/* Message bubble */}
                <div className={`px-4 py-3 rounded-2xl text-sm leading-relaxed ${
                  msg.role === 'user'
                    ? 'bg-agri-600 text-white rounded-tr-none shadow-md'
                    : 'bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-tl-none shadow-sm'
                }`}>
                  {msg.isLoading ? (
                    <div className="flex items-center gap-2 text-slate-400">
                      <Loader2 className="w-3.5 h-3.5 animate-spin" />
                      Searching your farm records...
                    </div>
                  ) : (
                    <span className="whitespace-pre-wrap">{msg.content}</span>
                  )}
                </div>

                {/* Sources */}
                {msg.sources && msg.sources.length > 0 && (
                  <div className="space-y-1.5">
                    <p className="text-xs text-slate-400 font-medium px-1">Based on your farm records:</p>
                    {msg.sources.map((s) => (
                      <Link key={s.id} href={`/memories/${s.id}`}
                        className="flex items-center justify-between gap-2 px-3 py-2 rounded-xl bg-agri-50 dark:bg-agri-950/40 border border-agri-200 dark:border-agri-800 hover:border-agri-400 transition group">
                        <div className="flex items-center gap-2 min-w-0">
                          <BookOpen className="w-3.5 h-3.5 text-agri-600 shrink-0" />
                          <span className="text-xs font-semibold text-agri-700 dark:text-agri-300 truncate">
                            {s.crop} — {new Date(s.date).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })}
                          </span>
                          <span className="text-xs text-slate-400 truncate hidden sm:block">{s.ai_summary}</span>
                        </div>
                        <ChevronRight className="w-3.5 h-3.5 text-agri-500 shrink-0 group-hover:translate-x-0.5 transition-transform" />
                      </Link>
                    ))}
                  </div>
                )}
              </div>
            </div>
          ))}
          <div ref={messagesEndRef} />
        </div>

        {/* Input */}
        <div className="bg-background rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm p-2">
          <div className="flex gap-2">
            <textarea
              ref={inputRef}
              rows={1}
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={handleKeyDown}
              disabled={loading}
              placeholder="Ask about your farm history... (Enter to send)"
              className="flex-1 px-3 py-2.5 bg-transparent text-sm focus:outline-none resize-none leading-relaxed placeholder-slate-400"
              style={{ minHeight: '42px', maxHeight: '120px' }}
            />
            <div className="flex flex-col gap-1 justify-end">
              <button onClick={() => sendMessage()}
                disabled={loading || !input.trim()}
                className="px-4 py-2.5 rounded-xl bg-agri-600 hover:bg-agri-700 disabled:opacity-40 text-white font-bold transition flex items-center gap-1.5 text-sm shrink-0">
                {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Send className="w-4 h-4" />}
                <span className="hidden sm:inline">Ask</span>
              </button>
            </div>
          </div>
          <div className="flex items-center justify-between px-1 pt-1">
            <p className="text-xs text-slate-400">Answers grounded in your farm records</p>
            <Link href="/memories/add" className="text-xs text-agri-600 font-semibold flex items-center gap-0.5 hover:underline">
              <Plus className="w-3 h-3" /> Add memory
            </Link>
          </div>
        </div>

      </div>
    </div>
  );
}

export default function AskPage() {
  return (
    <Suspense fallback={
      <div className="min-h-screen flex flex-col bg-background">
        <Navbar />
        <div className="flex-1 flex items-center justify-center">
          <Loader2 className="w-8 h-8 animate-spin text-agri-600" />
        </div>
      </div>
    }>
      <AskPageContent />
    </Suspense>
  );
}
