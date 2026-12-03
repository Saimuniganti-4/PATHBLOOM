import { useMemo, useState } from 'react';
import { CheckCircle2, ExternalLink, Info, Search } from 'lucide-react';
import { LEARNING_RESOURCES } from '../data/resources';
import type { LearningResource } from '../types/pathbloom';

export function ResourcesView() {
  const [search, setSearch] = useState('');
  const [difficulty, setDifficulty] = useState<'All' | LearningResource['difficulty']>('All');
  const [accessFilter, setAccessFilter] = useState<'All' | LearningResource['accessType']>('All');

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return LEARNING_RESOURCES.filter((r) => {
      if (difficulty !== 'All' && r.difficulty !== difficulty) return false;
      if (accessFilter !== 'All' && r.accessType !== accessFilter) return false;
      if (!q) return true;
      return (
        r.title.toLowerCase().includes(q) ||
        r.provider.toLowerCase().includes(q) ||
        r.topic.toLowerCase().includes(q) ||
        r.description.toLowerCase().includes(q)
      );
    });
  }, [search, difficulty, accessFilter]);

  return (
    <div className="mx-auto max-w-6xl space-y-6">
      <div>
        <h1 className="font-display text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl dark:text-white">
          Verified Free Learning Resource Library
        </h1>
        <p className="mt-1.5 max-w-2xl text-base text-slate-600 dark:text-slate-300">
          Direct links to trusted educational platforms. PathBloom clearly separates 100% free platforms from platforms that charge for optional certificates.
        </p>
      </div>

      <div className="flex items-start gap-3 rounded-xl border border-emerald-200 bg-emerald-50/70 p-4 text-sm text-emerald-950 dark:border-emerald-900/60 dark:bg-emerald-950/30 dark:text-emerald-200">
        <Info className="mt-0.5 h-4 w-4 shrink-0 text-emerald-700 dark:text-emerald-400" />
        <p>
          <strong>Zero fake links:</strong> Every link below opens the real official platform homepage or curriculum directory. Always watch out for sites pretending to sell free courses like CS50 or NPTEL lectures.
        </p>
      </div>

      {/* Filters */}
      <div className="grid grid-cols-1 gap-3 rounded-2xl border border-slate-200 bg-white p-4 sm:grid-cols-12 dark:border-slate-800 dark:bg-slate-900">
        <div className="relative sm:col-span-6">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by topic, platform (freeCodeCamp, NPTEL, CS50)..."
            aria-label="Search free learning resources"
            className="w-full rounded-lg border border-slate-300 bg-white py-2.5 pl-9 pr-3 text-sm text-slate-900 focus:border-violet-600 focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-white"
          />
        </div>

        <div className="sm:col-span-3">
          <select
            value={difficulty}
            onChange={(e) => setDifficulty(e.target.value as 'All' | LearningResource['difficulty'])}
            aria-label="Filter by difficulty"
            className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-sm text-slate-900 focus:border-violet-600 focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-white"
          >
            <option value="All">All Difficulties</option>
            <option value="Beginner">Beginner</option>
            <option value="Intermediate">Intermediate</option>
            <option value="All Levels">All Levels</option>
          </select>
        </div>

        <div className="sm:col-span-3">
          <select
            value={accessFilter}
            onChange={(e) => setAccessFilter(e.target.value as 'All' | LearningResource['accessType'])}
            aria-label="Filter by cost access type"
            className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-sm text-slate-900 focus:border-violet-600 focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-white"
          >
            <option value="All">All Free Options</option>
            <option value="Completely Free">Completely Free Only</option>
            <option value="Free Audit (Certificate Paid)">Free Audit (Cert Paid)</option>
          </select>
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className="rounded-2xl border border-slate-200 bg-white p-8 text-center dark:border-slate-800 dark:bg-slate-900">
          <p className="font-display font-semibold text-slate-900 dark:text-white">
            No resources match that search
          </p>
          <button
            type="button"
            onClick={() => {
              setSearch('');
              setDifficulty('All');
              setAccessFilter('All');
            }}
            className="mt-3 rounded-lg bg-violet-700 px-4 py-2 text-xs font-semibold text-white"
          >
            Show All Resources
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {filtered.map((res) => {
            const completelyFree = res.accessType === 'Completely Free';
            return (
              <div
                key={res.id}
                className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900"
              >
                <div>
                  <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                    <span className="font-medium text-slate-500 dark:text-slate-400">
                      {res.provider} · {res.difficulty}
                    </span>
                    <span
                      className={`inline-flex items-center gap-1 font-semibold ${
                        completelyFree
                          ? 'text-emerald-700 dark:text-emerald-400'
                          : 'text-amber-700 dark:text-amber-400'
                      }`}
                    >
                      <CheckCircle2 className="h-3.5 w-3.5" />
                      {res.accessType}
                    </span>
                  </div>

                  <h2 className="mt-1.5 font-display text-lg font-bold text-slate-900 dark:text-white">
                    {res.title}
                  </h2>
                  <p className="mt-1 text-xs font-medium text-violet-700 dark:text-violet-400">
                    Topics: {res.topic}
                  </p>
                  <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                    {res.description}
                  </p>
                </div>

                <div className="mt-4 border-t border-slate-100 pt-3 dark:border-slate-800">
                  <a
                    href={res.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 rounded-lg bg-slate-900 px-3.5 py-2 text-xs font-semibold text-white hover:bg-slate-800 dark:bg-violet-700 dark:hover:bg-violet-800"
                  >
                    Visit Official Site
                    <ExternalLink className="h-3.5 w-3.5" />
                  </a>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
