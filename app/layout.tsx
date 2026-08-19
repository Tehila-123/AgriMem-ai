import type { Metadata } from 'next';
import './globals.css';
import { AuthProvider } from '@/components/AuthContext';
import AuthModal from '@/components/AuthModal';

export const metadata: Metadata = {
  title: 'AgriMem AI - Agentic Agricultural Memory',
  description: 'An intelligent agricultural agent that remembers, learns, and grows with every farmer, powered by CockroachDB and Amazon Bedrock.',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body className="bg-background text-foreground antialiased min-h-screen">
        <AuthProvider>
          {children}
          <AuthModal />
        </AuthProvider>
      </body>
    </html>
  );
}
