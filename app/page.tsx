import Link from 'next/link';
import Navbar from '@/components/Navbar';
import { Sprout, Brain, Database, CloudRain, ShieldCheck, ArrowRight, CheckCircle2 } from 'lucide-react';

export default function LandingPage() {
  return (
    <div className="min-h-screen flex flex-col bg-background selection:bg-agri-500 selection:text-white">
      <Navbar />

      {/* Hero Section with Beautiful Glow & Animations */}
      <section className="relative overflow-hidden py-24 lg:py-36">
        <div className="absolute inset-0 bg-gradient-to-b from-agri-50/60 via-transparent to-transparent dark:from-agri-950/30 pointer-events-none -z-10" />
        <div className="absolute top-1/4 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-agri-500/10 dark:bg-agri-500/5 rounded-full blur-3xl pointer-events-none -z-10" />

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          <div className="text-center max-w-4xl mx-auto space-y-8">
            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-agri-100 dark:bg-agri-950/80 text-agri-700 dark:text-agri-300 text-xs font-bold uppercase tracking-wider shadow-sm border border-agri-200 dark:border-agri-800 animate-fade-in">
              <Sprout className="w-4 h-4 text-agri-600 animate-bounce" /> CockroachDB × AWS Hackathon: Build with Agentic Memory
            </div>

            <h1 className="text-4xl sm:text-6xl lg:text-7xl font-black tracking-tight text-foreground leading-[1.1]">
              An intelligent agricultural agent that <span className="bg-gradient-to-r from-agri-600 to-emerald-500 bg-clip-text text-transparent">remembers, learns, and grows</span> with every farmer.
            </h1>

            <p className="text-lg sm:text-xl text-slate-600 dark:text-slate-300 max-w-2xl mx-auto leading-relaxed">
              Unlike normal chatbots, AgriMem AI stores long-term farm profile facts, historical pest issues, and semantic vector memories in CockroachDB, powered by Amazon Bedrock.
            </p>

            <div className="flex flex-col sm:flex-row justify-center gap-4 pt-4">
              <Link
                href="/signup"
                prefetch={true}
                className="group inline-flex items-center justify-center px-8 py-4 rounded-2xl bg-gradient-to-r from-agri-600 to-emerald-600 text-white font-bold shadow-xl shadow-agri-600/25 hover:shadow-agri-600/40 hover:scale-[1.02] active:scale-[0.98] transition-all duration-300 gap-3 text-base"
              >
                Start Growing with AI <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
              </Link>
              <Link
                href="/chat"
                prefetch={true}
                className="inline-flex items-center justify-center px-8 py-4 rounded-2xl border-2 border-slate-200 dark:border-slate-800 font-bold hover:bg-slate-100 dark:hover:bg-slate-900/80 hover:border-agri-600/50 transition-all duration-300 text-base shadow-sm"
              >
                Try AI Chat Demo
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* How Agentic Memory Works */}
      <section className="py-24 bg-gradient-to-b from-slate-50/50 via-white to-slate-50/50 dark:from-slate-950/40 dark:via-background dark:to-slate-950/40 border-y border-slate-200/80 dark:border-slate-800/80 relative">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-3xl mx-auto mb-16 space-y-4">
            <h2 className="text-3xl sm:text-4xl font-extrabold tracking-tight">How Agentic Memory Works</h2>
            <p className="text-slate-600 dark:text-slate-400 text-base">
              Every chat, crop update, and pest report is embedded and indexed in CockroachDB for instant semantic retrieval.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div className="group bg-background p-8 rounded-3xl border border-slate-200/80 dark:border-slate-800 shadow-lg shadow-slate-200/50 dark:shadow-none hover:border-agri-500/50 transition-all duration-300 hover:-translate-y-1">
              <div className="bg-gradient-to-br from-agri-100 to-emerald-200 dark:from-agri-950 dark:to-agri-900 p-4 rounded-2xl w-fit text-agri-600 mb-6 shadow-inner group-hover:scale-110 transition-transform">
                <Database className="w-7 h-7" />
              </div>
              <h3 className="text-xl font-bold mb-3">1. CockroachDB Vector Indexing</h3>
              <p className="text-slate-600 dark:text-slate-400 text-sm leading-relaxed">
                Stores farmer profiles, conversations, and long-term memory embeddings with high-performance HNSW vector indices for lightning-fast semantic search.
              </p>
            </div>

            <div className="group bg-background p-8 rounded-3xl border border-slate-200/80 dark:border-slate-800 shadow-lg shadow-slate-200/50 dark:shadow-none hover:border-agri-500/50 transition-all duration-300 hover:-translate-y-1">
              <div className="bg-gradient-to-br from-agri-100 to-emerald-200 dark:from-agri-950 dark:to-agri-900 p-4 rounded-2xl w-fit text-agri-600 mb-6 shadow-inner group-hover:scale-110 transition-transform">
                <Brain className="w-7 h-7" />
              </div>
              <h3 className="text-xl font-bold mb-3">2. Semantic Memory Retrieval</h3>
              <p className="text-slate-600 dark:text-slate-400 text-sm leading-relaxed">
                When you ask a question like "I'm seeing small insects on my tomato plants again", the system retrieves past pest and aphid issues from weeks or months ago.
              </p>
            </div>

            <div className="group bg-background p-8 rounded-3xl border border-slate-200/80 dark:border-slate-800 shadow-lg shadow-slate-200/50 dark:shadow-none hover:border-agri-500/50 transition-all duration-300 hover:-translate-y-1">
              <div className="bg-gradient-to-br from-agri-100 to-emerald-200 dark:from-agri-950 dark:to-agri-900 p-4 rounded-2xl w-fit text-agri-600 mb-6 shadow-inner group-hover:scale-110 transition-transform">
                <CloudRain className="w-7 h-7" />
              </div>
              <h3 className="text-xl font-bold mb-3">3. Amazon Bedrock Intelligence</h3>
              <p className="text-slate-600 dark:text-slate-400 text-sm leading-relaxed">
                Combines your farmer profile and retrieved memories into context for Amazon Bedrock (Claude 3) to generate hyper-personalized agricultural advice.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Core Features */}
      <section className="py-24">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-16 items-center">
            <div className="space-y-8">
              <div className="space-y-4">
                <span className="text-xs font-bold uppercase tracking-wider text-agri-600 bg-agri-100 dark:bg-agri-950 px-3.5 py-1.5 rounded-full">
                  Production-Grade Agentic Memory
                </span>
                <h2 className="text-3xl sm:text-4xl font-extrabold tracking-tight">
                  Designed for Farmers & Agricultural Entrepreneurs
                </h2>
              </div>
              <div className="space-y-6">
                <div className="flex items-start gap-4">
                  <div className="bg-agri-100 dark:bg-agri-950 p-2 rounded-xl text-agri-600 shrink-0 mt-1">
                    <CheckCircle2 className="w-6 h-6" />
                  </div>
                  <div>
                    <h4 className="font-bold text-base mb-1">Persistent Farmer Profile</h4>
                    <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed">Remembers your farm size, location, country, and main crops across all sessions automatically.</p>
                  </div>
                </div>
                <div className="flex items-start gap-4">
                  <div className="bg-agri-100 dark:bg-agri-950 p-2 rounded-xl text-agri-600 shrink-0 mt-1">
                    <CheckCircle2 className="w-6 h-6" />
                  </div>
                  <div>
                    <h4 className="font-bold text-base mb-1">Full Memory Transparency & Control</h4>
                    <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed">View, edit, and delete memories in your "My Memory" dashboard anytime with full ownership.</p>
                  </div>
                </div>
                <div className="flex items-start gap-4">
                  <div className="bg-agri-100 dark:bg-agri-950 p-2 rounded-xl text-agri-600 shrink-0 mt-1">
                    <CheckCircle2 className="w-6 h-6" />
                  </div>
                  <div>
                    <h4 className="font-bold text-base mb-1">Secure Multi-Tenant Isolation</h4>
                    <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed">Every farmer's data and long-term memory embeddings are strictly isolated with enterprise-grade security.</p>
                  </div>
                </div>
              </div>
            </div>

            <div className="relative">
              <div className="absolute inset-0 bg-gradient-to-r from-agri-500/20 to-emerald-500/20 rounded-3xl blur-2xl -z-10" />
              <div className="bg-background p-8 rounded-3xl shadow-2xl border border-slate-200 dark:border-slate-800 space-y-6">
                <div className="flex items-center justify-between border-b border-slate-200 dark:border-slate-800 pb-4">
                  <div className="flex items-center gap-2">
                    <div className="w-3 h-3 rounded-full bg-red-500"></div>
                    <div className="w-3 h-3 rounded-full bg-yellow-500"></div>
                    <div className="w-3 h-3 rounded-full bg-green-500"></div>
                  </div>
                  <span className="text-xs text-slate-400 font-mono">AgriMem AI Semantic Memory Test</span>
                </div>
                <div className="space-y-4 text-sm">
                  <div className="bg-slate-100 dark:bg-slate-900 p-4 rounded-2xl border border-slate-200 dark:border-slate-800">
                    <p className="text-xs font-semibold text-slate-400 uppercase mb-1">Farmer (New Wording)</p>
                    <p className="font-medium">"I'm seeing small insects on my tomato plants again."</p>
                  </div>
                  <div className="bg-agri-50 dark:bg-agri-950/60 p-4 rounded-2xl border border-agri-200 dark:border-agri-800">
                    <p className="text-xs font-semibold text-agri-600 uppercase mb-1">AgriMem AI (Retrieved Memory)</p>
                    <p className="font-medium text-agri-900 dark:text-agri-200">"Based on your previous farming history, you mentioned that your tomatoes previously had an aphid infestation. The small insects you're seeing could potentially be related..."</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="mt-auto border-t border-slate-200 dark:border-slate-800 py-10 bg-slate-50 dark:bg-slate-950/50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-center justify-between text-sm text-slate-500">
          <p>© 2026 AgriMem AI. Built for CockroachDB × AWS Hackathon.</p>
          <div className="flex space-x-6 mt-4 sm:mt-0 font-medium">
            <Link href="/chat" className="hover:text-agri-600 transition">AI Chat</Link>
            <Link href="/memory" className="hover:text-agri-600 transition">Memory Dashboard</Link>
            <Link href="/profile" className="hover:text-agri-600 transition">Profile</Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
