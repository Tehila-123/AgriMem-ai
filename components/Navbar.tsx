'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useAuth } from './AuthContext';
import { Sprout, MessageSquare, Database, User, Home, LogOut, LogIn, UserPlus, Menu, X, Lock } from 'lucide-react';

export default function Navbar() {
  const pathname = usePathname();
  const router = useRouter();
  const { authenticated, user, logout, openAuthModal } = useAuth();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const navItems = [
    { name: 'Dashboard', path: '/dashboard', icon: Home },
    { name: 'AI Chat', path: '/chat', icon: MessageSquare },
    { name: 'My Memory', path: '/memory', icon: Database },
    { name: 'Profile', path: '/profile', icon: User },
  ];

  const handleNavClick = (e: React.MouseEvent, path: string, name: string) => {
    e.preventDefault();
    setMobileMenuOpen(false);

    if (authenticated) {
      router.push(path);
    } else {
      openAuthModal(name, path);
    }
  };

  return (
    <header className="border-b border-agri-800/10 dark:border-agri-800/30 bg-background/90 backdrop-blur sticky top-0 z-40 transition-colors">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
        {/* Brand Logo */}
        <div className="flex items-center space-x-3">
          <Link href="/" className="flex items-center space-x-2.5 group">
            <div className="bg-agri-600 p-2 rounded-xl text-white shadow-md group-hover:scale-105 transition-transform">
              <Sprout className="w-5 h-5 sm:w-6 sm:h-6" />
            </div>
            <span className="font-extrabold text-lg sm:text-xl tracking-tight text-foreground">
              AgriMem <span className="text-agri-600">AI</span>
            </span>
          </Link>
        </div>

        {/* Desktop Navigation */}
        <nav className="hidden md:flex items-center space-x-1 lg:space-x-2">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = pathname === item.path;

            return (
              <a
                key={item.path}
                href={item.path}
                onClick={(e) => handleNavClick(e, item.path, item.name)}
                className={`px-3.5 py-2 rounded-xl text-sm font-semibold transition-all flex items-center gap-1.5 cursor-pointer ${
                  isActive
                    ? 'bg-agri-100 dark:bg-agri-950/80 text-agri-700 dark:text-agri-300 font-bold shadow-sm'
                    : 'text-slate-600 dark:text-slate-300 hover:text-agri-600 dark:hover:text-agri-400 hover:bg-slate-100 dark:hover:bg-slate-900/60'
                }`}
              >
                <Icon className="w-4 h-4" />
                <span>{item.name}</span>
                {!authenticated && (
                  <Lock className="w-3 h-3 text-slate-400 opacity-60 ml-0.5" />
                )}
              </a>
            );
          })}
        </nav>

        {/* Right CTA / Auth Status */}
        <div className="hidden md:flex items-center space-x-3">
          {authenticated ? (
            <div className="flex items-center space-x-3">
              <div className="flex items-center gap-2 px-3 py-1.5 rounded-full bg-agri-100 dark:bg-agri-950/60 border border-agri-200 dark:border-agri-800 text-xs font-semibold text-agri-800 dark:text-agri-200">
                <span className="w-2 h-2 rounded-full bg-agri-500 animate-pulse"></span>
                <span className="truncate max-w-[120px]">{user?.name || user?.email}</span>
              </div>
              <button
                onClick={logout}
                className="text-xs font-semibold px-3.5 py-2 rounded-xl border border-slate-300 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-900 text-slate-600 dark:text-slate-300 transition flex items-center gap-1.5"
              >
                <LogOut className="w-3.5 h-3.5" /> Log Out
              </button>
            </div>
          ) : (
            <>
              <Link
                href="/login"
                className="text-sm font-semibold px-4 py-2 rounded-xl border border-agri-600/30 text-agri-700 dark:text-agri-300 hover:bg-agri-50 dark:hover:bg-agri-950/40 transition flex items-center gap-1.5"
              >
                <LogIn className="w-4 h-4" /> Log In
              </Link>
              <Link
                href="/signup"
                className="text-sm font-bold px-5 py-2 rounded-xl bg-agri-600 text-white hover:bg-agri-700 shadow-md hover:shadow-lg transition flex items-center gap-1.5"
              >
                <UserPlus className="w-4 h-4" /> Get Started
              </Link>
            </>
          )}
        </div>

        {/* Mobile Hamburger Button */}
        <div className="md:hidden flex items-center space-x-2">
          <button
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="p-2 rounded-xl text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-900 transition"
            aria-label="Toggle Menu"
          >
            {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
          </button>
        </div>
      </div>

      {/* Mobile Dropdown Menu */}
      {mobileMenuOpen && (
        <div className="md:hidden border-b border-slate-200 dark:border-slate-800 bg-background/95 backdrop-blur px-4 pt-2 pb-6 space-y-2 animate-in slide-in-from-top-2">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = pathname === item.path;

            return (
              <a
                key={item.path}
                href={item.path}
                onClick={(e) => handleNavClick(e, item.path, item.name)}
                className={`w-full px-4 py-3 rounded-xl text-sm font-semibold transition flex items-center justify-between ${
                  isActive
                    ? 'bg-agri-100 dark:bg-agri-950 text-agri-700 dark:text-agri-300 font-bold'
                    : 'text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-900'
                }`}
              >
                <div className="flex items-center gap-2.5">
                  <Icon className="w-4 h-4 text-agri-600" />
                  <span>{item.name}</span>
                </div>
                {!authenticated && <Lock className="w-3.5 h-3.5 text-slate-400" />}
              </a>
            );
          })}

          <div className="pt-4 border-t border-slate-200 dark:border-slate-800 flex flex-col gap-2">
            {authenticated ? (
              <div className="space-y-2">
                <div className="px-4 py-2 text-xs font-semibold text-slate-500">
                  Signed in as <strong className="text-foreground">{user?.name || user?.email}</strong>
                </div>
                <button
                  onClick={() => { setMobileMenuOpen(false); logout(); }}
                  className="w-full py-2.5 px-4 rounded-xl border border-slate-300 dark:border-slate-700 text-sm font-semibold flex items-center justify-center gap-2"
                >
                  <LogOut className="w-4 h-4" /> Log Out
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-2 gap-2 pt-2">
                <Link
                  href="/login"
                  onClick={() => setMobileMenuOpen(false)}
                  className="py-2.5 rounded-xl border border-agri-600/30 text-agri-700 dark:text-agri-300 text-sm font-semibold text-center"
                >
                  Log In
                </Link>
                <Link
                  href="/signup"
                  onClick={() => setMobileMenuOpen(false)}
                  className="py-2.5 rounded-xl bg-agri-600 text-white text-sm font-bold text-center shadow"
                >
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
