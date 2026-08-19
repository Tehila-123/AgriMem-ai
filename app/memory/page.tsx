'use client';

import { useState, useEffect } from 'react';
import Navbar from '@/components/Navbar';
import { useAuth } from '@/components/AuthContext';
import {
  Database,
  Trash2,
  Loader2,
  Sparkles,
  User,
  Lock,
  LogIn,
  UserPlus,
} from 'lucide-react';

interface Memory {
  id: string;
  memory_type: string;
  content: string;
  importance: string;
  created_at: string;
}

interface Profile {
  full_name: string;
  country: string;
  region: string;
  farm_size: string;
  main_crops: string[];
  farming_experience: string;
  farming_goals: string;
}

export default function MemoryDashboardPage() {
  const { authenticated, loading: authLoading, openAuthModal } = useAuth();
  const [memories, setMemories] = useState<Memory[]>([]);
  const [profile, setProfile] = useState<Profile | null>(null);
  const [dataLoading, setDataLoading] = useState(true);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  useEffect(() => {
    if (!authLoading && !authenticated) {
      openAuthModal('My Memory', '/memory');
      setDataLoading(false);
      return;
    }

    if (authenticated) {
      fetchMemoryData();
    }
  }, [authenticated, authLoading]);

  const fetchMemoryData = async () => {
    setDataLoading(true);
    try {
      const res = await fetch('/api/memory');
      const data = await res.json();
      if (res.ok) {
        setMemories(data.memories || []);
        setProfile(data.profile || null);
      }
    } catch (err) {
      console.error('Fetch memory data error:', err);
    } finally {
      setDataLoading(false);
    }
  };

  const handleDeleteMemory = async (id: string) => {
    if (!confirm('Are you sure you want the AI to forget this memory?')) return;
    setDeletingId(id);
    try {
      const res = await fetch(`/api/memory?id=${id}`, { method: 'DELETE' });
      if (res.ok) {
        setMemories((prev) => prev.filter((m) => m.id !== id));
      }
    } catch (err) {
      console.error('Delete memory error:', err);
    } finally {
      setDeletingId(null);
    }
  };

  if (authLoading || dataLoading) {
    return (
      <div className="min-h-screen flex flex-col bg-background">
        <Navbar />
        <div className="flex-1 flex items-center justify-center py-20">
          <div className="flex flex-col items-center gap-3">
            <Loader2 className="w-10 h-10 animate-spin text-agri-600" />
            <p className="text-sm text-slate-500 font-medium">Fetching long-term memories from CockroachDB...</p>
          </div>
        </div>
      </div>
    );
  }

  if (!authenticated) {
    return (
      <div className="min-h-screen flex flex-col bg-background">
        <Navbar />
        <main className="flex-1 max-w-4xl w-full mx-auto px-4 py-16 flex items-center justify-center">
          <div className="w-full bg-background p-8 sm:p-12 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-2xl text-center space-y-6">
            <div className="w-16 h-16 bg-agri-100 dark:bg-agri-950/80 rounded-3xl flex items-center justify-center text-agri-600 mx-auto shadow-md">
              <Lock className="w-8 h-8" />
            </div>

            <div className="space-y-2">
              <span className="text-xs font-bold uppercase tracking-wider text-agri-600 bg-agri-100 dark:bg-agri-950 px-3 py-1 rounded-full">
                Authentication Required
              </span>
              <h1 className="text-3xl font-extrabold tracking-tight">Access My Memory Dashboard</h1>
              <p className="text-slate-600 dark:text-slate-300 text-sm max-w-lg mx-auto">
                Please log in or create an account to view and manage your farm&apos;s persistent vector memory store.
              </p>
            </div>

            <div className="flex flex-col sm:flex-row justify-center gap-4 pt-4">
              <button
                onClick={() => openAuthModal('My Memory', '/memory')}
                className="px-6 py-3.5 rounded-2xl bg-agri-600 hover:bg-agri-700 text-white font-bold shadow-lg transition flex items-center justify-center gap-2 text-sm"
              >
                <LogIn className="w-4 h-4" /> Log In
              </button>
              <button
                onClick={() => openAuthModal('My Memory', '/memory')}
                className="px-6 py-3.5 rounded-2xl border border-agri-600/30 hover:bg-agri-50 dark:hover:bg-agri-950/40 text-agri-700 dark:text-agri-300 font-bold transition flex items-center justify-center gap-2 text-sm"
              >
                <UserPlus className="w-4 h-4" /> Create Free Account
              </button>
            </div>
          </div>
        </main>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col bg-background">
      <Navbar />
      <main className="flex-1 max-w-6xl w-full mx-auto px-4 py-10 space-y-8">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 pb-6 border-b border-slate-200 dark:border-slate-800">
          <div>
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-agri-100 dark:bg-agri-950 text-agri-700 dark:text-agri-300 text-xs font-semibold mb-2">
              <Database className="w-3.5 h-3.5" /> CockroachDB Persistent Vector Memory
            </div>
            <h1 className="text-3xl font-extrabold tracking-tight">My Memory Dashboard</h1>
            <p className="text-slate-500 text-sm mt-1">
              Complete transparency and control over what AgriMem AI remembers about you and your farm.
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Profile Summary Card */}
          <div className="bg-background p-6 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-sm space-y-4">
            <div className="flex items-center gap-3 pb-3 border-b border-slate-100 dark:border-slate-800">
              <div className="bg-agri-100 dark:bg-agri-950 p-2.5 rounded-2xl text-agri-600">
                <User className="w-5 h-5" />
              </div>
              <h3 className="font-bold text-base">Farmer Profile Memory</h3>
            </div>
            {profile ? (
              <div className="space-y-3 text-sm">
                <div>
                  <span className="text-xs text-slate-400 block font-semibold uppercase">Name</span>
                  <span className="font-medium">{profile.full_name}</span>
                </div>
                <div>
                  <span className="text-xs text-slate-400 block font-semibold uppercase">Location</span>
                  <span className="font-medium">{profile.region}, {profile.country}</span>
                </div>
                <div>
                  <span className="text-xs text-slate-400 block font-semibold uppercase">Farm Size</span>
                  <span className="font-medium">{profile.farm_size}</span>
                </div>
                <div>
                  <span className="text-xs text-slate-400 block font-semibold uppercase">Main Crops</span>
                  <div className="flex flex-wrap gap-1.5 mt-1">
                    {profile.main_crops?.map((crop, idx) => (
                      <span key={idx} className="px-2.5 py-1 rounded-lg bg-agri-100 dark:bg-agri-950 text-agri-700 dark:text-agri-300 text-xs font-semibold">
                        {crop}
                      </span>
                    ))}
                  </div>
                </div>
                <div>
                  <span className="text-xs text-slate-400 block font-semibold uppercase">Farming Goals</span>
                  <span className="font-medium">{profile.farming_goals || 'Not specified'}</span>
                </div>
              </div>
            ) : (
              <p className="text-sm text-slate-500">No farmer profile created yet.</p>
            )}
          </div>

          {/* Long-Term Memories List */}
          <div className="lg:col-span-2 space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="font-bold text-lg flex items-center gap-2">
                <Sparkles className="w-5 h-5 text-agri-600" /> Extracted Long-Term Memories ({memories.length})
              </h3>
            </div>

            {memories.length === 0 ? (
              <div className="bg-slate-50 dark:bg-slate-950/40 p-12 rounded-3xl border border-slate-200 dark:border-slate-800 text-center space-y-3">
                <Database className="w-10 h-10 text-slate-400 mx-auto" />
                <h4 className="font-bold text-base">No memories extracted yet</h4>
                <p className="text-sm text-slate-500 max-w-sm mx-auto">
                  Start chatting with the AI agent. Important facts, crop issues, and goals will automatically be stored as vector memories.
                </p>
              </div>
            ) : (
              <div className="space-y-3">
                {memories.map((m) => (
                  <div
                    key={m.id}
                    className="bg-background p-5 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm flex items-start justify-between gap-4"
                  >
                    <div className="space-y-2">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="px-2.5 py-0.5 rounded-full bg-agri-100 dark:bg-agri-950 text-agri-700 dark:text-agri-300 text-xs font-semibold capitalize">
                          {m.memory_type.replace('_', ' ')}
                        </span>
                        <span className={`px-2.5 py-0.5 rounded-full text-xs font-semibold ${
                          m.importance === 'high' ? 'bg-red-500/10 text-red-600' : 'bg-yellow-500/10 text-yellow-600'
                        }`}>
                          {m.importance} importance
                        </span>
                        <span className="text-xs text-slate-400">
                          {new Date(m.created_at).toLocaleDateString()}
                        </span>
                      </div>
                      <p className="text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
                        {m.content}
                      </p>
                    </div>
                    <button
                      onClick={() => handleDeleteMemory(m.id)}
                      disabled={deletingId === m.id}
                      className="p-2.5 rounded-xl text-slate-400 hover:text-red-600 hover:bg-red-50 dark:hover:bg-red-950/30 transition shrink-0"
                      title="Forget Memory"
                    >
                      {deletingId === m.id ? <Loader2 className="w-4 h-4 animate-spin" /> : <Trash2 className="w-4 h-4" />}
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </main>
    </div>
  );
}
