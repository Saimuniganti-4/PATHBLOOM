import { useMemo, useState } from 'react';
import {
  AlertCircle,
  CheckCircle2,
  Circle,
  Clock,
  Loader2,
  RefreshCw,
  Sparkles,
} from 'lucide-react';
import {
  CAREER_BY_ID,
  CAREERS,
  CATEGORY_BY_ID,
  buildCareerRoadmap,
} from '../data/careers';
import type { StudentProfile } from '../types/pathbloom';

interface RoadmapsViewProps {
  profile: StudentProfile;
  selectedCareerId: string;
  savedCareerIds: string[];
  completedMilestones: Record<string, string[]>;
  onSelectCareer: (careerId: string) => void;
  onToggleMilestone: (careerId: string, milestoneId: string, stageTitle: string) => void;
  onOpenCareerDetail: (careerId: string) => void;
}

export function RoadmapsView({
  profile,
  selectedCareerId,
  savedCareerIds,
  completedMilestones,
  onSelectCareer,
  onToggleMilestone,
  onOpenCareerDetail,
}: RoadmapsViewProps) {
  const activeCareer = CAREER_BY_ID[selectedCareerId] || CAREERS[0];
  const milestones = useMemo(() => buildCareerRoadmap(activeCareer), [activeCareer]);
  const doneList = completedMilestones[activeCareer.id] || [];
  const pct = Math.round((doneList.length / milestones.length) * 100);

  const [tipStageId, setTipStageId] = useState<string | null>(null);
  const [tipsByStage, setTipsByStage] = useState<Record<string, string>>({});
  const [tipLoading, setTipLoading] = useState(false);
  const [tipError, setTipError] = useState<string | null>(null);

  const requestStageTip = async (stageId: string, stageTitle: string) => {
    if (tipLoading) return;
    setTipStageId(stageId);
    setTipLoading(true);
    setTipError(null);

    try {
      const res = await fetch('/api/ai/roadmap-tip', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          careerTitle: activeCareer.title,
          stageTitle,
          profile,
        }),
      });
      const data = (await res.json().catch(() => ({}))) as { tip?: string; error?: string };
      if (!res.ok || !data.tip) {
        setTipError(data.error || 'Could not load AI study tip right now. You can retry anytime.');
        return;
      }
      setTipsByStage((prev) => ({ ...prev, [stageId]: data.tip! }));
    } catch {
      setTipError('Network interruption while fetching AI study tip. Please retry.');
    } finally {
      setTipLoading(false);
    }
  };

  return (
    <div className="mx-auto max-w-5xl space-y-8">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl dark:text-white">
            Personalized Career Roadmaps
          </h1>
          <p className="mt-1.5 text-base text-slate-600 dark:text-slate-300">
            Follow a clear 9-stage journey from beginner foundations to interview readiness, and check off each milestone as you grow.
          </p>
        </div>

        <button
          type="button"
          onClick={() => onOpenCareerDetail(activeCareer.id)}
          className="rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-semibold text-slate-800 hover:bg-slate-50 whitespace-nowrap dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100 dark:hover:bg-slate-800"
        >
          Read Full {activeCareer.title} Guide
        </button>
      </div>

      {/* Career Selector + Progress Summary */}
      <section className="rounded-2xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900">
        <div className="grid grid-cols-1 gap-5 md:grid-cols-12 md:items-end">
          <div className="md:col-span-6">
            <label htmlFor="roadmap-career-select" className="block text-sm font-semibold text-slate-700 dark:text-slate-200">
              Choose Career Roadmap
            </label>
            <select
              id="roadmap-career-select"
              value={activeCareer.id}
              onChange={(e) => {
                onSelectCareer(e.target.value);
                setTipError(null);
              }}
              className="mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm font-medium text-slate-900 focus:border-violet-600 focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-white"
            >
              {savedCareerIds.length > 0 && (
                <optgroup label="Your Saved Careers">
                  {savedCareerIds.map((id) => {
                    const c = CAREER_BY_ID[id];
                    return c ? (
                      <option key={`saved-${id}`} value={id}>
                        {c.title} ({CATEGORY_BY_ID[c.categoryId]?.name})
                      </option>
                    ) : null;
                  })}
                </optgroup>
              )}
              <optgroup label={`All ${CAREERS.length} Professions`}>
                {CAREERS.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.title} — {CATEGORY_BY_ID[c.categoryId]?.name}
                  </option>
                ))}
              </optgroup>
            </select>
          </div>

          <div className="md:col-span-6">
            <div className="flex items-center justify-between text-sm">
              <span className="font-semibold text-slate-900 dark:text-white">
                {activeCareer.title} Progress
              </span>
              <span className="font-mono text-sm font-bold tabular-nums text-emerald-700 dark:text-emerald-400">
                {doneList.length} / {milestones.length} stages ({pct}%)
              </span>
            </div>
            <div className="mt-2 h-3 w-full overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800">
              <div
                className="h-full rounded-full bg-gradient-to-r from-violet-600 to-emerald-600 transition-all duration-300"
                style={{ width: `${pct}%` }}
              />
            </div>
          </div>
        </div>
      </section>

      {/* 9-Stage Visual Roadmap */}
      <div className="space-y-4">
        {milestones.map((m) => {
          const completed = doneList.includes(m.id);
          const aiTip = tipsByStage[m.id];
          const loadingThis = tipLoading && tipStageId === m.id;
          const errorThis = tipError && tipStageId === m.id;

          return (
            <div
              key={m.id}
              className={`rounded-2xl border p-6 transition-colors ${
                completed
                  ? 'border-emerald-300 bg-emerald-50/40 dark:border-emerald-800/80 dark:bg-emerald-950/20'
                  : 'border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900'
              }`}
            >
              <div className="flex flex-wrap items-start justify-between gap-4">
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-3 text-xs text-slate-500 dark:text-slate-400">
                    <span className="font-mono font-semibold text-violet-700 dark:text-violet-400">
                      Stage 0{m.stageNumber}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span className="inline-flex items-center gap-1 font-mono">
                      <Clock className="h-3.5 w-3.5" />
                      {m.period}
                    </span>
                    {completed && (
                      <>
                        <span aria-hidden="true">·</span>
                        <span className="font-semibold text-emerald-700 dark:text-emerald-400">
                          Completed
                        </span>
                      </>
                    )}
                  </div>

                  <h2 className="mt-1.5 font-display text-lg font-bold text-slate-900 dark:text-white">
                    {m.stageName}
                  </h2>
                  <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">{m.summary}</p>
                </div>

                <div className="flex flex-wrap items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() => void requestStageTip(m.id, m.stageName)}
                    disabled={tipLoading}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs font-semibold text-slate-800 hover:bg-slate-50 disabled:opacity-60 whitespace-nowrap dark:border-slate-700 dark:bg-slate-950 dark:text-slate-200 dark:hover:bg-slate-800"
                  >
                    {loadingThis ? (
                      <Loader2 className="h-3.5 w-3.5 animate-spin" />
                    ) : (
                      <Sparkles className="h-3.5 w-3.5 text-violet-700 dark:text-violet-400" />
                    )}
                    Weekly AI Tip
                  </button>

                  <button
                    type="button"
                    onClick={() => onToggleMilestone(activeCareer.id, m.id, m.stageName)}
                    className={`inline-flex items-center gap-1.5 rounded-lg px-3.5 py-2 text-xs font-semibold transition-colors whitespace-nowrap ${
                      completed
                        ? 'bg-emerald-700 text-white hover:bg-emerald-800'
                        : 'bg-slate-900 text-white hover:bg-slate-800 dark:bg-violet-700 dark:hover:bg-violet-800'
                    }`}
                  >
                    {completed ? (
                      <>
                        <CheckCircle2 className="h-4 w-4" />
                        Done
                      </>
                    ) : (
                      <>
                        <Circle className="h-4 w-4" />
                        Mark Complete
                      </>
                    )}
                  </button>
                </div>
              </div>

              <div className="mt-4 border-t border-slate-100 pt-4 dark:border-slate-800">
                <p className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                  Practical tasks for this stage:
                </p>
                <ul className="mt-2 space-y-1.5 text-sm text-slate-700 dark:text-slate-300">
                  {m.tasks.map((task) => (
                    <li key={task} className="flex items-start gap-2">
                      <span className="text-violet-600 dark:text-violet-400" aria-hidden="true">
                        •
                      </span>
                      <span>{task}</span>
                    </li>
                  ))}
                </ul>
              </div>

              {errorThis && (
                <div className="mt-4 flex flex-wrap items-center justify-between gap-2 rounded-xl border border-amber-200 bg-amber-50 px-3.5 py-2.5 text-xs text-amber-900 dark:border-amber-900/50 dark:bg-amber-950/40 dark:text-amber-200">
                  <span className="flex items-center gap-1.5">
                    <AlertCircle className="h-4 w-4 shrink-0" />
                    {tipError}
                  </span>
                  <button
                    type="button"
                    onClick={() => void requestStageTip(m.id, m.stageName)}
                    className="inline-flex items-center gap-1 font-semibold underline"
                  >
                    <RefreshCw className="h-3 w-3" /> Retry
                  </button>
                </div>
              )}

              {aiTip && (
                <div className="mt-4 rounded-xl border border-violet-200 bg-violet-50/70 p-4 text-sm text-slate-800 dark:border-violet-900/60 dark:bg-violet-950/30 dark:text-slate-200">
                  <p className="text-xs font-semibold text-violet-800 dark:text-violet-300">
                    Personalized Weekly Study Ideas
                  </p>
                  <div className="mt-1.5 whitespace-pre-line leading-relaxed">{aiTip}</div>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
