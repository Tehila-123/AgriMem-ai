'use client';

import { useState, useEffect } from 'react';
import Navbar from '@/components/Navbar';
import Link from 'next/link';
import { useAuth } from '@/components/AuthContext';
import {
  Sprout,
  MessageSquare,
  Database,
  User,
  ArrowRight,
  Sparkles,
  Lock,
  LogIn,
  UserPlus,
  Loader2,
  CheckCircle2,
  ShieldCheck,
} from 'lucide-react';

export default function DashboardPage() {
  const { authenticated, loading: authLoading, openAuthModal } = useAuth();
  const [profile, setProfile] = useState<any>(null);
  const [memoriesCount, setMemoriesCount] = useState(0);
  const [dataLoading, setDataLoading] = useState(true);

  useEffect(() => {
    if (!authLoading && !authenticated) {
      openAuthModal('Dashboard', '/dashboard');
      setDataLoading(false);
      return;
    }

    if (authenticated) {
      setDataLoading(true);
      Promise.all([
        fetch('/api/profile').then((res) => (res.ok ? res.json() : { profile: null })),
        fetch('/api/memory').then((res) => (res.ok ? res.json() : { memories: [] })),
      ])
        .then(([profileData, memoryData]) => {
          if (profileData.profile) setProfile(profileData.profile);
          if (memoryData.memories) setMemoriesCount(memoryData.memories.length);
        })
        .catch((err) => {
          console.error('Dashboard data fetch error:', err);
        })
        .finally(() => setDataLoading(false));
    }
  }, [authenticated, authLoading]);

  if (authLoading || dataLoading) {
    return (
      <div className="min-h-screen flex flex-col bg-background">
        <Navbar />
        <div className="flex-1 flex items-center justify-center py-20">
          <div className="flex flex-col items-center gap-3">
            <Loader2 className="w-10 h-10 animate-spin text-agri-600" />
            <p className="text-sm text-slate-500 font-medium">Loading your AgriMem Dashboard...</p>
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
              <h1 className="text-3xl font-extrabold tracking-tight">Access Your AgriMem Dashboard</h1>
              <p className="text-slate-600 dark:text-slate-300 text-sm max-w-lg mx-auto">
                Please log in or create a free account to view your farm analytics, AI message logs, and CockroachDB long-term memory store.
              </p>
            </div>

            <div className="flex flex-col sm:flex-row justify-center gap-4 pt-4">
              <button
                onClick={() => openAuthModal('Dashboard', '/dashboard')}
                className="px-6 py-3.5 rounded-2xl bg-agri-600 hover:bg-agri-700 text-white font-bold shadow-lg transition flex items-center justify-center gap-2 text-sm"
              >
                <LogIn className="w-4 h-4" /> Log In
              </button>
              <button
                onClick={() => openAuthModal('Dashboard', '/dashboard')}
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
    <div className="min-h-screen flex flex-col bg-background selection:bg-agri-500 selection:text-white">
      <Navbar />
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
        {/* Welcome Banner */}
        <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-agri-700 via-agri-600 to-agri-900 p-8 sm:p-10 text-white shadow-xl">
          <div className="absolute right-0 top-0 translate-x-8 -translate-y-8 w-64 h-64 bg-white/10 rounded-full blur-3xl pointer-events-none"></div>
          <div className="relative z-10 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
            <div className="space-y-3">
              <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white/20 backdrop-blur text-white text-xs font-semibold shadow-inner">
                <Sparkles className="w-4 h-4" /> Welcome back, {profile?.full_name || 'Farmer'}!
              </div>
              <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight">AgriMem AI Command Center</h1>
              <p className="text-agri-100 text-sm sm:text-base max-w-xl leading-relaxed">
                Your CockroachDB agentic memory is active and synchronized. Your AI assistant remembers your farm details across sessions.
              </p>
            </div>
            <div className="flex gap-3">
              <Link
                href="/chat"
                className="px-6 py-3.5 rounded-2xl bg-white text-agri-900 font-bold shadow-lg hover:bg-agri-50 transition flex items-center gap-2 text-sm"
              >
                <MessageSquare className="w-4 h-4 text-agri-600" /> Start AI Chat
              </Link>
            </div>
          </div>
        </div>

        {/* Quick Stats Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="bg-background p-6 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-sm hover:shadow-md transition space-y-3">
            <div className="flex items-center justify-between text-slate-500">
              <span className="text-sm font-semibold">Stored Vector Memories</span>
              <div className="p-2.5 rounded-2xl bg-agri-100 dark:bg-agri-950 text-agri-600">
                <Database className="w-5 h-5" />
              </div>
            </div>
            <div className="text-3xl font-extrabold">{memoriesCount}</div>
            <p className="text-xs text-slate-400">Indexed in CockroachDB vector memory store</p>
          </div>

          <div className="bg-background p-6 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-sm hover:shadow-md transition space-y-3">
            <div className="flex items-center justify-between text-slate-500">
              <span className="text-sm font-semibold">Main Farm Crops</span>
              <div className="p-2.5 rounded-2xl bg-agri-100 dark:bg-agri-950 text-agri-600">
                <Sprout className="w-5 h-5" />
              </div>
            </div>
            <div className="text-lg font-bold truncate">
              {profile?.main_crops?.length ? profile.main_crops.join(', ') : 'Not set yet'}
            </div>
            <p className="text-xs text-slate-400">Location: {profile?.region || 'N/A'}, {profile?.country || 'N/A'}</p>
          </div>

          <div className="bg-background p-6 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-sm hover:shadow-md transition space-y-3">
            <div className="flex items-center justify-between text-slate-500">
              <span className="text-sm font-semibold">Farm Size</span>
              <div className="p-2.5 rounded-2xl bg-agri-100 dark:bg-agri-950 text-agri-600">
                <User className="w-5 h-5" />
              </div>
            </div>
            <div className="text-2xl font-extrabold">{profile?.farm_size || 'Not specified'}</div>
            <p className="text-xs text-slate-400">Experience: {profile?.farming_experience || 'N/A'}</p>
          </div>
        </div>

        {/* Action Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <Link
            href="/chat"
            className="group bg-background p-8 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-sm hover:border-agri-600 transition flex items-center justify-between"
          >
            <div className="space-y-3">
              <div className="bg-agri-100 dark:bg-agri-950 p-3.5 rounded-2xl w-fit text-agri-600 shadow-sm">
                <MessageSquare className="w-6 h-6" />
              </div>
              <h3 className="text-xl font-bold group-hover:text-agri-600 transition">Talk to AgriMem AI</h3>
              <p className="text-sm text-slate-500">Ask questions, report pest issues, and receive personalized guidance.</p>
            </div>
            <div className="p-3 rounded-2xl bg-slate-100 dark:bg-slate-900 group-hover:bg-agri-600 group-hover:text-white transition">
              <ArrowRight className="w-5 h-5" />
            </div>
          </Link>

          <Link
            href="/memory"
            className="group bg-background p-8 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-sm hover:border-agri-600 transition flex items-center justify-between"
          >
            <div className="space-y-3">
              <div className="bg-agri-100 dark:bg-agri-950 p-3.5 rounded-2xl w-fit text-agri-600 shadow-sm">
                <Database className="w-6 h-6" />
              </div>
              <h3 className="text-xl font-bold group-hover:text-agri-600 transition">Manage Memory Dashboard</h3>
              <p className="text-sm text-slate-500">View, edit, or delete what the AI agent remembers about your farm.</p>
            </div>
            <div className="p-3 rounded-2xl bg-slate-100 dark:bg-slate-900 group-hover:bg-agri-600 group-hover:text-white transition">
              <ArrowRight className="w-5 h-5" />
            </div>
          </Link>
        </div>
      </main>
    </div>
  );
}
