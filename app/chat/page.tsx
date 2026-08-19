'use client';

import { useState, useEffect, useRef } from 'react';
import Navbar from '@/components/Navbar';
import { useAuth } from '@/components/AuthContext';
import { Send, Bot, User, Plus, MessageSquare, Loader2, Sparkles, Database, Lock, LogIn, UserPlus } from 'lucide-react';

interface Message {
  id?: string;
  role: 'user' | 'assistant';
  content: string;
  created_at?: string;
}

interface Conversation {
  id: string;
  title: string;
  created_at: string;
}

export default function ChatPage() {
  const { authenticated, loading: authLoading, openAuthModal } = useAuth();
  const [conversations, setConversations] = useState<Conversation[]>([]);
  const [activeConversationId, setActiveConversationId] = useState<string | null>(null);
  const [messages, setMessages] = useState<Message[]>([]);
  const [inputMessage, setInputMessage] = useState('');
  const [chatLoading, setChatLoading] = useState(false);
  const [sending, setSending] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!authLoading && !authenticated) {
      openAuthModal('AI Chat', '/chat');
      return;
    }

    if (authenticated) {
      fetchConversations();
    }
  }, [authenticated, authLoading]);

  useEffect(() => {
    if (activeConversationId && authenticated) {
      fetchMessages(activeConversationId);
    }
  }, [activeConversationId, authenticated]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, sending]);

  const fetchConversations = async () => {
    setChatLoading(true);
    try {
      const res = await fetch('/api/chat');
      const data = await res.json();
      if (res.ok) {
        setConversations(data.conversations || []);
        if (data.activeConversationId && !activeConversationId) {
          setActiveConversationId(data.activeConversationId);
          setMessages(data.messages || []);
        }
      }
    } catch (err) {
      console.error(err);
    } finally {
      setChatLoading(false);
    }
  };

  const fetchMessages = async (convId: string) => {
    try {
      const res = await fetch(`/api/chat?conversationId=${convId}`);
      const data = await res.json();
      if (res.ok) {
        setMessages(data.messages || []);
      }
    } catch (err) {
      console.error(err);
    }
  };

  const startNewConversation = () => {
    setActiveConversationId(null);
    setMessages([]);
  };

  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputMessage.trim() || sending) return;

    const userMsg = inputMessage.trim();
    setInputMessage('');
    setMessages((prev) => [...prev, { role: 'user', content: userMsg }]);
    setSending(true);

    try {
      const res = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ message: userMsg, conversationId: activeConversationId }),
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to send message');

      if (!activeConversationId && data.conversationId) {
        setActiveConversationId(data.conversationId);
        fetchConversations();
      }

      setMessages((prev) => [...prev, { role: 'assistant', content: data.response }]);
    } catch (err: any) {
      setMessages((prev) => [...prev, { role: 'assistant', content: `Error: ${err.message}` }]);
    } finally {
      setSending(false);
    }
  };

  if (authLoading) {
    return (
      <div className="min-h-screen flex flex-col bg-background">
        <Navbar />
        <div className="flex-1 flex items-center justify-center py-20">
          <div className="flex flex-col items-center gap-3">
            <Loader2 className="w-10 h-10 animate-spin text-agri-600" />
            <p className="text-sm text-slate-500 font-medium">Preparing AI Chat...</p>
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
              <h1 className="text-3xl font-extrabold tracking-tight">Access AgriMem AI Chat</h1>
              <p className="text-slate-600 dark:text-slate-300 text-sm max-w-lg mx-auto">
                Please log in or create an account to start talking with AgriMem AI. The AI agent retrieves your past conversations and farm details automatically.
              </p>
            </div>

            <div className="flex flex-col sm:flex-row justify-center gap-4 pt-4">
              <button
                onClick={() => openAuthModal('AI Chat', '/chat')}
                className="px-6 py-3.5 rounded-2xl bg-agri-600 hover:bg-agri-700 text-white font-bold shadow-lg transition flex items-center justify-center gap-2 text-sm"
              >
                <LogIn className="w-4 h-4" /> Log In
              </button>
              <button
                onClick={() => openAuthModal('AI Chat', '/chat')}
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
      <div className="flex-1 flex overflow-hidden">
        {/* Sidebar */}
        <aside className="w-80 border-r border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950/40 hidden md:flex flex-col">
          <div className="p-4 border-b border-slate-200 dark:border-slate-800">
            <button
              onClick={startNewConversation}
              className="w-full py-2.5 px-4 rounded-xl bg-agri-600 text-white font-bold shadow-sm hover:bg-agri-700 transition flex items-center justify-center gap-2 text-sm"
            >
              <Plus className="w-4 h-4" /> New AI Chat Session
            </button>
          </div>
          <div className="flex-1 overflow-y-auto p-4 space-y-2">
            <div className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-2 px-2 flex items-center gap-1.5">
              <Database className="w-3.5 h-3.5" /> Recent Sessions
            </div>
            {conversations.map((conv) => (
              <button
                key={conv.id}
                onClick={() => setActiveConversationId(conv.id)}
                className={`w-full text-left px-3.5 py-2.5 rounded-xl text-sm transition flex items-center gap-2.5 ${
                  activeConversationId === conv.id
                    ? 'bg-agri-100 dark:bg-agri-950/80 text-agri-700 dark:text-agri-300 font-bold border border-agri-200 dark:border-agri-800'
                    : 'hover:bg-slate-200/60 dark:hover:bg-slate-900/60 text-slate-600 dark:text-slate-400'
                }`}
              >
                <MessageSquare className="w-4 h-4 shrink-0" />
                <span className="truncate">{conv.title}</span>
              </button>
            ))}
          </div>
        </aside>

        {/* Chat Area */}
        <main className="flex-1 flex flex-col bg-background relative">
          {/* Header */}
          <div className="px-6 py-3.5 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between bg-background/80 backdrop-blur">
            <div className="flex items-center gap-3">
              <div className="bg-agri-600 p-2 rounded-xl text-white shadow-sm">
                <Sparkles className="w-4.5 h-4.5" />
              </div>
              <div>
                <h2 className="font-bold text-sm">AgriMem AI Agent</h2>
                <p className="text-xs text-slate-500">CockroachDB Vector Memory + Amazon Bedrock</p>
              </div>
            </div>
            <button
              onClick={startNewConversation}
              className="md:hidden p-2 rounded-xl border border-slate-300 dark:border-slate-700 text-xs font-semibold flex items-center gap-1"
            >
              <Plus className="w-4 h-4" /> New
            </button>
          </div>

          {/* Messages */}
          <div className="flex-1 overflow-y-auto p-6 space-y-6">
            {messages.length === 0 ? (
              <div className="h-full flex flex-col items-center justify-center text-center max-w-md mx-auto space-y-4 py-12">
                <div className="bg-agri-100 dark:bg-agri-950 p-4 rounded-3xl text-agri-600 shadow-sm">
                  <Bot className="w-10 h-10" />
                </div>
                <h3 className="text-lg font-bold">How can I help your farm today?</h3>
                <p className="text-sm text-slate-500 leading-relaxed">
                  Ask about crop diseases, request seasonal farming plans, or test my memory by asking what crops you grow or what issues you had last week.
                </p>
              </div>
            ) : (
              messages.map((msg, idx) => (
                <div
                  key={idx}
                  className={`flex items-start gap-3 max-w-3xl ${
                    msg.role === 'user' ? 'ml-auto flex-row-reverse' : ''
                  }`}
                >
                  <div
                    className={`w-8 h-8 rounded-xl flex items-center justify-center shrink-0 shadow-sm ${
                      msg.role === 'user' ? 'bg-agri-600 text-white' : 'bg-slate-200 dark:bg-slate-800 text-agri-600'
                    }`}
                  >
                    {msg.role === 'user' ? <User className="w-4 h-4" /> : <Bot className="w-4 h-4" />}
                  </div>
                  <div
                    className={`p-4 rounded-2xl text-sm leading-relaxed ${
                      msg.role === 'user'
                        ? 'bg-agri-600 text-white rounded-tr-none shadow-md'
                        : 'bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-tl-none shadow-sm'
                    }`}
                  >
                    {msg.content}
                  </div>
                </div>
              ))
            )}

            {sending && (
              <div className="flex items-start gap-3 max-w-3xl">
                <div className="w-8 h-8 rounded-xl bg-slate-200 dark:bg-slate-800 text-agri-600 flex items-center justify-center">
                  <Bot className="w-4 h-4" />
                </div>
                <div className="p-4 rounded-2xl bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 flex items-center gap-2 text-sm text-slate-500">
                  <Loader2 className="w-4 h-4 animate-spin text-agri-600" /> Searching vector memory & consulting Amazon Bedrock...
                </div>
              </div>
            )}
            <div ref={messagesEndRef} />
          </div>

          {/* Input Box */}
          <div className="p-4 border-t border-slate-200 dark:border-slate-800 bg-background">
            <form onSubmit={handleSendMessage} className="max-w-4xl mx-auto flex gap-2">
              <input
                type="text"
                value={inputMessage}
                onChange={(e) => setInputMessage(e.target.value)}
                placeholder="Ask about crops, pests, farming plans, or previous conversations..."
                className="flex-1 px-4 py-3 rounded-xl border border-slate-300 dark:border-slate-700 bg-background text-sm focus:ring-2 focus:ring-agri-600 outline-none transition"
              />
              <button
                type="submit"
                disabled={sending || !inputMessage.trim()}
                className="px-6 py-3 rounded-xl bg-agri-600 hover:bg-agri-700 disabled:opacity-50 text-white font-bold shadow-md transition flex items-center gap-2 text-sm"
              >
                <Send className="w-4 h-4" /> Send
              </button>
            </form>
          </div>
        </main>
      </div>
    </div>
  );
}
