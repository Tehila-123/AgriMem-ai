'use client';

import { useState } from 'react';
import Navbar from '@/components/Navbar';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/components/AuthContext';
import {
  ArrowLeft, Sprout, Loader2, Sparkles, CheckCircle2, Save,
  AlertCircle, Tag, MapPin, CalendarDays, Lock, LogIn,
} from 'lucide-react';
import { clsx } from 'clsx';

const CROPS = [
  'Tomato', 'Maize', 'Potato', 'Beans', 'Cabbage', 'Onion', 'Carrot',
  'Sorghum', 'Wheat', 'Rice', 'Banana', 'Cassava', 'Sweet Potato', 'Other',
];

const CATEGORIES = [
  'Plant Health', 'Pest & Disease', 'Weather', 'Soil', 'Harvest', 'Planting', 'Equipment', 'Other',
];

interface AIPreview {
  category: string;
  ai_summary: string;
  tags: string[];
}

export default function AddMemoryPage() {
  const router = useRouter();
  const { authenticated, openAuthModal } = useAuth();

  const [formData, setFormData] = useState({
    crop: '',
    cropCustom: '',
    description: '',
    date: new Date().toISOString().split('T')[0],
    location: '',
  });
  const [aiPreview, setAiPreview] = useState<AIPreview | null>(null);
  const [previewLoading, setPreviewLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [saved, setSaved] = useState(false);
  const [savedId, setSavedId] = useState('');

  if (!authenticated) {
    return (
      <div className="min-h-screen flex flex-col bg-background">
        <Navbar />
        <div className="flex-1 flex items-center justify-center p-4">
          <div className="bg-background p-8 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-xl text-center space-y-4 max-w-md w-full">
            <Lock className="w-10 h-10 text-agri-600 mx-auto" />
            <h1 className="text-xl font-bold">Sign in to Record a Farm Memory</h1>
            <button onClick={() => openAuthModal('Add Memory', '/memories/add')}
              className="w-full py-3 rounded-xl bg-agri-600 text-white font-bold flex items-center justify-center gap-2">
              <LogIn className="w-4 h-4" /> Log In
            </button>
          </div>
        </div>
      </div>
    );
  }

  const cropValue = formData.crop === 'Other' ? formData.cropCustom : formData.crop;

  async function handlePreview() {
    if (!cropValue.trim() || !formData.description.trim()) {
      setError('Crop and description are required to generate AI preview.');
      return;
    }
    setError('');
    setPreviewLoading(true);
    setAiPreview(null);
    try {
      const res = await fetch('/api/farm-memories', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...formData, crop: cropValue, preview: true }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Preview failed');
      setAiPreview(data.preview);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setPreviewLoading(false);
    }
  }

  async function handleSave() {
    if (!cropValue.trim() || !formData.description.trim()) {
      setError('Crop and description are required.');
      return;
    }
    setError('');
    setSaving(true);
    try {
      const res = await fetch('/api/farm-memories', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...formData, crop: cropValue }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Save failed');
      setSaved(true);
      setSavedId(data.memory.id);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  }

  if (saved) {
    return (
      <div className="min-h-screen flex flex-col bg-background">
        <Navbar />
        <div className="flex-1 flex items-center justify-center p-4">
          <div className="bg-background p-10 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-xl text-center space-y-5 max-w-md w-full">
            <div className="w-16 h-16 bg-emerald-100 dark:bg-emerald-950/60 rounded-full flex items-center justify-center text-emerald-600 mx-auto">
              <CheckCircle2 className="w-8 h-8" />
            </div>
            <h2 className="text-2xl font-extrabold">Memory Saved!</h2>
            <p className="text-sm text-slate-500">
              Your farm experience has been recorded and is now part of your searchable farm history.
            </p>
            {aiPreview && (
              <div className="bg-agri-50 dark:bg-agri-950/40 rounded-2xl p-4 text-left space-y-2 border border-agri-200 dark:border-agri-800">
                <div className="flex items-center gap-2 text-xs font-bold text-agri-600 uppercase">
                  <Sparkles className="w-3.5 h-3.5" /> AI Summary
                </div>
                <p className="text-sm">{aiPreview.ai_summary}</p>
                <div className="flex flex-wrap gap-1.5 pt-1">
                  {aiPreview.tags.map((t) => (
                    <span key={t} className="px-2 py-0.5 rounded-lg bg-agri-100 dark:bg-agri-900 text-agri-700 dark:text-agri-300 text-xs font-medium">
                      #{t}
                    </span>
                  ))}
                </div>
              </div>
            )}
            <div className="flex flex-col gap-2 pt-2">
              <Link href={`/memories/${savedId}`}
                className="w-full py-3 rounded-xl bg-agri-600 text-white font-bold flex items-center justify-center gap-2 hover:bg-agri-700 transition text-sm">
                <Sparkles className="w-4 h-4" /> View Memory & Add Action
              </Link>
              <button onClick={() => { setSaved(false); setSavedId(''); setAiPreview(null); setFormData({ crop: '', cropCustom: '', description: '', date: new Date().toISOString().split('T')[0], location: '' }); }}
                className="w-full py-3 rounded-xl border border-slate-300 dark:border-slate-700 font-bold text-sm hover:bg-slate-100 dark:hover:bg-slate-900 transition">
                Record Another Memory
              </button>
              <Link href="/memories" className="text-sm text-agri-600 font-semibold hover:underline mt-1">
                Back to Timeline
              </Link>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col bg-background">
      <Navbar />
      <main className="flex-1 max-w-2xl w-full mx-auto px-4 py-8">
        {/* Header */}
        <div className="flex items-center gap-3 mb-6">
          <Link href="/memories" className="p-2 rounded-xl border border-slate-200 dark:border-slate-800 hover:bg-slate-100 dark:hover:bg-slate-900 transition">
            <ArrowLeft className="w-4 h-4" />
          </Link>
          <div>
            <h1 className="text-xl font-extrabold tracking-tight flex items-center gap-2">
              <Sprout className="w-5 h-5 text-agri-600" /> Record a Farm Memory
            </h1>
            <p className="text-xs text-slate-500">Capture what happened — AI will organize it for you</p>
          </div>
        </div>

        <div className="bg-background rounded-3xl border border-slate-200 dark:border-slate-800 shadow-lg overflow-hidden">
          <div className="p-6 sm:p-8 space-y-6">

            {error && (
              <div className="p-3 rounded-xl bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-800 text-red-600 dark:text-red-300 text-sm flex items-center gap-2">
                <AlertCircle className="w-4 h-4 shrink-0" /> {error}
              </div>
            )}

            {/* Crop */}
            <div>
              <label className="block text-sm font-bold mb-2">
                Crop <span className="text-red-500">*</span>
              </label>
              <div className="flex flex-wrap gap-2 mb-2">
                {CROPS.map((c) => (
                  <button key={c} type="button"
                    onClick={() => setFormData({ ...formData, crop: c, cropCustom: '' })}
                    className={clsx(
                      'px-3 py-1.5 rounded-xl text-sm font-semibold border transition',
                      formData.crop === c
                        ? 'bg-agri-600 text-white border-agri-600 shadow-sm'
                        : 'border-slate-200 dark:border-slate-700 hover:border-agri-400 text-slate-700 dark:text-slate-300'
                    )}>
                    {c}
                  </button>
                ))}
              </div>
              {formData.crop === 'Other' && (
                <input type="text" value={formData.cropCustom}
                  onChange={(e) => setFormData({ ...formData, cropCustom: e.target.value })}
                  placeholder="Type crop name..."
                  className="w-full px-4 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-background text-sm focus:ring-2 focus:ring-agri-500 outline-none mt-2"
                />
              )}
            </div>

            {/* Description */}
            <div>
              <label className="block text-sm font-bold mb-2">
                What happened? <span className="text-red-500">*</span>
              </label>
              <textarea
                rows={4}
                value={formData.description}
                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                placeholder="Describe what you observed. Be specific — e.g. 'My tomato leaves have been turning yellow from the bottom for the past 3 days. Lower leaves are drooping.'"
                className="w-full px-4 py-3 rounded-xl border border-slate-300 dark:border-slate-700 bg-background text-sm focus:ring-2 focus:ring-agri-500 outline-none resize-none"
              />
              <p className="text-xs text-slate-400 mt-1">
                Tip: The more detail you give, the better the AI can organize and retrieve this memory later.
              </p>
            </div>

            {/* Date & Location */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-bold mb-2 flex items-center gap-1.5">
                  <CalendarDays className="w-4 h-4 text-slate-400" /> Date
                </label>
                <input type="date" value={formData.date}
                  onChange={(e) => setFormData({ ...formData, date: e.target.value })}
                  className="w-full px-4 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-background text-sm focus:ring-2 focus:ring-agri-500 outline-none"
                />
              </div>
              <div>
                <label className="block text-sm font-bold mb-2 flex items-center gap-1.5">
                  <MapPin className="w-4 h-4 text-slate-400" /> Farm Section / Location
                </label>
                <input type="text" value={formData.location}
                  onChange={(e) => setFormData({ ...formData, location: e.target.value })}
                  placeholder="e.g. Field A, Section 2"
                  className="w-full px-4 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-background text-sm focus:ring-2 focus:ring-agri-500 outline-none"
                />
              </div>
            </div>

            {/* AI Preview */}
            {!aiPreview && (
              <button type="button" onClick={handlePreview}
                disabled={previewLoading || !cropValue.trim() || !formData.description.trim()}
                className="w-full py-3 rounded-xl border-2 border-agri-400 text-agri-700 dark:text-agri-300 font-bold text-sm hover:bg-agri-50 dark:hover:bg-agri-950/40 disabled:opacity-50 transition flex items-center justify-center gap-2">
                {previewLoading
                  ? <><Loader2 className="w-4 h-4 animate-spin" /> AI is organizing your memory...</>
                  : <><Sparkles className="w-4 h-4" /> Preview AI Organization</>}
              </button>
            )}

            {/* AI Preview Result */}
            {aiPreview && (
              <div className="bg-agri-50 dark:bg-agri-950/40 rounded-2xl p-5 border border-agri-200 dark:border-agri-800 space-y-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2 text-xs font-bold text-agri-600 uppercase tracking-wide">
                    <Sparkles className="w-3.5 h-3.5" /> AI Organized Your Memory
                  </div>
                  <button type="button" onClick={() => setAiPreview(null)}
                    className="text-xs text-slate-400 hover:text-slate-600 transition">Edit</button>
                </div>

                <div className="grid grid-cols-2 gap-3 text-sm">
                  <div>
                    <span className="text-xs text-slate-500 font-semibold uppercase block mb-1">Crop</span>
                    <span className="font-bold">{cropValue}</span>
                  </div>
                  <div>
                    <span className="text-xs text-slate-500 font-semibold uppercase block mb-1">Category</span>
                    <span className="font-bold">{aiPreview.category}</span>
                  </div>
                  <div className="col-span-2">
                    <span className="text-xs text-slate-500 font-semibold uppercase block mb-1">AI Summary</span>
                    <span>{aiPreview.ai_summary}</span>
                  </div>
                </div>

                <div>
                  <span className="text-xs text-slate-500 font-semibold uppercase block mb-1.5 flex items-center gap-1">
                    <Tag className="w-3 h-3" /> Tags
                  </span>
                  <div className="flex flex-wrap gap-1.5">
                    {aiPreview.tags.map((t) => (
                      <span key={t} className="px-2.5 py-1 rounded-lg bg-agri-100 dark:bg-agri-900 text-agri-700 dark:text-agri-300 text-xs font-medium">
                        #{t}
                      </span>
                    ))}
                  </div>
                </div>
              </div>
            )}

          </div>

          {/* Footer / Save Button */}
          <div className="px-6 sm:px-8 pb-6 sm:pb-8 pt-2 border-t border-slate-100 dark:border-slate-800 mt-2">
            <button type="button" onClick={handleSave}
              disabled={saving || !cropValue.trim() || !formData.description.trim()}
              className="w-full py-3.5 rounded-xl bg-agri-600 hover:bg-agri-700 disabled:opacity-50 text-white font-bold shadow-lg transition flex items-center justify-center gap-2 text-sm">
              {saving
                ? <><Loader2 className="w-4 h-4 animate-spin" /> Saving to Farm Memory...</>
                : <><Save className="w-4 h-4" /> Save to Farm Memory</>}
            </button>
          </div>
        </div>

        {/* Info tip */}
        <div className="mt-4 p-4 rounded-2xl bg-blue-50 dark:bg-blue-950/30 border border-blue-200 dark:border-blue-900 text-blue-700 dark:text-blue-300 text-xs">
          <strong>After saving,</strong> you can add the actions you took and record the outcome. This turns a single observation into a complete farming experience that AgriMem AI can retrieve and learn from.
        </div>
      </main>
    </div>
  );
}
