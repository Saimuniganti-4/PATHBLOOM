import { useRef, useState, type FormEvent } from 'react';
import {
  AlertCircle,
  Loader2,
  RefreshCw,
  Send,
  Trash2,
} from 'lucide-react';
import { CAREER_BY_ID } from '../data/careers';
import type { MentorMessage, NavSection, StudentProfile } from '../types/pathbloom';
import { ResilientImage } from './ResilientImage';

interface MentorViewProps {
  profile: StudentProfile;
  selectedCareerId: string;
  history: MentorMessage[];
  onUpdateHistory: (messages: MentorMessage[]) => void;
  onNavigate: (section: NavSection) => void;
}

const STARTER_QUESTIONS = [
  'Which career paths match my interests?',
  'What should I learn first?',
  'How do I prepare for internships?',
  'Which skills are important for AI engineering?',
  'Can I enter cybersecurity as a beginner?',
  'What projects should I build?',
  'How do I prepare for interviews?',
];

export function MentorView({
  profile,
  selectedCareerId,
  history,
  onUpdateHistory,
  onNavigate,
}: MentorViewProps) {
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [errorState, setErrorState] = useState<{
    message: string;
    lastQuestion: string;
    retryable: boolean;
  } | null>(null);

  const listEndRef = useRef<HTMLDivElement | null>(null);
  const activeCareer = CAREER_BY_ID[selectedCareerId];

  const sendMessage = async (questionText: string, appendUserMessage = true) => {
    const clean = questionText.trim();
    if (!clean || loading) return;

    setErrorState(null);
    setLoading(true);

    const updatedHistory: MentorMessage[] = appendUserMessage
      ? [
          ...history,
          {
            id: `msg-${Date.now()}-u`,
            role: 'user',
            text: clean,
            timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
          },
        ]
      : history;

    if (appendUserMessage) {
      onUpdateHistory(updatedHistory);
      setInput('');
    }

    try {
      const controller = new AbortController();
      const timeout = setTimeout(() => controller.abort(), 25000);

      const response = await fetch('/api/ai/mentor', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        signal: controller.signal,
        body: JSON.stringify({
          message: clean,
          history: updatedHistory.slice(0, -1).map((m) => ({ role: m.role, text: m.text })),
          profile,
          activeCareer: activeCareer?.title || '',
        }),
      });

      clearTimeout(timeout);
      const data = (await response.json().catch(() => ({}))) as {
        reply?: string;
        error?: string;
        retryable?: boolean;
      };

      if (!response.ok || !data.reply) {
        setErrorState({
          message:
            data.error ||
            'Bloom could not reply right now. Your question is still saved—click Retry or browse our guides below.',
          lastQuestion: clean,
          retryable: data.retryable !== false,
        });
        return;
      }

      const nextHistory: MentorMessage[] = [
        ...updatedHistory,
        {
          id: `msg-${Date.now()}-m`,
          role: 'model',
          text: data.reply,
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        },
      ];
      onUpdateHistory(nextHistory);
      setTimeout(() => listEndRef.current?.scrollIntoView({ behavior: 'smooth' }), 60);
    } catch (err) {
      const isAbort = err instanceof Error && err.name === 'AbortError';
      setErrorState({
        message: isAbort
          ? 'The reply took a bit too long. Please click Retry to try again.'
          : 'Network connection interrupted. Your message is safe—please check your internet and click Retry.',
        lastQuestion: clean,
        retryable: true,
      });
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!input.trim()) {
      setErrorState({
        message: 'Please type a question first before pressing Send.',
        lastQuestion: '',
        retryable: false,
      });
      return;
    }
    void sendMessage(input, true);
  };

  return (
    <div className="mx-auto max-w-5xl space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div className="flex items-center gap-3.5">
          <ResilientImage
            src="/src/assets/images/mentor_avatar_bloom_1796277414061.jpg"
            alt="Bloom AI Career Mentor emblem"
            className="h-12 w-12 rounded-xl object-cover shrink-0"
          />
          <div>
            <h1 className="font-display text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl dark:text-white">
              Bloom — AI Career Mentor
            </h1>
            <p className="text-sm text-slate-600 dark:text-slate-300">
              Ask career, skill, project, or interview questions in plain English. Advice adapts to {profile.name}’s profile.
            </p>
          </div>
        </div>

        {history.length > 0 && (
          <button
            type="button"
            onClick={() => {
              onUpdateHistory([]);
              setErrorState(null);
            }}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300"
          >
            <Trash2 className="h-3.5 w-3.5" />
            New Conversation
          </button>
        )}
      </div>

      {/* Starter Prompt Buttons */}
      <section className="rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
        <p className="text-xs font-semibold text-slate-600 dark:text-slate-400">
          Popular questions to ask Bloom:
        </p>
        <div className="mt-2.5 flex flex-wrap gap-2">
          {STARTER_QUESTIONS.map((q) => (
            <button
              key={q}
              type="button"
              disabled={loading}
              onClick={() => void sendMessage(q, true)}
              className="rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-medium text-slate-800 transition-colors hover:border-violet-400 hover:bg-violet-50 disabled:opacity-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:border-violet-500"
            >
              {q}
            </button>
          ))}
        </div>
      </section>

      {/* Conversation Container */}
      <section className="flex flex-col rounded-2xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900">
        <div className="min-h-[320px] max-h-[520px] overflow-y-auto p-5 space-y-4">
          {history.length === 0 ? (
            <div className="py-10 text-center">
              <p className="font-display text-base font-semibold text-slate-900 dark:text-white">
                Hi {profile.name || 'there'}! What are you curious about today?
              </p>
              <p className="mx-auto mt-1.5 max-w-md text-sm text-slate-500 dark:text-slate-400">
                Tap any question above or type your own below. Bloom explains things simply without confusing jargon or fake promises.
              </p>
            </div>
          ) : (
            history.map((msg) => {
              const isUser = msg.role === 'user';
              return (
                <div
                  key={msg.id}
                  className={`flex flex-col ${isUser ? 'items-end' : 'items-start'}`}
                >
                  <div
                    className={`max-w-[85%] rounded-2xl px-4 py-3 text-sm leading-relaxed whitespace-pre-line ${
                      isUser
                        ? 'bg-violet-700 text-white'
                        : 'border border-slate-200 bg-slate-50 text-slate-800 dark:border-slate-800 dark:bg-slate-950 dark:text-slate-200'
                    }`}
                  >
                    {msg.text}
                  </div>
                  <span className="mt-1 px-1 font-mono text-[11px] text-slate-400">
                    {isUser ? profile.name || 'You' : 'Bloom'} · {msg.timestamp}
                  </span>
                </div>
              );
            })
          )}

          {loading && (
            <div className="flex items-center gap-2 text-sm text-slate-500 dark:text-slate-400">
              <Loader2 className="h-4 w-4 animate-spin text-violet-700 dark:text-violet-400" />
              <span>Bloom is thinking through clear steps for you...</span>
            </div>
          )}

          <div ref={listEndRef} />
        </div>

        {/* Friendly Error Banner + Retry + Non-AI Fallback Links */}
        {errorState && (
          <div
            role="alert"
            className="mx-5 mb-4 rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-950 dark:border-amber-900/60 dark:bg-amber-950/40 dark:text-amber-200"
          >
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-start gap-2">
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-amber-700 dark:text-amber-400" />
                <span>{errorState.message}</span>
              </div>
              {errorState.retryable && errorState.lastQuestion && (
                <button
                  type="button"
                  onClick={() => void sendMessage(errorState.lastQuestion, false)}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-amber-700 px-3 py-1.5 text-xs font-semibold text-white hover:bg-amber-800"
                >
                  <RefreshCw className="h-3.5 w-3.5" />
                  Retry
                </button>
              )}
            </div>
            <div className="mt-2.5 flex flex-wrap gap-3 text-xs font-medium">
              <button
                type="button"
                onClick={() => onNavigate('careers')}
                className="underline hover:text-violet-700"
              >
                Explore Career Library
              </button>
              <button
                type="button"
                onClick={() => onNavigate('roadmaps')}
                className="underline hover:text-violet-700"
              >
                Open 9-Stage Roadmaps
              </button>
              <button
                type="button"
                onClick={() => onNavigate('growth')}
                className="underline hover:text-violet-700"
              >
                Read Interview & Resume Guides
              </button>
            </div>
          </div>
        )}

        {/* Input Form */}
        <form
          onSubmit={handleSubmit}
          className="flex items-center gap-3 border-t border-slate-200 p-4 dark:border-slate-800"
        >
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Ask Bloom anything about careers, skills, projects, or interviews..."
            aria-label="Ask AI Career Mentor"
            className="min-w-0 flex-1 rounded-lg border border-slate-300 bg-white px-4 py-2.5 text-sm text-slate-900 focus:border-violet-600 focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-white"
          />
          <button
            type="submit"
            disabled={loading}
            className="inline-flex items-center gap-2 rounded-lg bg-violet-700 px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-violet-800 disabled:opacity-60 whitespace-nowrap shrink-0"
          >
            <Send className="h-4 w-4" />
            Send
          </button>
        </form>
      </section>
    </div>
  );
}
