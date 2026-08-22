'use client';

import { useState, useEffect } from 'react';
import Navbar from '@/components/Navbar';
import Link from 'next/link';
import { useParams, useRouter } from 'next/navigation';
import { useAuth } from '@/components/AuthContext';
import {
  ArrowLeft, AlertCircle, CheckCircle2, Clock, Plus, Trash2,
  Loader2, Sparkles, MapPin, CalendarDays, Tag, Wrench,
  TrendingUp, TrendingDown, Minus, ThumbsUp, ThumbsDown,
  Activity, Lock, LogIn,
} from 'lucide-react';
import { clsx } from 'clsx';

interface Memory {
  id: string;
  crop: string;
  category: string;
  description: string;
  ai_summary: string;
  date: string;
  location: string;
  status: string;
  tags: string[];
  photo_url: string | null;
  created_at: string;
}

interface Action {
  id: string;
  action_description: string;
  action_date: string;
  created_at: string;
}

interface Outcome {
  id: string;
  outcome: string;
  notes: string;
  outcome_date: string;
}

const STATUS_STYLES: Record<string, string> = {
  active: 'bg-red-50 text-red-700 border-red-200 dark:bg-red-950/40 dark:text-red-300 dark:border-red-800',
  resolved: 'bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-950/40 dark:text-emerald-300 dark:border-emerald-800',
  monitoring: 'bg-amber-50 text-amber-700 border-amber-200 dark:bg-amber-950/40 dark:text-amber-300 dark:border-amber-800',
};

const OUTCOME_STYLES: Record<string, string> = {
  improved: 'bg-emerald-50 border-emerald-200 text-emerald-700 dark:bg-emerald-950/40 dark:border-emerald-800 dark:text-emerald-300',
  no_change: 'bg-amber-50 border-amber-200 text-amber-700 dark:bg-amber-950/40 dark:border-amber-800 dark:text-amber-300',
  worsened: 'bg-red-50 border-red-200 text-red-700 dark:bg-red-950/40 dark:border-red-800 dark:text-red-300',
};

const CATEGORY_COLORS: Record<string, string> = {
  'Plant Health': 'bg-green-100 text-green-700 dark:bg-green-950/60 dark:text-green-300',
  'Pest & Disease': 'bg-red-100 text-red-700 dark:bg-red-950/60 dark:text-red-300',
  'Weather': 'bg-blue-100 text-blue-700 dark:bg-blue-950/60 dark:text-blue-300',
  'Soil': 'bg-amber-100 text-amber-700 dark:bg-amber-950/60 dark:text-amber-300',
  'Harvest': 'bg-purple-100 text-purple-700 dark:bg-purple-950/60 dark:text-purple-300',
  'Planting': 'bg-agri-100 text-agri-700 dark:bg-agri-950/60 dark:text-agri-300',
};

