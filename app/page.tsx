import Link from 'next/link';
import Navbar from '@/components/Navbar';
import { Sprout, Brain, BookOpen, ArrowRight, CheckCircle2, Sparkles, Clock, TrendingUp } from 'lucide-react';

export default function LandingPage() {
  return (
    <div className="min-h-screen flex flex-col bg-background">
      <Navbar />

      {/* Hero */}
      <section className="relative overflow-hidden py-24 lg:py-36">
        <div className="absolute inset-0 bg-gradient-to-b from-agri-50/70 via-transparent to-transparent dark:from-agri-950/30 pointer-events-none -z-10" />
        <div className="absolute top-1/3 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[700px] h-[400px] bg-agri-400/10 rounded-full blur-3xl -z-10" />

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-4xl mx-auto space-y-8">
            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-agri-100 dark:bg-agri-950/80 text-agri-700 dark:text-agri-300 text-xs font-bold uppercase tracking-wider border border-agri-200 dark:border-agri-800">
              <Sprout className="w-4 h-4 animate-bounce" /> Your Farm Remembers — So You Make Better Decisions
            </div>

            <h1 className="text-4xl sm:text-6xl lg:text-7xl font-black tracking-tight leading-[1.08]">
              Turn farming experiences into{' '}
              <span className="bg-gradient-to-r from-agri-600 to-emerald-500 bg-clip-text text-transparent">
                searchable memory
              </span>
            </h1>

            <p className="text-lg sm:text-xl text-slate-600 dark:text-slate-300 max-w-2xl mx-auto leading-relaxed">
              AgriMem AI captures your farming events, organizes them with AI, and lets you ask questions like:
              <em className="text-agri-700 dark:text-agri-300"> "Have I had this problem before? What worked?"</em>
            </p>

            <div className="flex flex-col sm:flex-row justify-center gap-4 pt-2">
              <Link href="/signup"
                className="group inline-flex items-center justify-center px-8 py-4 rounded-2xl bg-gradient-to-r from-agri-600 to-emerald-600 text-white font-bold shadow-xl shadow-agri-600/25 hover:shadow-agri-600/40 hover:scale-[1.02] active:scale-[0.98] transition-all gap-3 text-base">
                Start Recording Memories <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
              </Link>
              <Link href="/login"
                className="inline-flex items-center justify-center px-8 py-4 rounded-2xl border-2 border-slate-200 dark:border-slate-700 font-bold hover:bg-slate-100 dark:hover:bg-slate-900 hover:border-agri-400 transition text-base">
                Log In
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Core Flow */}
      <section className="py-20 bg-slate-50/60 dark:bg-slate-950/40 border-y border-slate-200/80 dark:border-slate-800/80">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-14">
            <h2 className="text-3xl sm:text-4xl font-extrabold tracking-tight">Capture → Organize → Remember → Retrieve → Learn</h2>
            <p className="text-slate-500 mt-3 max-w-xl mx-auto">Every farming experience becomes structured memory that the AI can search and reason about.</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {[
              {
                icon: <BookOpen className="w-7 h-7" />,
                title: '1. Record a Farm Event',
                desc: 'Describe what happened — yellow leaves, a pest, poor growth. Include the crop, date, and location. Takes under a minute.',
                color: 'from-agri-100 to-emerald-100 dark:from-agri-950 dark:to-agri-900',
              },
              {
                icon: <Brain className="w-7 h-7" />,
                title: '2. AI Organizes It',
                desc: 'AgriMem AI categorizes the event, generates a summary, and creates searchable tags automatically.',
                color: 'from-blue-100 to-indigo-100 dark:from-blue-950 dark:to-indigo-950',
              },
              {
                icon: <Sparkles className="w-7 h-7" />,
                title: '3. Ask & Retrieve',
                desc: '"Have I seen this before?" — AI searches your actual records and answers based on what really happened on your farm.',
                color: 'from-purple-100 to-pink-100 dark:from-purple-950 dark:to-pink-950',
              },
            ].map((step) => (
              <div key={step.title} className="group bg-background p-8 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-md hover:border-agri-400 hover:shadow-lg transition hover:-translate-y-1">
                <div className={`bg-gradient-to-br ${step.color} p-4 rounded-2xl w-fit text-agri-600 mb-6 shadow-inner group-hover:scale-105 transition-transform`}>
                  {step.icon}
                </div>
                <h3 className="text-lg font-bold mb-3">{step.title}</h3>
                <p className="text-slate-600 dark:text-slate-400 text-sm leading-relaxed">{step.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Demo Conversation */}
      <section className="py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-16 items-center">
            <div className="space-y-6">
              <span className="text-xs font-bold uppercase tracking-wider text-agri-600 bg-agri-100 dark:bg-agri-950 px-3.5 py-1.5 rounded-full">
                The Key Demo Moment
              </span>
              <h2 className="text-3xl sm:text-4xl font-extrabold tracking-tight">
                AI that says <em>"I remember what happened on your farm"</em>
              </h2>
              <div className="space-y-4">
                {[
                  { icon: <CheckCircle2 className="w-5 h-5 text-agri-600" />, text: 'Searches YOUR recorded farm history, not the internet' },
                  { icon: <CheckCircle2 className="w-5 h-5 text-agri-600" />, text: 'Tracks the full journey: Problem → Action → Outcome' },
                  { icon: <CheckCircle2 className="w-5 h-5 text-agri-600" />, text: 'Identifies patterns across past events' },
                  { icon: <CheckCircle2 className="w-5 h-5 text-agri-600" />, text: 'Clearly says when no relevant record exists' },
                ].map((item) => (
                  <div key={item.text} className="flex items-start gap-3">
                    <div className="bg-agri-100 dark:bg-agri-950 p-1.5 rounded-lg shrink-0 mt-0.5">{item.icon}</div>
                    <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed">{item.text}</p>
                  </div>
                ))}
              </div>
            </div>

            {/* Chat demo card */}
            <div className="relative">
              <div className="absolute inset-0 bg-gradient-to-r from-agri-400/20 to-emerald-400/20 rounded-3xl blur-2xl -z-10" />
              <div className="bg-background rounded-3xl shadow-2xl border border-slate-200 dark:border-slate-800 overflow-hidden">
                <div className="flex items-center gap-2 px-5 py-3.5 border-b border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950/60">
                  <div className="w-2.5 h-2.5 rounded-full bg-red-500" />
                  <div className="w-2.5 h-2.5 rounded-full bg-yellow-500" />
                  <div className="w-2.5 h-2.5 rounded-full bg-green-500" />
                  <span className="text-xs text-slate-400 font-mono ml-2">Ask AgriMem AI</span>
                </div>
                <div className="p-6 space-y-4 text-sm">
                  <div className="bg-agri-600 text-white px-4 py-3 rounded-2xl rounded-tr-none ml-8">
                    "What happened the last time my tomato leaves turned yellow?"
                  </div>
                  <div className="bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 px-4 py-3 rounded-2xl rounded-tl-none mr-8">
                    <div className="flex items-center gap-1.5 text-agri-600 text-xs font-bold mb-2">
                      <Sparkles className="w-3.5 h-3.5" /> AgriMem AI — from your farm records
                    </div>
                    <p className="text-slate-700 dark:text-slate-300 leading-relaxed">
                      I found a similar record from <strong>August 20, 2026</strong>. You recorded yellow leaves on your tomato plants. You applied fertilizer (NPK 20-10-10), and after 7 days you reported that the plants <strong>improved</strong>.
                    </p>
                  </div>
                  <div className="px-4 py-2.5 rounded-xl bg-agri-50 dark:bg-agri-950/40 border border-agri-200 dark:border-agri-800 text-xs text-agri-600 font-medium flex items-center gap-1.5">
                    <BookOpen className="w-3.5 h-3.5" /> Based on: Tomato Memory — August 20, 2026
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Feature highlights */}
      <section className="py-20 bg-gradient-to-b from-agri-600 to-agri-800 text-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center space-y-12">
          <h2 className="text-3xl sm:text-4xl font-extrabold tracking-tight">Everything a farmer needs to remember</h2>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
            {[
              { icon: '📋', label: 'Farm Memory Timeline', desc: 'Visual history of every event' },
              { icon: '🤖', label: 'AI Auto-Categorization', desc: 'Organized the moment you save' },
              { icon: '🔍', label: 'Semantic Search', desc: 'Find memories by meaning, not keywords' },
              { icon: '📈', label: 'Pattern Recognition', desc: 'Learn from past outcomes' },
            ].map((f) => (
              <div key={f.label} className="bg-white/10 backdrop-blur rounded-2xl p-6 border border-white/20">
                <div className="text-3xl mb-3">{f.icon}</div>
                <h4 className="font-bold text-sm mb-1">{f.label}</h4>
                <p className="text-agri-200 text-xs">{f.desc}</p>
              </div>
            ))}
          </div>
          <Link href="/signup"
            className="inline-flex items-center gap-2 px-8 py-4 rounded-2xl bg-white text-agri-900 font-extrabold shadow-xl hover:bg-agri-50 transition text-base">
            Get Started — It&apos;s Free <ArrowRight className="w-5 h-5" />
          </Link>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-slate-200 dark:border-slate-800 py-8 bg-slate-50 dark:bg-slate-950/50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-center justify-between text-sm text-slate-500 gap-4">
          <div className="flex items-center gap-2">
            <Sprout className="w-4 h-4 text-agri-600" />
            <span>© 2026 AgriMem AI — Your farm remembers, so you can make better decisions.</span>
          </div>
          <div className="flex gap-6 font-medium">
            <Link href="/dashboard" className="hover:text-agri-600 transition">Dashboard</Link>
            <Link href="/memories" className="hover:text-agri-600 transition">Timeline</Link>
            <Link href="/ask" className="hover:text-agri-600 transition">Ask AI</Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
