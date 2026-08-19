'use client';

import { useState, useEffect } from 'react';
import Navbar from '@/components/Navbar';
import Link from 'next/link';
import { useAuth } from '@/components/AuthContext';
import { User, Save, Loader2, CheckCircle2, Lock, LogIn, UserPlus, ArrowRight } from 'lucide-react';

export default function ProfilePage() {
  const { authenticated, loading: authLoading, openAuthModal } = useAuth();
  const [formData, setFormData] = useState({
    full_name: '',
    country: '',
    region: '',
    farm_size: '',
    main_crops: '',
    farming_experience: '',
    farming_goals: '',
  });
  const [dataLoading, setDataLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState('');
  const [isFirstTime, setIsFirstTime] = useState(false);

  useEffect(() => {
    if (!authLoading && !authenticated) {
      openAuthModal('Profile', '/profile');
      setDataLoading(false);
      return;
    }

    if (authenticated) {
      fetch('/api/profile')
        .then((res) => res.json())
        .then((data) => {
          if (data.profile) {
            setIsFirstTime(false);
            setFormData({
              full_name: data.profile.full_name || '',
              country: data.profile.country || '',
              region: data.profile.region || '',
              farm_size: data.profile.farm_size || '',
              main_crops: Array.isArray(data.profile.main_crops) ? data.profile.main_crops.join(', ') : (data.profile.main_crops || ''),
              farming_experience: data.profile.farming_experience || '',
              farming_goals: data.profile.farming_goals || '',
            });
          } else {
            setIsFirstTime(true);
          }
        })
        .catch((err) => console.error(err))
        .finally(() => setDataLoading(false));
    }
  }, [authenticated, authLoading]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setSuccess(false);
    setError('');

    try {
      const res = await fetch('/api/profile', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData),
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to update profile');

      setSuccess(true);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  };

  if (authLoading || dataLoading) {
    return (
      <div className="min-h-screen flex flex-col bg-background">
        <Navbar />
        <div className="flex-1 flex items-center justify-center py-20">
          <div className="flex flex-col items-center gap-3">
            <Loader2 className="w-10 h-10 animate-spin text-agri-600" />
            <p className="text-sm text-slate-500 font-medium">Loading farmer profile...</p>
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
              <h1 className="text-3xl font-extrabold tracking-tight">Access Your Profile</h1>
              <p className="text-slate-600 dark:text-slate-300 text-sm max-w-lg mx-auto">
                Please log in or create an account to update your farmer profile and long-term context memory.
              </p>
            </div>

            <div className="flex flex-col sm:flex-row justify-center gap-4 pt-4">
              <button
                onClick={() => openAuthModal('Profile', '/profile')}
                className="px-6 py-3.5 rounded-2xl bg-agri-600 hover:bg-agri-700 text-white font-bold shadow-lg transition flex items-center justify-center gap-2 text-sm"
              >
                <LogIn className="w-4 h-4" /> Log In
              </button>
              <button
                onClick={() => openAuthModal('Profile', '/profile')}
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
      <main className="flex-1 max-w-3xl w-full mx-auto px-4 py-10">
        <div className="bg-background p-8 sm:p-10 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-xl space-y-6">
          <div className="flex items-center gap-4 pb-6 border-b border-slate-100 dark:border-slate-800">
            <div className="bg-agri-100 dark:bg-agri-950 p-3.5 rounded-2xl text-agri-600 shadow-sm">
              <User className="w-6 h-6" />
            </div>
            <div>
              <h1 className="text-2xl font-extrabold tracking-tight">Farmer Profile & Memory Context</h1>
              <p className="text-sm text-slate-500">AgriMem AI uses this profile as part of its persistent long-term memory.</p>
            </div>
          </div>

          {isFirstTime && !success && (
            <div className="p-4 rounded-2xl bg-agri-500/10 border border-agri-500/20 text-agri-700 dark:text-agri-300 text-sm">
              Welcome! Fill in your farm details below so AgriMem AI can give you personalized advice from day one.
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-6">
            {error && (
              <div className="p-4 rounded-2xl bg-red-500/10 border border-red-500/20 text-red-600 text-sm">
                {error}
              </div>
            )}

            {success && (
              <div className="p-4 rounded-2xl bg-agri-500/10 border border-agri-500/20 text-agri-700 dark:text-agri-300 text-sm flex items-center justify-between gap-3">
                <div className="flex items-center gap-2">
                  <CheckCircle2 className="w-5 h-5 text-agri-600 shrink-0" /> Farmer profile successfully updated and synchronized with CockroachDB!
                </div>
                <Link href="/dashboard" className="shrink-0 px-3 py-1.5 rounded-xl bg-agri-600 text-white text-xs font-bold flex items-center gap-1 hover:bg-agri-700 transition">
                  Dashboard <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-500 mb-1.5 uppercase tracking-wider">Full Name</label>
                <input
                  type="text"
                  required
                  value={formData.full_name}
                  onChange={(e) => setFormData({ ...formData, full_name: e.target.value })}
                  className="w-full px-4 py-3 rounded-2xl border border-slate-300 dark:border-slate-700 bg-background text-sm focus:ring-2 focus:ring-agri-600 outline-none transition"
                  placeholder="John Farmer"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-500 mb-1.5 uppercase tracking-wider">Country</label>
                <input
                  type="text"
                  required
                  value={formData.country}
                  onChange={(e) => setFormData({ ...formData, country: e.target.value })}
                  className="w-full px-4 py-3 rounded-2xl border border-slate-300 dark:border-slate-700 bg-background text-sm focus:ring-2 focus:ring-agri-600 outline-none transition"
                  placeholder="Rwanda"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-500 mb-1.5 uppercase tracking-wider">Region / Location</label>
                <input
                  type="text"
                  required
                  value={formData.region}
                  onChange={(e) => setFormData({ ...formData, region: e.target.value })}
                  className="w-full px-4 py-3 rounded-2xl border border-slate-300 dark:border-slate-700 bg-background text-sm focus:ring-2 focus:ring-agri-600 outline-none transition"
                  placeholder="Northern Province"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-500 mb-1.5 uppercase tracking-wider">Farm Size</label>
                <input
                  type="text"
                  required
                  value={formData.farm_size}
                  onChange={(e) => setFormData({ ...formData, farm_size: e.target.value })}
                  className="w-full px-4 py-3 rounded-2xl border border-slate-300 dark:border-slate-700 bg-background text-sm focus:ring-2 focus:ring-agri-600 outline-none transition"
                  placeholder="2 hectares"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-500 mb-1.5 uppercase tracking-wider">Main Crops (comma separated)</label>
              <input
                type="text"
                required
                value={formData.main_crops}
                onChange={(e) => setFormData({ ...formData, main_crops: e.target.value })}
                className="w-full px-4 py-3 rounded-2xl border border-slate-300 dark:border-slate-700 bg-background text-sm focus:ring-2 focus:ring-agri-600 outline-none transition"
                placeholder="Tomatoes, Maize, Beans"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-500 mb-1.5 uppercase tracking-wider">Farming Experience</label>
                <input
                  type="text"
                  value={formData.farming_experience}
                  onChange={(e) => setFormData({ ...formData, farming_experience: e.target.value })}
                  className="w-full px-4 py-3 rounded-2xl border border-slate-300 dark:border-slate-700 bg-background text-sm focus:ring-2 focus:ring-agri-600 outline-none transition"
                  placeholder="5 years"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-500 mb-1.5 uppercase tracking-wider">Farming Goals</label>
                <input
                  type="text"
                  value={formData.farming_goals}
                  onChange={(e) => setFormData({ ...formData, farming_goals: e.target.value })}
                  className="w-full px-4 py-3 rounded-2xl border border-slate-300 dark:border-slate-700 bg-background text-sm focus:ring-2 focus:ring-agri-600 outline-none transition"
                  placeholder="Increase tomato yield by 30%"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={saving}
              className="w-full py-3.5 rounded-2xl bg-agri-600 hover:bg-agri-700 text-white font-bold shadow-lg transition flex items-center justify-center gap-2 text-sm"
            >
              {saving ? <Loader2 className="w-5 h-5 animate-spin" /> : <><Save className="w-4 h-4" /> Save Profile & Context Memory</>}
            </button>
          </form>
        </div>
      </main>
    </div>
  );
}
