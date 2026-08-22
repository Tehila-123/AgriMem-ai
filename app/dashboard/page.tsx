'use client';

import { useState, useEffect } from 'react';
import Navbar from '@/components/Navbar';
import Link from 'next/link';
import { useAuth } from '@/components/AuthContext';
import {
  Sprout, Plus, Search, AlertCircle, CheckCircle2, Clock,
  ArrowRight, Sparkles, Lock, LogIn, UserPlus, Loader2,
  Layers, BookOpen, TrendingUp, Activity, ChevronRight,
} from 'lucide-react';
import { clsx } from 'clsx';

interface Memory {
  id: string;
  crop: string;
  category: string;
  description: string;
  ai_summary: string;
  date: string;
  status: string;
  tags: string[];
  action_count: number;
  latest_outcome: string | null;
}

interface Stats {
  total: string;
  active: string;
  resolved: string;
  monitoring: string;
}

const STATUS_STYLES: Record<string, string> = {
  active: 'bg-red-50 text-red-700 border-red-200 dark:bg-red-950/40 dark:text-red-300 dark:border-red-800',
  resolved: 'bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-950/40 dark:text-emerald-300 dark:border-emerald-800',
  monitoring: 'bg-amber-50 text-amber-700 border-amber-200 dark:bg-amber-950/40 dark:text-amber-300 dark:border-amber-800',
};

const STATUS_ICON: Record<string, React.ReactNode> = {
  active: <AlertCircle className="w-3 h-3" />,
  resolved: <CheckCircle2 className="w-3 h-3" />,
  monitoring: <Clock className="w-3 h-3" />,
};

const CATEGORY_COLORS: Record<string, string> = {
  'Plant Health': 'bg-green-100 text-green-700 dark:bg-green-950/60 dark:text-green-300',
  'Pest & Disease': 'bg-red-100 text-red-700 dark:bg-red-950/60 dark:text-red-300',
  'Weather': 'bg-blue-100 text-blue-700 dark:bg-blue-950/60 dark:text-blue-300',
  'Soil': 'bg-amber-100 text-amber-700 dark:bg-amber-950/60 dark:text-amber-300',
  'Harvest': 'bg-purple-100 text-purple-700 dark:bg-purple-950/60 dark:text-purple-300',
  'Planting': 'bg-agri-100 text-agri-700 dark:bg-agri-950/60 dark:text-agri-300',
};

