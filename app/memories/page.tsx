'use client';

import { useState, useEffect } from 'react';
import Navbar from '@/components/Navbar';
import Link from 'next/link';
import { useAuth } from '@/components/AuthContext';
import {
  Plus, Filter, Loader2, AlertCircle, CheckCircle2, Clock,
  Sprout, Search, ChevronRight, Lock, LogIn, BookOpen,
  ArrowUpDown, X,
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
  action_count: number;
  latest_outcome: string | null;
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

const TIMELINE_ICON: Record<string, string> = {
  active: '🔴',
  resolved: '✅',
  monitoring: '🟡',
};

export default function MemoriesPage() {
  const { authenticated, loading: authLoading, openAuthModal } = useAuth();
  const [memories, setMemories] = useState<Memory[]>([]);
  const [filtered, setFiltered] = useState<Memory[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [filterCrop, setFilterCrop] = useState('');
  const [filterStatus, setFilterStatus] = useState('');
  const [filterCategory, setFilterCategory] = useState('');
  const [viewMode, setViewMode] = useState<'timeline' | 'list'>('timeline');

  useEffect(() => {
    if (!authLoading && !authenticated) {
      openAuthModal('Memory Timeline', '/memories');
      setLoading(false);
      return;
    }
    if (authenticated) loadMemories();
  }, [authenticated, authLoading]);

  useEffect(() => {
    let result = [...memories];
    if (search) {
      const q = search.toLowerCase();
      result = result.filter(
        (m) =>
          m.crop.toLowerCase().includes(q) ||
          m.description.toLowerCase().includes(q) ||
          m.category.toLowerCase().includes(q) ||
          (m.ai_summary || '').toLowerCase().includes(q) ||
          (m.tags || []).some((t) => t.toLowerCase().includes(q))
      );
    }
    if (filterCrop) result = result.filter((m) => m.crop.toLowerCase() === filterCrop.toLowerCase());
    if (filterStatus) result = result.filter((m) => m.status === filterStatus);
    if (filterCategory) result = result.filter((m) => m.category === filterCategory);
    setFiltered(result);
  }, [memories, search, filterCrop, filterStatus, filterCategory]);

  async function loadMemories() {
    setLoading(true);
    try {
      const res = await fetch('/api/farm-memories');
      const data = await res.json();
      if (res.ok) setMemories(data.memories || []);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  }

  // Group by month-year for timeline view
  const grouped = filtered.reduce<Record<string, Memory[]>>((acc, m) => {
    const d = new Date(m.date);
    const key = d.toLocaleDateString('en-GB', { month: 'long', year: 'numeric' });
    if (!acc[key]) acc[key] = [];
    acc[key].push(m);
    return acc;
  }, {});

  const uniqueCrops = [...new Set(memories.map((m) => m.crop))].sort();
  const uniqueCategories = [...new Set(memories.map((m) => m.category))].sort();
  const hasFilters = !!(search || filterCrop || filterStatus || filterCategory);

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
            <h1 className="text-xl font-bold">Sign in to view your Memory Timeline</h1>
            <button onClick={() => openAuthModal('Memory Timeline', '/memories')}
              className="w-full py-3 rounded-xl bg-agri-600 text-white font-bold flex items-center justify-center gap-2">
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
      <main className="flex-1 max-w-5xl w-full mx-auto px-4 py-8">

        {/* Header */}
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 mb-6">
          <div>
            <h1 className="text-2xl font-extrabold tracking-tight flex items-center gap-2">
              <BookOpen className="w-6 h-6 text-agri-600" /> Farm Memory Timeline
            </h1>
            <p className="text-sm text-slate-500 mt-0.5">{memories.length} total {memories.length === 1 ? 'memory' : 'memories'} recorded</p>
          </div>
          <div className="flex gap-2 shrink-0">
            <button onClick={() => setViewMode(viewMode === 'timeline' ? 'list' : 'timeline')}
              className="p-2.5 rounded-xl border border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-900 transition"
              title="Toggle view">
              <ArrowUpDown className="w-4 h-4" />
            </button>
            <Link href="/memories/add"
              className="px-4 py-2.5 rounded-xl bg-agri-600 text-white font-bold shadow hover:bg-agri-700 transition flex items-center gap-2 text-sm">
              <Plus className="w-4 h-4" /> Add Memory
            </Link>
          </div>
        </div>

        {/* Search + Filters */}
        <div className="bg-background rounded-2xl border border-slate-200 dark:border-slate-800 p-4 mb-6 space-y-3">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
            <input type="text" value={search} onChange={(e) => setSearch(e.target.value)}
              placeholder="Search memories by crop, description, tags..."
              className="w-full pl-9 pr-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-background text-sm focus:ring-2 focus:ring-agri-500 outline-none"
            />
          </div>

          <div className="flex flex-wrap gap-2">
            <div className="flex items-center gap-1.5 text-xs font-semibold text-slate-400 self-center">
              <Filter className="w-3.5 h-3.5" /> Filter:
            </div>

            <select value={filterCrop} onChange={(e) => setFilterCrop(e.target.value)}
              className="px-3 py-1.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-background text-xs font-semibold focus:ring-2 focus:ring-agri-500 outline-none">
              <option value="">All Crops</option>
              {uniqueCrops.map((c) => <option key={c} value={c}>{c}</option>)}
            </select>

            <select value={filterStatus} onChange={(e) => setFilterStatus(e.target.value)}
              className="px-3 py-1.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-background text-xs font-semibold focus:ring-2 focus:ring-agri-500 outline-none">
              <option value="">All Statuses</option>
              <option value="active">Active</option>
              <option value="resolved">Resolved</option>
              <option value="monitoring">Monitoring</option>
            </select>

            <select value={filterCategory} onChange={(e) => setFilterCategory(e.target.value)}
              className="px-3 py-1.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-background text-xs font-semibold focus:ring-2 focus:ring-agri-500 outline-none">
              <option value="">All Categories</option>
              {uniqueCategories.map((c) => <option key={c} value={c}>{c}</option>)}
            </select>

            {hasFilters && (
              <button onClick={() => { setSearch(''); setFilterCrop(''); setFilterStatus(''); setFilterCategory(''); }}
                className="px-3 py-1.5 rounded-xl bg-red-50 dark:bg-red-950/40 text-red-600 text-xs font-semibold flex items-center gap-1 hover:bg-red-100 transition">
                <X className="w-3 h-3" /> Clear
              </button>
            )}
          </div>

          {hasFilters && (
            <p className="text-xs text-slate-500">{filtered.length} of {memories.length} memories</p>
          )}
        </div>

        {/* Empty state */}
        {memories.length === 0 && (
          <div className="bg-slate-50 dark:bg-slate-950/40 rounded-3xl border-2 border-dashed border-slate-200 dark:border-slate-800 p-16 text-center space-y-5">
            <div className="w-16 h-16 bg-agri-100 dark:bg-agri-950 rounded-3xl flex items-center justify-center text-agri-600 mx-auto">
              <Sprout className="w-8 h-8" />
            </div>
            <div>
              <h3 className="font-bold text-lg mb-2">Your farm timeline is empty</h3>
              <p className="text-sm text-slate-500 max-w-sm mx-auto">
                Start recording farming events. Each memory becomes searchable history that helps you make better decisions.
              </p>
            </div>
            <Link href="/memories/add"
              className="inline-flex items-center gap-2 px-6 py-3 rounded-2xl bg-agri-600 text-white font-bold shadow hover:bg-agri-700 transition text-sm">
              <Plus className="w-4 h-4" /> Record Your First Memory
            </Link>
          </div>
        )}

        {filtered.length === 0 && memories.length > 0 && (
          <div className="text-center py-12 text-slate-500 text-sm">
            No memories match your filters.
          </div>
        )}

        {/* Timeline View */}
        {viewMode === 'timeline' && filtered.length > 0 && (
          <div className="space-y-8">
            {Object.entries(grouped).map(([monthYear, monthMemories]) => (
              <div key={monthYear}>
                {/* Month header */}
                <div className="flex items-center gap-3 mb-4">
                  <div className="h-px flex-1 bg-slate-200 dark:bg-slate-800" />
                  <span className="text-xs font-bold text-slate-500 uppercase tracking-wider px-2 whitespace-nowrap">
                    {monthYear}
                  </span>
                  <div className="h-px flex-1 bg-slate-200 dark:bg-slate-800" />
                </div>

                <div className="relative pl-6 space-y-4">
                  {/* Vertical timeline line */}
                  <div className="absolute left-2 top-0 bottom-0 w-0.5 bg-slate-200 dark:bg-slate-800" />

                  {monthMemories.map((m, i) => (
                    <div key={m.id} className="relative">
                      {/* Timeline dot */}
                      <div className={clsx(
                        'absolute -left-6 w-4 h-4 rounded-full border-2 border-white dark:border-slate-900 top-4 z-10 flex items-center justify-center text-[10px]',
                        m.status === 'resolved' ? 'bg-emerald-500' :
                        m.status === 'monitoring' ? 'bg-amber-500' : 'bg-red-500'
                      )}>
                      </div>

                      <Link href={`/memories/${m.id}`}
                        className="block bg-background rounded-2xl border border-slate-200 dark:border-slate-800 p-4 hover:border-agri-400 hover:shadow-md transition group ml-2">
                        <div className="flex items-start gap-3">
                          <div className="w-10 h-10 rounded-xl bg-agri-100 dark:bg-agri-950 flex items-center justify-center text-agri-700 font-bold text-sm shrink-0">
                            {m.crop.charAt(0)}
                          </div>
                          <div className="flex-1 min-w-0">
                            <div className="flex flex-wrap items-center gap-2 mb-1">
                              <span className="font-bold text-sm">{m.crop}</span>
                              <span className={clsx('px-2 py-0.5 rounded-full text-xs font-semibold border flex items-center gap-1', STATUS_STYLES[m.status] || STATUS_STYLES.active)}>
                                {STATUS_ICON[m.status]} {m.status}
                              </span>
                              <span className={clsx('px-2 py-0.5 rounded-lg text-xs font-medium', CATEGORY_COLORS[m.category] || 'bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300')}>
                                {m.category}
                              </span>
                            </div>
                            <p className="text-sm text-slate-600 dark:text-slate-300 line-clamp-2">
                              {m.ai_summary || m.description}
                            </p>
                            <div className="flex items-center flex-wrap gap-3 mt-2 text-xs text-slate-400">
                              <span>{new Date(m.date).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })}</span>
                              {m.location && <span className="flex items-center gap-0.5">📍 {m.location}</span>}
                              {parseInt(String(m.action_count)) > 0 && (
                                <span className="text-agri-600 font-medium">🔧 {m.action_count} action{parseInt(String(m.action_count)) !== 1 ? 's' : ''}</span>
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
                            {m.tags && m.tags.length > 0 && (
                              <div className="flex flex-wrap gap-1 mt-2">
                                {m.tags.slice(0, 4).map((t) => (
                                  <span key={t} className="px-2 py-0.5 rounded-lg bg-slate-100 dark:bg-slate-800 text-slate-500 dark:text-slate-400 text-xs">#{t}</span>
                                ))}
                                {m.tags.length > 4 && <span className="text-xs text-slate-400">+{m.tags.length - 4} more</span>}
                              </div>
                            )}
                          </div>
                          <ChevronRight className="w-4 h-4 text-slate-400 group-hover:text-agri-600 shrink-0 self-center transition" />
                        </div>
                      </Link>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        )}

        {/* List View */}
        {viewMode === 'list' && filtered.length > 0 && (
          <div className="space-y-3">
            {filtered.map((m) => (
              <Link key={m.id} href={`/memories/${m.id}`}
                className="block bg-background rounded-2xl border border-slate-200 dark:border-slate-800 p-4 hover:border-agri-400 hover:shadow-md transition group">
                <div className="flex items-start gap-4">
                  <div className="w-10 h-10 rounded-xl bg-agri-100 dark:bg-agri-950 flex items-center justify-center text-agri-700 font-bold text-sm shrink-0">
                    {m.crop.charAt(0)}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex flex-wrap items-center gap-2 mb-1">
                      <span className="font-bold text-sm">{m.crop}</span>
                      <span className={clsx('px-2 py-0.5 rounded-full text-xs font-semibold border flex items-center gap-1', STATUS_STYLES[m.status] || STATUS_STYLES.active)}>
                        {STATUS_ICON[m.status]} {m.status}
                      </span>
                      <span className={clsx('px-2 py-0.5 rounded-lg text-xs font-medium', CATEGORY_COLORS[m.category] || 'bg-slate-100 text-slate-600 dark:bg-slate-800')}>
                        {m.category}
                      </span>
                    </div>
                    <p className="text-sm text-slate-600 dark:text-slate-300 line-clamp-2">{m.ai_summary || m.description}</p>
                    <div className="flex items-center gap-3 mt-1.5 text-xs text-slate-400">
                      <span>{new Date(m.date).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })}</span>
                      {parseInt(String(m.action_count)) > 0 && <span className="text-agri-600 font-medium">{m.action_count} actions</span>}
                    </div>
                  </div>
                  <ChevronRight className="w-4 h-4 text-slate-400 group-hover:text-agri-600 shrink-0 self-center" />
                </div>
              </Link>
            ))}
          </div>
        )}

      </main>
    </div>
  );
}
