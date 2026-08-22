'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useAuth } from './AuthContext';
import {
  Sprout, Sparkles, BookOpen, LayoutDashboard, User,
  LogOut, LogIn, UserPlus, Menu, X, Plus, Lock,
} from 'lucide-react';

export default function Navbar() {
  const pathname = usePathname();
  const router = useRouter();
  const { authenticated, user, logout, openAuthModal } = useAuth();
  const [mobileOpen, setMobileOpen] = useState(false);

  const navItems = [
    { name: 'Dashboard', path: '/dashboard', icon: LayoutDashboard },
    { name: 'Memories', path: '/memories', icon: BookOpen },
    { name: 'Ask AI', path: '/ask', icon: Sparkles },
    { name: 'Profile', path: '/profile', icon: User },
  ];

  const handleNavClick = (e: React.MouseEvent, path: string, name: string) => {
    e.preventDefault();
    setMobileOpen(false);
    if (authenticated) {
      router.push(path);
    } else {
      openAuthModal(name, path);
    }
  };

  return (
    <header className="sticky top-0 z-40 bg-background/90 backdrop-blur border-b border-slate-200/80 dark:border-slate-800/80 transition-colors">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">

        {/* Brand */}
        <Link href="/" className="flex items-center gap-2.5 group shrink-0">
          <div className="bg-agri-600 p-2 rounded-xl text-white shadow-md group-hover:scale-105 transition-transform">
            <Sprout className="w-5 h-5" />
          </div>
          <span className="font-extrabold text-lg tracking-tight">
            AgriMem <span className="text-agri-600">AI</span>
          </span>
        </Link>

        {/* Desktop Nav */}
        <nav className="hidden md:flex items-center gap-1">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = pathname === item.path || pathname.startsWith(item.path + '/');
            return (
              <a key={item.path} href={item.path}
                onClick={(e) => handleNavClick(e, item.path, item.name)}
                className={`px-3.5 py-2 rounded-xl text-sm font-semibold transition-all flex items-center gap-1.5 cursor-pointer ${
                  isActive
                    ? 'bg-agri-100 dark:bg-agri-950/80 text-agri-700 dark:text-agri-300 font-bold'
                    : 'text-slate-600 dark:text-slate-300 hover:text-agri-600 hover:bg-slate-100 dark:hover:bg-slate-900/60'
                }`}>
                <Icon className="w-4 h-4" />
                {item.name}
                {!authenticated && item.name !== 'Ask AI' && (
                  <Lock className="w-3 h-3 text-slate-400 opacity-50" />
                )}
              </a>
            );
          })}
        </nav>

        {/* Desktop Right */}
        <div className="hidden md:flex items-center gap-2 shrink-0">
          {authenticated ? (
            <>
              <Link href="/memories/add"
                className="px-3.5 py-2 rounded-xl bg-agri-600 hover:bg-agri-700 text-white text-sm font-bold shadow transition flex items-center gap-1.5">
                <Plus className="w-4 h-4" /> Add Memory
              </Link>
              <div className="flex items-center gap-2 px-3 py-1.5 rounded-full bg-agri-50 dark:bg-agri-950/60 border border-agri-200 dark:border-agri-800 text-xs font-semibold text-agri-800 dark:text-agri-200">
                <span className="w-2 h-2 rounded-full bg-agri-500 animate-pulse" />
                <span className="truncate max-w-[100px]">{user?.name || user?.email}</span>
              </div>
              <button onClick={logout}
                className="p-2 rounded-xl border border-slate-200 dark:border-slate-700 text-slate-500 hover:text-red-600 hover:border-red-300 transition"
                title="Log out">
                <LogOut className="w-4 h-4" />
              </button>
            </>
          ) : (
            <>
              <Link href="/login"
                className="px-4 py-2 rounded-xl border border-agri-200 dark:border-agri-700 text-agri-700 dark:text-agri-300 text-sm font-semibold hover:bg-agri-50 dark:hover:bg-agri-950/40 transition flex items-center gap-1.5">
                <LogIn className="w-4 h-4" /> Log In
              </Link>
              <Link href="/signup"
                className="px-4 py-2 rounded-xl bg-agri-600 text-white text-sm font-bold hover:bg-agri-700 shadow transition flex items-center gap-1.5">
                <UserPlus className="w-4 h-4" /> Get Started
              </Link>
            </>
          )}
        </div>

        {/* Mobile Hamburger */}
        <button onClick={() => setMobileOpen(!mobileOpen)}
          className="md:hidden p-2 rounded-xl text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-900 transition"
          aria-label="Toggle menu">
          {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
        </button>
      </div>

      {/* Mobile Menu */}
      {mobileOpen && (
        <div className="md:hidden border-b border-slate-200 dark:border-slate-800 bg-background/95 backdrop-blur px-4 pt-2 pb-5 space-y-1">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = pathname === item.path || pathname.startsWith(item.path + '/');
            return (
              <a key={item.path} href={item.path}
                onClick={(e) => handleNavClick(e, item.path, item.name)}
                className={`flex items-center justify-between px-4 py-3 rounded-xl text-sm font-semibold transition ${
                  isActive ? 'bg-agri-100 dark:bg-agri-950 text-agri-700 dark:text-agri-300' : 'text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-900'
                }`}>
                <div className="flex items-center gap-2.5">
                  <Icon className="w-4 h-4 text-agri-600" />
                  {item.name}
                </div>
                {!authenticated && <Lock className="w-3.5 h-3.5 text-slate-400" />}
              </a>
            );
          })}

          <div className="pt-3 border-t border-slate-200 dark:border-slate-800 space-y-2">
            {authenticated ? (
              <>
                <Link href="/memories/add" onClick={() => setMobileOpen(false)}
                  className="w-full py-2.5 px-4 rounded-xl bg-agri-600 text-white text-sm font-bold flex items-center justify-center gap-2">
                  <Plus className="w-4 h-4" /> Add Memory
                </Link>
                <button onClick={() => { setMobileOpen(false); logout(); }}
                  className="w-full py-2.5 px-4 rounded-xl border border-slate-200 dark:border-slate-700 text-sm font-semibold flex items-center justify-center gap-2">
                  <LogOut className="w-4 h-4" /> Log Out
                </button>
              </>
            ) : (
              <div className="grid grid-cols-2 gap-2">
                <Link href="/login" onClick={() => setMobileOpen(false)}
                  className="py-2.5 rounded-xl border border-agri-200 dark:border-agri-700 text-agri-700 dark:text-agri-300 text-sm font-semibold text-center">
                  Log In
                </Link>
                <Link href="/signup" onClick={() => setMobileOpen(false)}
                  className="py-2.5 rounded-xl bg-agri-600 text-white text-sm font-bold text-center shadow">
                  Get Started
                </Link>
              </div>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