export default function DashboardPage() {
  const { authenticated, user, loading: authLoading, openAuthModal } = useAuth();
  const [memories, setMemories] = useState<Memory[]>([]);
  const [stats, setStats] = useState<Stats>({ total: '0', active: '0', resolved: '0', monitoring: '0' });
  const [dataLoading, setDataLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [askLoading, setAskLoading] = useState(false);
  const [askAnswer, setAskAnswer] = useState('');
  const [askSources, setAskSources] = useState<any[]>([]);

  useEffect(() => {
    if (!authLoading && !authenticated) {
      openAuthModal('Dashboard', '/dashboard');
      setDataLoading(false);
      return;
    }
    if (authenticated) loadData();
  }, [authenticated, authLoading]);

  async function loadData() {
    setDataLoading(true);
    try {
      const res = await fetch('/api/farm-memories');
      const data = await res.json();
      if (res.ok) {
        setMemories(data.memories || []);
        setStats(data.stats || { total: '0', active: '0', resolved: '0', monitoring: '0' });
      }
    } catch (err) {
      console.error(err);
    } finally {
      setDataLoading(false);
    }
  }

  async function handleAsk(e: React.FormEvent) {
    e.preventDefault();
    if (!searchQuery.trim() || askLoading) return;
    setAskLoading(true);
    setAskAnswer('');
    setAskSources([]);
    try {
      const res = await fetch('/api/ask-agrimem', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ question: searchQuery }),
      });
      const data = await res.json();
      if (res.ok) {
        setAskAnswer(data.answer);
        setAskSources(data.sources || []);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setAskLoading(false);
    }
  }

  if (authLoading || dataLoading) {
    return (
      <div className="min-h-screen flex flex-col bg-background">
        <Navbar />
        <div className="flex-1 flex items-center justify-center">
          <div className="flex flex-col items-center gap-3">
            <Loader2 className="w-10 h-10 animate-spin text-agri-600" />
            <p className="text-sm text-slate-500 font-medium">Loading your farm dashboard...</p>
          </div>
        </div>
      </div>
    );
  }

  if (!authenticated) {
    return (
      <div className="min-h-screen flex flex-col bg-background">
        <Navbar />
        <main className="flex-1 max-w-4xl mx-auto px-4 py-16 flex items-center justify-center">
          <div className="w-full bg-background p-8 sm:p-12 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-2xl text-center space-y-6">
            <div className="w-16 h-16 bg-agri-100 dark:bg-agri-950/80 rounded-3xl flex items-center justify-center text-agri-600 mx-auto">
              <Lock className="w-8 h-8" />
            </div>
            <div className="space-y-2">
              <h1 className="text-3xl font-extrabold tracking-tight">Your Farm Dashboard</h1>
              <p className="text-slate-500 text-sm max-w-lg mx-auto">Log in to view your farm memories, AI insights, and crop history.</p>
            </div>
            <div className="flex flex-col sm:flex-row justify-center gap-4">
              <button onClick={() => openAuthModal('Dashboard', '/dashboard')}
                className="px-6 py-3.5 rounded-2xl bg-agri-600 hover:bg-agri-700 text-white font-bold shadow-lg transition flex items-center justify-center gap-2 text-sm">
                <LogIn className="w-4 h-4" /> Log In
              </button>
              <button onClick={() => openAuthModal('Dashboard', '/dashboard')}
                className="px-6 py-3.5 rounded-2xl border border-agri-600/30 hover:bg-agri-50 dark:hover:bg-agri-950/40 text-agri-700 dark:text-agri-300 font-bold transition flex items-center justify-center gap-2 text-sm">
                <UserPlus className="w-4 h-4" /> Create Account
              </button>
            </div>
          </div>
        </main>
      </div>
    );
  }

  const recentMemories = memories.slice(0, 5);

  return (
    <div className="min-h-screen flex flex-col bg-background">
      <Navbar />
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">

        {/* ── Welcome Banner ────────────────────────────────────────────── */}
        <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-agri-700 via-agri-600 to-emerald-700 p-8 text-white shadow-2xl">
          <div className="absolute right-0 top-0 translate-x-12 -translate-y-12 w-72 h-72 bg-white/10 rounded-full blur-3xl pointer-events-none" />
          <div className="absolute left-1/2 bottom-0 translate-y-8 w-48 h-48 bg-emerald-400/20 rounded-full blur-2xl pointer-events-none" />
          <div className="relative z-10 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
            <div className="space-y-2">
              <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-white/20 text-white text-xs font-semibold">
                <Sparkles className="w-3.5 h-3.5" /> Welcome back, {user?.name || 'Farmer'}
              </div>
              <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
                Your Farm Memory Dashboard
              </h1>
              <p className="text-agri-100 text-sm max-w-xl">
                {stats.total === '0'
                  ? 'Start capturing your farm experiences — your farm\'s digital memory begins today.'
                  : `You have ${stats.total} farm ${parseInt(stats.total) === 1 ? 'memory' : 'memories'} recorded. Your farm remembers, so you can make better decisions.`}
              </p>
            </div>
            <div className="flex flex-wrap gap-2 shrink-0">
              <Link href="/memories/add"
                className="px-5 py-2.5 rounded-2xl bg-white text-agri-900 font-bold shadow-lg hover:bg-agri-50 transition flex items-center gap-2 text-sm">
                <Plus className="w-4 h-4 text-agri-600" /> Add Memory
              </Link>
              <Link href="/memories"
                className="px-5 py-2.5 rounded-2xl bg-white/20 hover:bg-white/30 text-white font-bold transition flex items-center gap-2 text-sm border border-white/30">
                <BookOpen className="w-4 h-4" /> View All
              </Link>
            </div>
          </div>
        </div>

        {/* ── Stats Grid ────────────────────────────────────────────────── */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {[
            { label: 'Total Memories', value: stats.total, icon: <Layers className="w-5 h-5" />, color: 'text-slate-600', bg: 'bg-slate-100 dark:bg-slate-900' },
            { label: 'Active Problems', value: stats.active, icon: <AlertCircle className="w-5 h-5" />, color: 'text-red-600', bg: 'bg-red-50 dark:bg-red-950/40' },
            { label: 'Resolved', value: stats.resolved, icon: <CheckCircle2 className="w-5 h-5" />, color: 'text-emerald-600', bg: 'bg-emerald-50 dark:bg-emerald-950/40' },
            { label: 'Monitoring', value: stats.monitoring, icon: <Activity className="w-5 h-5" />, color: 'text-amber-600', bg: 'bg-amber-50 dark:bg-amber-950/40' },
          ].map((stat) => (
            <div key={stat.label} className="bg-background p-5 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm">
              <div className="flex items-center justify-between mb-3">
                <p className="text-xs font-semibold text-slate-500 uppercase tracking-wide">{stat.label}</p>
                <div className={clsx('p-2 rounded-xl', stat.bg, stat.color)}>{stat.icon}</div>
              </div>
              <p className={clsx('text-3xl font-extrabold', stat.color)}>{stat.value}</p>
            </div>
          ))}
        </div>

        {/* ── Ask AgriMem AI ────────────────────────────────────────────── */}
        <div className="bg-gradient-to-br from-agri-50 to-emerald-50 dark:from-agri-950/40 dark:to-emerald-950/30 p-6 rounded-3xl border border-agri-200 dark:border-agri-800 shadow-sm">
          <div className="flex items-center gap-3 mb-4">
            <div className="bg-agri-600 p-2.5 rounded-xl text-white shadow-sm">
              <Sparkles className="w-5 h-5" />
            </div>
            <div>
              <h2 className="font-bold text-base">Ask AgriMem About Your Farm</h2>
              <p className="text-xs text-slate-500">AI answers based on YOUR recorded farm history</p>
            </div>
          </div>

          <form onSubmit={handleAsk} className="flex gap-2">
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder='e.g. "Have I had yellow leaves before?" or "What worked for tomatoes?"'
              className="flex-1 px-4 py-3 rounded-xl border border-agri-200 dark:border-agri-700 bg-white dark:bg-slate-900 text-sm focus:ring-2 focus:ring-agri-500 outline-none"
            />
            <button type="submit" disabled={askLoading || !searchQuery.trim()}
              className="px-5 py-3 rounded-xl bg-agri-600 hover:bg-agri-700 disabled:opacity-50 text-white font-bold shadow transition flex items-center gap-2 text-sm shrink-0">
              {askLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Search className="w-4 h-4" />}
              <span className="hidden sm:inline">Ask</span>
            </button>
          </form>

          {/* Quick suggestion chips */}
          {!askAnswer && !askLoading && (
            <div className="mt-3 flex flex-wrap gap-2">
              {[
                'What problems have I had with tomatoes?',
                'What treatments worked before?',
                'Show me my active problems',
              ].map((q) => (
                <button key={q} onClick={() => setSearchQuery(q)}
                  className="px-3 py-1.5 rounded-xl bg-white dark:bg-slate-900 border border-agri-200 dark:border-agri-800 text-xs font-medium text-agri-700 dark:text-agri-300 hover:border-agri-400 transition">
                  {q}
                </button>
              ))}
            </div>
          )}

          {/* AI Answer */}
          {askLoading && (
            <div className="mt-4 p-4 rounded-2xl bg-white dark:bg-slate-900 border border-agri-200 dark:border-agri-800 flex items-center gap-3 text-sm text-slate-500">
              <Loader2 className="w-4 h-4 animate-spin text-agri-600 shrink-0" />
              Searching your farm records...
            </div>
          )}

          {askAnswer && !askLoading && (
            <div className="mt-4 space-y-3">
              <div className="p-4 rounded-2xl bg-white dark:bg-slate-900 border border-agri-200 dark:border-agri-800">
                <div className="flex items-center gap-2 mb-2">
                  <Sparkles className="w-4 h-4 text-agri-600" />
                  <span className="text-xs font-bold text-agri-600 uppercase tracking-wide">AgriMem AI Answer</span>
                </div>
                <p className="text-sm leading-relaxed whitespace-pre-wrap">{askAnswer}</p>
              </div>
              {askSources.length > 0 && (
                <div className="flex flex-wrap gap-2">
                  <span className="text-xs text-slate-500 font-medium self-center">Based on:</span>
                  {askSources.map((s) => (
                    <Link key={s.id} href={`/memories/${s.id}`}
                      className="px-3 py-1.5 rounded-lg bg-agri-100 dark:bg-agri-950/60 text-agri-700 dark:text-agri-300 text-xs font-semibold hover:bg-agri-200 transition">
                      {s.crop} — {new Date(s.date).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })}
                    </Link>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>

        {/* ── Recent Farm Memories ──────────────────────────────────────── */}
        <div>
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-extrabold tracking-tight flex items-center gap-2">
              <TrendingUp className="w-5 h-5 text-agri-600" /> Recent Farm Events
            </h2>
            <Link href="/memories" className="text-sm font-semibold text-agri-600 hover:underline flex items-center gap-1">
              View all <ChevronRight className="w-4 h-4" />
            </Link>
          </div>

          {memories.length === 0 ? (
            <div className="bg-slate-50 dark:bg-slate-950/40 rounded-3xl border-2 border-dashed border-slate-200 dark:border-slate-800 p-12 text-center space-y-4">
              <div className="w-16 h-16 bg-agri-100 dark:bg-agri-950 rounded-3xl flex items-center justify-center text-agri-600 mx-auto">
                <Sprout className="w-8 h-8" />
              </div>
              <div>
                <h3 className="font-bold text-base mb-1">No farm memories yet</h3>
                <p className="text-sm text-slate-500 max-w-sm mx-auto">
                  Start recording your farming experiences. Every problem, action, and outcome becomes searchable memory.
                </p>
              </div>
              <Link href="/memories/add"
                className="inline-flex items-center gap-2 px-6 py-3 rounded-2xl bg-agri-600 text-white font-bold shadow hover:bg-agri-700 transition text-sm">
                <Plus className="w-4 h-4" /> Record Your First Memory
              </Link>
            </div>
          ) : (
            <div className="space-y-3">
              {recentMemories.map((m) => (
                <Link key={m.id} href={`/memories/${m.id}`}
                  className="block bg-background rounded-2xl border border-slate-200 dark:border-slate-800 p-4 hover:border-agri-400 hover:shadow-md transition group">
                  <div className="flex items-start gap-4">
                    <div className="w-10 h-10 rounded-xl bg-agri-100 dark:bg-agri-950 flex items-center justify-center text-agri-600 shrink-0 font-bold text-sm">
                      {m.crop.charAt(0).toUpperCase()}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex flex-wrap items-center gap-2 mb-1">
                        <span className="font-bold text-sm">{m.crop}</span>
                        <span className={clsx('px-2 py-0.5 rounded-full text-xs font-semibold border flex items-center gap-1', STATUS_STYLES[m.status] || STATUS_STYLES.active)}>
                          {STATUS_ICON[m.status]} {m.status}
                        </span>
                        <span className={clsx('px-2 py-0.5 rounded-lg text-xs font-medium', CATEGORY_COLORS[m.category] || 'bg-slate-100 text-slate-600')}>
                          {m.category}
                        </span>
                      </div>
                      <p className="text-sm text-slate-600 dark:text-slate-300 line-clamp-2">
                        {m.ai_summary || m.description}
                      </p>
                      <div className="flex items-center gap-4 mt-2 text-xs text-slate-400">
                        <span>{new Date(m.date).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })}</span>
                        {parseInt(String(m.action_count)) > 0 && (
                          <span className="text-agri-600 font-medium">{m.action_count} action{parseInt(String(m.action_count)) !== 1 ? 's' : ''}</span>
                        )}
                        {m.latest_outcome && (
                          <span className={clsx('font-medium',
                            m.latest_outcome === 'improved' ? 'text-emerald-600' :
                            m.latest_outcome === 'worsened' ? 'text-red-600' : 'text-amber-600'
                          )}>
                            {m.latest_outcome === 'improved' ? '✓ Improved' :
                             m.latest_outcome === 'worsened' ? '↓ Worsened' : '~ No change'}
                          </span>
                        )}
                      </div>
                    </div>
                    <ArrowRight className="w-4 h-4 text-slate-400 group-hover:text-agri-600 shrink-0 self-center transition" />
                  </div>
                </Link>
              ))}

              {memories.length > 5 && (
                <Link href="/memories"
                  className="flex items-center justify-center gap-2 p-3 rounded-2xl border border-dashed border-slate-300 dark:border-slate-700 text-sm font-semibold text-slate-500 hover:border-agri-400 hover:text-agri-600 transition">
                  View all {memories.length} memories <ChevronRight className="w-4 h-4" />
                </Link>
              )}
            </div>
          )}
        </div>

        {/* ── Quick Actions ─────────────────────────────────────────────── */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <Link href="/memories/add"
            className="group bg-background p-6 rounded-2xl border border-slate-200 dark:border-slate-800 hover:border-agri-400 hover:shadow-md transition flex items-center gap-4">
            <div className="bg-agri-100 dark:bg-agri-950 p-3 rounded-xl text-agri-600">
              <Plus className="w-5 h-5" />
            </div>
            <div>
              <p className="font-bold text-sm">Add Memory</p>
              <p className="text-xs text-slate-500">Record a new farm event</p>
            </div>
            <ArrowRight className="w-4 h-4 text-slate-400 group-hover:text-agri-600 ml-auto transition" />
          </Link>

          <Link href="/memories"
            className="group bg-background p-6 rounded-2xl border border-slate-200 dark:border-slate-800 hover:border-agri-400 hover:shadow-md transition flex items-center gap-4">
            <div className="bg-blue-100 dark:bg-blue-950/60 p-3 rounded-xl text-blue-600">
              <BookOpen className="w-5 h-5" />
            </div>
            <div>
              <p className="font-bold text-sm">Memory Timeline</p>
              <p className="text-xs text-slate-500">Browse all farm events</p>
            </div>
            <ArrowRight className="w-4 h-4 text-slate-400 group-hover:text-agri-600 ml-auto transition" />
          </Link>

          <Link href="/ask"
            className="group bg-background p-6 rounded-2xl border border-slate-200 dark:border-slate-800 hover:border-agri-400 hover:shadow-md transition flex items-center gap-4">
            <div className="bg-purple-100 dark:bg-purple-950/60 p-3 rounded-xl text-purple-600">
              <Sparkles className="w-5 h-5" />
            </div>
            <div>
              <p className="font-bold text-sm">Ask AgriMem AI</p>
              <p className="text-xs text-slate-500">Full AI chat interface</p>
            </div>
            <ArrowRight className="w-4 h-4 text-slate-400 group-hover:text-agri-600 ml-auto transition" />
          </Link>
        </div>

      </main>
    </div>
  );
}
