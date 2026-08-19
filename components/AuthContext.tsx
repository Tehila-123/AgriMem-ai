'use client';

import React, { createContext, useContext, useState, useEffect } from 'react';
import { useRouter, usePathname } from 'next/navigation';

interface User {
  id: string;
  email: string;
  name: string;
}

interface AuthContextType {
  user: User | null;
  loading: boolean;
  authenticated: boolean;
  isAuthModalOpen: boolean;
  targetPageName: string;
  targetPath: string;
  openAuthModal: (pageName?: string, path?: string) => void;
  closeAuthModal: () => void;
  checkAuthAndNavigate: (path: string, pageName: string) => boolean;
  refreshUser: () => Promise<void>;
  logout: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType>({
  user: null,
  loading: true,
  authenticated: false,
  isAuthModalOpen: false,
  targetPageName: '',
  targetPath: '',
  openAuthModal: () => {},
  closeAuthModal: () => {},
  checkAuthAndNavigate: () => false,
  refreshUser: async () => {},
  logout: async () => {},
});

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [authenticated, setAuthenticated] = useState(false);
  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);
  const [targetPageName, setTargetPageName] = useState('');
  const [targetPath, setTargetPath] = useState('');
  const router = useRouter();
  const pathname = usePathname();

  const refreshUser = async () => {
    try {
      const res = await fetch('/api/auth/me');
      const data = await res.json();
      if (data.authenticated && data.user) {
        setUser(data.user);
        setAuthenticated(true);
      } else {
        setUser(null);
        setAuthenticated(false);
      }
    } catch (err) {
      setUser(null);
      setAuthenticated(false);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    // Only fetch on initial mount, not on every route change
    refreshUser();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const openAuthModal = (pageName = 'this feature', path = '/dashboard') => {
    setTargetPageName(pageName);
    setTargetPath(path);
    setIsAuthModalOpen(true);
  };

  const closeAuthModal = () => {
    setIsAuthModalOpen(false);
  };

  const checkAuthAndNavigate = (path: string, pageName: string): boolean => {
    if (authenticated) {
      router.push(path);
      return true;
    } else {
      openAuthModal(pageName, path);
      return false;
    }
  };

  const logout = async () => {
    try {
      await fetch('/api/auth/logout', { method: 'POST' });
      setUser(null);
      setAuthenticated(false);
      router.push('/');
      router.refresh();
    } catch (err) {
      console.error('Logout error:', err);
    }
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        authenticated,
        isAuthModalOpen,
        targetPageName,
        targetPath,
        openAuthModal,
        closeAuthModal,
        checkAuthAndNavigate,
        refreshUser,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => useContext(AuthContext);
