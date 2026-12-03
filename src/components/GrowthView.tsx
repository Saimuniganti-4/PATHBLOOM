import { CheckCircle2 } from 'lucide-react';
import { GROWTH_MODULES } from '../data/growth';

interface GrowthViewProps {
  checkedItems: string[];
  onToggleItem: (itemId: string) => void;
}

export function GrowthView({ checkedItems, onToggleItem }: GrowthViewProps) {
  const totalItems = GROWTH_MODULES.reduce((sum, m) => sum + m.checklist.length, 0);
  const doneCount = checkedItems.length;
  const pct = totalItems > 0 ? Math.round((doneCount / totalItems) * 100) : 0;

  return (
    <div className="mx-auto max-w-6xl space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl dark:text-white">
            Professional Growth & Career Readiness
          </h1>
          <p className="mt-1.5 max-w-2xl text-base text-slate-600 dark:text-slate-300">
            Practical, beginner-friendly guides for resumes, interviews, teamwork, networking, and internship readiness.
          </p>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm dark:border-slate-800 dark:bg-slate-900">
          <span className="text-slate-500 dark:text-slate-400">Readiness checklist: </span>
          <span className="font-mono font-bold tabular-nums text-emerald-700 dark:text-emerald-400">
            {doneCount} / {totalItems} ({pct}%)
          </span>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
        {GROWTH_MODULES.map((mod) => {
          const modDone = mod.checklist.filter((_, idx) =>
            checkedItems.includes(`${mod.id}-${idx}`),
          ).length;

          return (
            <section
              key={mod.id}
              className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900"
            >
              <div>
                <div className="flex items-center justify-between gap-2 text-xs text-slate-500 dark:text-slate-400">
                  <span>Career Readiness</span>
                  <span className="inline-flex items-center gap-1 font-mono tabular-nums text-emerald-700 dark:text-emerald-400">
                    <CheckCircle2 className="h-3.5 w-3.5" />
                    {modDone}/{mod.checklist.length}
                  </span>
                </div>

                <h2 className="mt-1.5 font-display text-lg font-bold text-slate-900 dark:text-white">
                  {mod.title}
                </h2>
                <p className="mt-1.5 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                  {mod.summary}
                </p>

                <div className="mt-4 border-t border-slate-100 pt-3 dark:border-slate-800">
                  <p className="text-xs font-semibold text-slate-700 dark:text-slate-200">
                    Simple Tips
                  </p>
                  <ul className="mt-1.5 space-y-1.5 text-xs leading-relaxed text-slate-600 dark:text-slate-300">
                    {mod.keyPrinciples.map((tip) => (
                      <li key={tip}>· {tip}</li>
                    ))}
                  </ul>
                </div>
              </div>

              <div className="mt-4 border-t border-slate-100 pt-3 dark:border-slate-800">
                <p className="text-xs font-semibold text-slate-700 dark:text-slate-200">
                  Action Checklist
                </p>
                <div className="mt-2 space-y-2">
                  {mod.checklist.map((item, idx) => {
                    const key = `${mod.id}-${idx}`;
                    const checked = checkedItems.includes(key);
                    return (
                      <label key={key} className="flex cursor-pointer items-start gap-2 text-xs">
                        <input
                          type="checkbox"
                          checked={checked}
                          onChange={() => onToggleItem(key)}
                          className="mt-0.5 h-3.5 w-3.5 rounded border-slate-300 accent-emerald-600"
                        />
                        <span
                          className={
                            checked
                              ? 'line-through text-slate-400 dark:text-slate-500'
                              : 'text-slate-700 dark:text-slate-300'
                          }
                        >
                          {item}
                        </span>
                      </label>
                    );
                  })}
                </div>
              </div>
            </section>
          );
        })}
      </div>
    </div>
  );
}