export default function MemoryDetailPage() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const { authenticated, loading: authLoading, openAuthModal } = useAuth();

  const [memory, setMemory] = useState<Memory | null>(null);
  const [actions, setActions] = useState<Action[]>([]);
  const [outcomes, setOutcomes] = useState<Outcome[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // Add Action form
  const [showAddAction, setShowAddAction] = useState(false);
  const [actionDesc, setActionDesc] = useState('');
  const [actionDate, setActionDate] = useState(new Date().toISOString().split('T')[0]);
  const [addingAction, setAddingAction] = useState(false);

  // Add Outcome form
  const [showAddOutcome, setShowAddOutcome] = useState(false);
  const [outcomeType, setOutcomeType] = useState<'improved' | 'no_change' | 'worsened'>('improved');
  const [outcomeNotes, setOutcomeNotes] = useState('');
  const [outcomeDate, setOutcomeDate] = useState(new Date().toISOString().split('T')[0]);
  const [addingOutcome, setAddingOutcome] = useState(false);

  // Delete
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    if (!authLoading && !authenticated) {
      openAuthModal('Memory Detail', `/memories/${id}`);
      setLoading(false);
      return;
    }
    if (authenticated && id) loadData();
  }, [authenticated, authLoading, id]);

  async function loadData() {
    setLoading(true);
    try {
      const res = await fetch(`/api/farm-memories?id=${id}`);
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Not found');
      setMemory(data.memory);
      setActions(data.actions || []);
      setOutcomes(data.outcomes || []);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  async function addAction() {
    if (!actionDesc.trim()) return;
    setAddingAction(true);
    try {
      const res = await fetch('/api/farm-memories', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id, type: 'add_action', action_description: actionDesc, action_date: actionDate }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);
      setActions((prev) => [...prev, data.action]);
      setActionDesc('');
      setShowAddAction(false);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setAddingAction(false);
    }
  }

  async function addOutcome() {
    setAddingOutcome(true);
    try {
      const res = await fetch('/api/farm-memories', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id, type: 'add_outcome', outcome: outcomeType, notes: outcomeNotes, outcome_date: outcomeDate }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);
      setOutcomes((prev) => [...prev, data.outcome]);
      // Update memory status
      const newStatus = outcomeType === 'improved' ? 'resolved' : outcomeType === 'worsened' ? 'active' : 'monitoring';
      setMemory((prev) => prev ? { ...prev, status: newStatus } : prev);
      setOutcomeNotes('');
      setShowAddOutcome(false);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setAddingOutcome(false);
    }
  }

  async function handleDelete() {
    if (!confirm('Delete this memory? This cannot be undone.')) return;
    setDeleting(true);
    try {
      await fetch(`/api/farm-memories?id=${id}`, { method: 'DELETE' });
      router.push('/memories');
    } catch (err) {
      setDeleting(false);
    }
  }

  if (authLoading || loading) {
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
          <div className="bg-background p-10 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-xl text-center space-y-4 max-w-md">
            <Lock className="w-10 h-10 text-agri-600 mx-auto" />
            <h1 className="text-xl font-bold">Sign in to view memory</h1>
            <button onClick={() => openAuthModal('Memory', `/memories/${id}`)}
              className="w-full py-3 rounded-xl bg-agri-600 text-white font-bold flex items-center justify-center gap-2">
              <LogIn className="w-4 h-4" /> Log In
            </button>
          </div>
        </div>
      </div>
    );
  }

  if (error || !memory) {
    return (
      <div className="min-h-screen flex flex-col bg-background">
        <Navbar />
        <div className="flex-1 flex items-center justify-center p-4 text-center">
          <div className="space-y-3">
            <AlertCircle className="w-10 h-10 text-red-500 mx-auto" />
            <p className="font-bold">{error || 'Memory not found'}</p>
            <Link href="/memories" className="text-agri-600 font-semibold hover:underline text-sm">
              ← Back to Timeline
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col bg-background">
      <Navbar />
      <main className="flex-1 max-w-3xl w-full mx-auto px-4 py-8 space-y-6">

        {/* Back nav */}
        <div className="flex items-center justify-between">
          <Link href="/memories" className="flex items-center gap-2 text-sm font-semibold text-slate-500 hover:text-agri-600 transition">
            <ArrowLeft className="w-4 h-4" /> Memory Timeline
          </Link>
          <button onClick={handleDelete} disabled={deleting}
            className="flex items-center gap-1.5 text-xs text-red-500 hover:text-red-700 font-semibold transition disabled:opacity-50">
            {deleting ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Trash2 className="w-3.5 h-3.5" />}
            Delete Memory
          </button>
        </div>

        {/* ── Memory Card ──────────────────────────────────────────────────── */}
        <div className="bg-background rounded-3xl border border-slate-200 dark:border-slate-800 shadow-lg overflow-hidden">
          {/* Header band */}
          <div className={clsx('h-2', {
            'bg-red-500': memory.status === 'active',
            'bg-emerald-500': memory.status === 'resolved',
            'bg-amber-500': memory.status === 'monitoring',
          })} />

          <div className="p-6 sm:p-8 space-y-5">
            {/* Title row */}
            <div className="flex flex-wrap items-start gap-3">
              <div className="w-12 h-12 rounded-2xl bg-agri-100 dark:bg-agri-950 flex items-center justify-center text-agri-700 font-extrabold text-lg shrink-0">
                {memory.crop.charAt(0)}
              </div>
              <div className="flex-1 min-w-0">
                <h1 className="text-xl font-extrabold tracking-tight">{memory.crop}</h1>
                <div className="flex flex-wrap gap-2 mt-1.5">
                  <span className={clsx('px-2.5 py-0.5 rounded-full text-xs font-semibold border flex items-center gap-1', STATUS_STYLES[memory.status] || STATUS_STYLES.active)}>
                    {memory.status === 'active' ? <AlertCircle className="w-3 h-3" /> :
                     memory.status === 'resolved' ? <CheckCircle2 className="w-3 h-3" /> :
                     <Clock className="w-3 h-3" />}
                    {memory.status}
                  </span>
                  <span className={clsx('px-2.5 py-0.5 rounded-lg text-xs font-semibold', CATEGORY_COLORS[memory.category] || 'bg-slate-100 text-slate-600 dark:bg-slate-800')}>
                    {memory.category}
                  </span>
                </div>
              </div>
            </div>

            {/* Meta */}
            <div className="flex flex-wrap gap-4 text-xs text-slate-500">
              <span className="flex items-center gap-1"><CalendarDays className="w-3.5 h-3.5" />
                {new Date(memory.date).toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })}
              </span>
              {memory.location && <span className="flex items-center gap-1"><MapPin className="w-3.5 h-3.5" /> {memory.location}</span>}
            </div>

            {/* AI Summary */}
            {memory.ai_summary && (
              <div className="bg-agri-50 dark:bg-agri-950/40 rounded-2xl p-4 border border-agri-200 dark:border-agri-800">
                <div className="flex items-center gap-2 text-xs font-bold text-agri-600 uppercase tracking-wide mb-2">
                  <Sparkles className="w-3.5 h-3.5" /> AI Summary
                </div>
                <p className="text-sm leading-relaxed">{memory.ai_summary}</p>
              </div>
            )}

            {/* Original description */}
            <div>
              <h3 className="text-xs font-bold text-slate-500 uppercase tracking-wide mb-2 flex items-center gap-1.5">
                <AlertCircle className="w-3.5 h-3.5" /> What Was Observed
              </h3>
              <p className="text-sm leading-relaxed text-slate-700 dark:text-slate-300 bg-slate-50 dark:bg-slate-900/60 rounded-xl p-4">
                {memory.description}
              </p>
            </div>

            {/* Tags */}
            {memory.tags && memory.tags.length > 0 && (
              <div className="flex flex-wrap gap-1.5">
                {memory.tags.map((t) => (
                  <span key={t} className="px-2.5 py-1 rounded-lg bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 text-xs flex items-center gap-1">
                    <Tag className="w-2.5 h-2.5" /> {t}
                  </span>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* ── Actions Section ──────────────────────────────────────────────── */}
        <div className="bg-background rounded-3xl border border-slate-200 dark:border-slate-800 shadow-sm overflow-hidden">
          <div className="flex items-center justify-between p-5 border-b border-slate-100 dark:border-slate-800">
            <h2 className="font-bold flex items-center gap-2">
              <Wrench className="w-5 h-5 text-blue-600" /> Actions Taken
              {actions.length > 0 && <span className="px-2 py-0.5 rounded-full bg-blue-100 dark:bg-blue-950/60 text-blue-700 dark:text-blue-300 text-xs font-bold">{actions.length}</span>}
            </h2>
            <button onClick={() => setShowAddAction(!showAddAction)}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold transition">
              <Plus className="w-3.5 h-3.5" /> Add Action
            </button>
          </div>

          <div className="p-5 space-y-3">
            {actions.length === 0 && !showAddAction && (
              <p className="text-sm text-slate-400 text-center py-4">
                No actions recorded yet. What did you do about this?
              </p>
            )}

            {actions.map((a, i) => (
              <div key={a.id} className="flex gap-3 items-start">
                <div className="w-6 h-6 rounded-full bg-blue-100 dark:bg-blue-950/60 text-blue-600 flex items-center justify-center text-xs font-bold shrink-0 mt-0.5">
                  {i + 1}
                </div>
                <div className="flex-1">
                  <p className="text-sm leading-relaxed">{a.action_description}</p>
                  <p className="text-xs text-slate-400 mt-1">
                    {new Date(a.action_date).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })}
                  </p>
                </div>
              </div>
            ))}

            {showAddAction && (
              <div className="border border-blue-200 dark:border-blue-800 rounded-2xl p-4 bg-blue-50 dark:bg-blue-950/30 space-y-3">
                <h4 className="text-sm font-bold text-blue-700 dark:text-blue-300">What action did you take?</h4>
                <textarea rows={3} value={actionDesc}
                  onChange={(e) => setActionDesc(e.target.value)}
                  placeholder="e.g. Applied nitrogen fertilizer, called agricultural officer, adjusted watering schedule..."
                  className="w-full px-3 py-2.5 rounded-xl border border-blue-200 dark:border-blue-700 bg-background text-sm focus:ring-2 focus:ring-blue-500 outline-none resize-none"
                />
                <input type="date" value={actionDate}
                  onChange={(e) => setActionDate(e.target.value)}
                  className="w-full px-3 py-2.5 rounded-xl border border-blue-200 dark:border-blue-700 bg-background text-sm focus:ring-2 focus:ring-blue-500 outline-none"
                />
                <div className="flex gap-2">
                  <button onClick={addAction} disabled={addingAction || !actionDesc.trim()}
                    className="flex-1 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 disabled:opacity-50 text-white font-bold text-sm transition flex items-center justify-center gap-2">
                    {addingAction ? <Loader2 className="w-4 h-4 animate-spin" /> : <Plus className="w-4 h-4" />}
                    Save Action
                  </button>
                  <button onClick={() => setShowAddAction(false)}
                    className="px-4 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 font-semibold text-sm hover:bg-slate-100 dark:hover:bg-slate-900 transition">
                    Cancel
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* ── Outcomes Section ─────────────────────────────────────────────── */}
        <div className="bg-background rounded-3xl border border-slate-200 dark:border-slate-800 shadow-sm overflow-hidden">
          <div className="flex items-center justify-between p-5 border-b border-slate-100 dark:border-slate-800">
            <h2 className="font-bold flex items-center gap-2">
              <Activity className="w-5 h-5 text-emerald-600" /> Outcomes Recorded
              {outcomes.length > 0 && <span className="px-2 py-0.5 rounded-full bg-emerald-100 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300 text-xs font-bold">{outcomes.length}</span>}
            </h2>
            <button onClick={() => setShowAddOutcome(!showAddOutcome)}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold transition">
              <Plus className="w-3.5 h-3.5" /> Record Outcome
            </button>
          </div>

          <div className="p-5 space-y-3">
            {outcomes.length === 0 && !showAddOutcome && (
              <p className="text-sm text-slate-400 text-center py-4">
                Did your actions make a difference? Record the outcome.
              </p>
            )}

            {outcomes.map((o) => (
              <div key={o.id} className={clsx('p-4 rounded-2xl border', OUTCOME_STYLES[o.outcome] || OUTCOME_STYLES.no_change)}>
                <div className="flex items-center gap-2 mb-2">
                  {o.outcome === 'improved' ? <TrendingUp className="w-4 h-4" /> :
                   o.outcome === 'worsened' ? <TrendingDown className="w-4 h-4" /> :
                   <Minus className="w-4 h-4" />}
                  <span className="font-bold text-sm capitalize">{o.outcome.replace('_', ' ')}</span>
                  <span className="text-xs opacity-70 ml-auto">
                    {new Date(o.outcome_date).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })}
                  </span>
                </div>
                {o.notes && <p className="text-sm">{o.notes}</p>}
              </div>
            ))}

            {showAddOutcome && (
              <div className="border border-emerald-200 dark:border-emerald-800 rounded-2xl p-4 bg-emerald-50 dark:bg-emerald-950/30 space-y-4">
                <h4 className="text-sm font-bold text-emerald-700 dark:text-emerald-300">What was the outcome?</h4>

                {/* Outcome picker */}
                <div className="grid grid-cols-3 gap-2">
                  {([
                    { value: 'improved', label: 'Improved', icon: <ThumbsUp className="w-4 h-4" />, color: 'bg-emerald-600' },
                    { value: 'no_change', label: 'No Change', icon: <Minus className="w-4 h-4" />, color: 'bg-amber-600' },
                    { value: 'worsened', label: 'Worsened', icon: <ThumbsDown className="w-4 h-4" />, color: 'bg-red-600' },
                  ] as const).map((opt) => (
                    <button key={opt.value} type="button"
                      onClick={() => setOutcomeType(opt.value)}
                      className={clsx(
                        'py-3 rounded-xl font-bold text-sm flex flex-col items-center gap-1.5 transition border-2',
                        outcomeType === opt.value
                          ? `${opt.color} text-white border-transparent`
                          : 'border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:border-slate-400'
                      )}>
                      {opt.icon}
                      {opt.label}
                    </button>
                  ))}
                </div>

                <textarea rows={2} value={outcomeNotes}
                  onChange={(e) => setOutcomeNotes(e.target.value)}
                  placeholder="Optional notes — e.g. 'Plants improved after 7 days', 'No significant change after 2 weeks'"
                  className="w-full px-3 py-2.5 rounded-xl border border-emerald-200 dark:border-emerald-700 bg-background text-sm focus:ring-2 focus:ring-emerald-500 outline-none resize-none"
                />
                <input type="date" value={outcomeDate}
                  onChange={(e) => setOutcomeDate(e.target.value)}
                  className="w-full px-3 py-2.5 rounded-xl border border-emerald-200 dark:border-emerald-700 bg-background text-sm focus:ring-2 focus:ring-emerald-500 outline-none"
                />
                <div className="flex gap-2">
                  <button onClick={addOutcome} disabled={addingOutcome}
                    className="flex-1 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 disabled:opacity-50 text-white font-bold text-sm transition flex items-center justify-center gap-2">
                    {addingOutcome ? <Loader2 className="w-4 h-4 animate-spin" /> : <CheckCircle2 className="w-4 h-4" />}
                    Save Outcome
                  </button>
                  <button onClick={() => setShowAddOutcome(false)}
                    className="px-4 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 font-semibold text-sm hover:bg-slate-100 dark:hover:bg-slate-900 transition">
                    Cancel
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* ── Ask AI about this memory ─────────────────────────────────────── */}
        <div className="bg-agri-50 dark:bg-agri-950/30 rounded-2xl border border-agri-200 dark:border-agri-800 p-5">
          <p className="text-sm text-agri-700 dark:text-agri-300 font-medium mb-3 flex items-center gap-2">
            <Sparkles className="w-4 h-4" /> Ask AgriMem AI about this experience
          </p>
          <div className="flex flex-col sm:flex-row gap-2">
            <Link href={`/ask?q=${encodeURIComponent(`What happened with my ${memory.crop} and what should I do about ${memory.category.toLowerCase()}?`)}`}
              className="flex-1 py-2.5 px-4 rounded-xl bg-agri-600 hover:bg-agri-700 text-white font-semibold text-sm transition text-center">
              Ask about this {memory.crop} issue
            </Link>
            <Link href={`/ask?q=${encodeURIComponent(`Have I had similar problems with ${memory.crop} before?`)}`}
              className="flex-1 py-2.5 px-4 rounded-xl border border-agri-300 dark:border-agri-700 text-agri-700 dark:text-agri-300 font-semibold text-sm hover:bg-agri-100 dark:hover:bg-agri-950/60 transition text-center">
              Have I seen this before?
            </Link>
          </div>
        </div>

      </main>
    </div>
  );
}
