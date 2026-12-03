import { useMemo, useState } from 'react';
import { CheckCircle2, Circle, ExternalLink, Search } from 'lucide-react';
import { findCareerByTitle } from '../data/careers';
import { RESOURCE_BY_ID } from '../data/resources';
import { SKILL_MODULES } from '../data/skills';
import type { SkillModule } from '../types/pathbloom';

interface SkillsViewProps {
  completedSkills: string[];
  onToggleSkill: (skillId: string, skillName: string) => void;
  onOpenCareer: (careerId: string) => void;
}

const CATEGORIES: Array<'All' | SkillModule['category']> = [
  'All',
  'Programming',
  'AI & Data',
  'Design',
  'Communication',
  'Business',
  'Finance',
  'Research',
  'Engineering',
];

export function SkillsView({ completedSkills, onToggleSkill, onOpenCareer }: SkillsViewProps) {
  const [category, setCategory] = useState<'All' | SkillModule['category']>('All');
  const [search, setSearch] = useState('');
  const [activeSkillId, setActiveSkillId] = useState<string>(SKILL_MODULES[0].id);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return SKILL_MODULES.filter((s) => {
      if (category !== 'All' && s.category !== category) return false;
      if (!q) return true;
      return (
        s.name.toLowerCase().includes(q) ||
        s.simpleExplanation.toLowerCase().includes(q) ||
        s.category.toLowerCase().includes(q)
      );
    });
  }, [category, search]);

  const activeSkill = useMemo(
    () => filtered.find((s) => s.id === activeSkillId) || filtered[0] || null,
    [filtered, activeSkillId],
  );

  return (
    <div className="mx-auto max-w-7xl space-y-6">
      <div>
        <h1 className="font-display text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl dark:text-white">
          Interactive Skill Builder
        </h1>
        <p className="mt-1.5 max-w-2xl text-base text-slate-600 dark:text-slate-300">
          Pick any skill to see what it means in plain English, why it matters, step-by-step practice tasks, and free courses.
        </p>
      </div>

      {/* Filters */}
      <div className="space-y-3 rounded-2xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900">
        <div className="relative max-w-md">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search skills (e.g., Python, SQL, writing, finance)..."
            aria-label="Search skills"
            className="w-full rounded-lg border border-slate-300 bg-white py-2 pl-9 pr-3 text-sm text-slate-900 focus:border-violet-600 focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-white"
          />
        </div>

        <div className="flex flex-wrap gap-1.5">
          {CATEGORIES.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setCategory(cat)}
              className={`rounded-lg px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap ${
                category === cat
                  ? 'bg-violet-700 text-white'
                  : 'bg-slate-100 text-slate-700 hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-slate-700'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className="rounded-2xl border border-slate-200 bg-white p-8 text-center dark:border-slate-800 dark:bg-slate-900">
          <p className="font-display font-semibold text-slate-900 dark:text-white">
            No matching skill modules found
          </p>
          <button
            type="button"
            onClick={() => {
              setCategory('All');
              setSearch('');
            }}
            className="mt-3 rounded-lg bg-violet-700 px-4 py-2 text-xs font-semibold text-white"
          >
            Reset Skill Filters
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          {/* Skill List */}
          <div className="space-y-2 lg:col-span-4">
            {filtered.map((skill) => {
              const selected = activeSkill?.id === skill.id;
              const done = completedSkills.includes(skill.id);
              return (
                <button
                  key={skill.id}
                  type="button"
                  onClick={() => setActiveSkillId(skill.id)}
                  className={`w-full rounded-xl border p-4 text-left transition-colors ${
                    selected
                      ? 'border-violet-600 bg-violet-50/70 dark:border-violet-500 dark:bg-violet-950/40'
                      : 'border-slate-200 bg-white hover:border-slate-300 dark:border-slate-800 dark:bg-slate-900 dark:hover:border-slate-700'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2 text-xs text-slate-500 dark:text-slate-400">
                    <span>
                      {skill.category} · {skill.difficulty}
                    </span>
                    {done && (
                      <span className="inline-flex items-center gap-1 font-medium text-emerald-700 dark:text-emerald-400">
                        <CheckCircle2 className="h-3.5 w-3.5" />
                        Done
                      </span>
                    )}
                  </div>
                  <h2 className="mt-1 font-display text-base font-bold text-slate-900 dark:text-white">
                    {skill.name}
                  </h2>
                  <p className="mt-1 text-xs text-slate-600 dark:text-slate-300 line-clamp-2">
                    {skill.simpleExplanation}
                  </p>
                </button>
              );
            })}
          </div>

          {/* Active Skill Deep-Dive */}
          {activeSkill && (
            <div className="rounded-2xl border border-slate-200 bg-white p-6 sm:p-8 lg:col-span-8 dark:border-slate-800 dark:bg-slate-900">
              <div className="flex flex-wrap items-start justify-between gap-4 border-b border-slate-100 pb-5 dark:border-slate-800">
                <div>
                  <p className="text-xs font-medium text-violet-700 dark:text-violet-400">
                    {activeSkill.category} · {activeSkill.difficulty}
                  </p>
                  <h2 className="mt-1 font-display text-2xl font-bold text-slate-900 dark:text-white">
                    {activeSkill.name}
                  </h2>
                </div>

                <button
                  type="button"
                  onClick={() => onToggleSkill(activeSkill.id, activeSkill.name)}
                  className={`inline-flex items-center gap-2 rounded-lg px-4 py-2 text-xs font-semibold whitespace-nowrap ${
                    completedSkills.includes(activeSkill.id)
                      ? 'bg-emerald-700 text-white hover:bg-emerald-800'
                      : 'bg-slate-900 text-white hover:bg-slate-800 dark:bg-violet-700 dark:hover:bg-violet-800'
                  }`}
                >
                  {completedSkills.includes(activeSkill.id) ? (
                    <>
                      <CheckCircle2 className="h-4 w-4" />
                      Skill Guide Completed
                    </>
                  ) : (
                    <>
                      <Circle className="h-4 w-4" />
                      Mark as Practiced
                    </>
                  )}
                </button>
              </div>

              <div className="divide-y divide-slate-100 dark:divide-slate-800">
                <div className="grid grid-cols-1 gap-5 py-5 sm:grid-cols-2">
                  <div>
                    <h3 className="font-display text-sm font-semibold text-slate-900 dark:text-white">
                      Simple Explanation
                    </h3>
                    <p className="mt-1.5 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                      {activeSkill.simpleExplanation}
                    </p>
                  </div>
                  <div>
                    <h3 className="font-display text-sm font-semibold text-slate-900 dark:text-white">
                      Why It Is Useful
                    </h3>
                    <p className="mt-1.5 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                      {activeSkill.whyUseful}
                    </p>
                  </div>
                </div>

                <div className="grid grid-cols-1 gap-5 py-5 sm:grid-cols-2">
                  <div>
                    <h3 className="font-display text-sm font-semibold text-slate-900 dark:text-white">
                      Where It Is Used
                    </h3>
                    <p className="mt-1.5 text-sm text-slate-600 dark:text-slate-300">
                      {activeSkill.whereUsed}
                    </p>
                  </div>
                  <div>
                    <h3 className="font-display text-sm font-semibold text-slate-900 dark:text-white">
                      Beginner Prerequisites
                    </h3>
                    <ul className="mt-1.5 space-y-1 text-sm text-slate-600 dark:text-slate-300">
                      {activeSkill.prerequisites.map((pre) => (
                        <li key={pre}>· {pre}</li>
                      ))}
                    </ul>
                  </div>
                </div>

                <div className="py-5">
                  <h3 className="font-display text-sm font-semibold text-slate-900 dark:text-white">
                    Step-by-Step Learning Sequence
                  </h3>
                  <ol className="mt-2.5 space-y-2 text-sm text-slate-700 dark:text-slate-300">
                    {activeSkill.learningSequence.map((step, i) => (
                      <li key={step} className="flex items-start gap-2.5">
                        <span className="font-mono text-xs font-semibold text-violet-700 dark:text-violet-400 mt-0.5">
                          0{i + 1}.
                        </span>
                        <span>{step}</span>
                      </li>
                    ))}
                  </ol>
                </div>

                <div className="grid grid-cols-1 gap-5 py-5 sm:grid-cols-2">
                  <div>
                    <h3 className="font-display text-sm font-semibold text-slate-900 dark:text-white">
                      Practical Exercises
                    </h3>
                    <ul className="mt-2 space-y-1.5 text-sm text-slate-600 dark:text-slate-300">
                      {activeSkill.practicalExercises.map((ex) => (
                        <li key={ex}>· {ex}</li>
                      ))}
                    </ul>
                  </div>
                  <div>
                    <h3 className="font-display text-sm font-semibold text-slate-900 dark:text-white">
                      Project Suggestions
                    </h3>
                    <ul className="mt-2 space-y-1.5 text-sm text-slate-600 dark:text-slate-300">
                      {activeSkill.projectSuggestions.map((pr) => (
                        <li key={pr}>· {pr}</li>
                      ))}
                    </ul>
                  </div>
                </div>

                <div className="py-5">
                  <h3 className="font-display text-sm font-semibold text-slate-900 dark:text-white">
                    Related Career Paths
                  </h3>
                  <div className="mt-2.5 flex flex-wrap gap-2">
                    {activeSkill.relatedCareerTitles.map((title) => {
                      const found = findCareerByTitle(title);
                      return (
                        <button
                          key={title}
                          type="button"
                          onClick={() => found && onOpenCareer(found.id)}
                          disabled={!found}
                          className="rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-medium text-slate-800 hover:border-violet-400 disabled:opacity-60 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
                        >
                          {title}
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div className="pt-5">
                  <h3 className="font-display text-sm font-semibold text-slate-900 dark:text-white">
                    Verified Free Learning Resources
                  </h3>
                  <div className="mt-2.5 grid grid-cols-1 gap-3 sm:grid-cols-3">
                    {activeSkill.freeResourceIds.map((id) => {
                      const res = RESOURCE_BY_ID[id];
                      if (!res) return null;
                      return (
                        <a
                          key={id}
                          href={res.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="rounded-xl border border-slate-200 p-3 hover:border-violet-400 dark:border-slate-800"
                        >
                          <div className="flex items-center justify-between gap-2">
                            <span className="text-xs font-medium text-emerald-700 dark:text-emerald-400">
                              {res.accessType}
                            </span>
                            <ExternalLink className="h-3.5 w-3.5 text-slate-400" />
                          </div>
                          <p className="mt-1 text-sm font-semibold text-slate-900 dark:text-white">
                            {res.title}
                          </p>
                          <p className="text-xs text-slate-500 dark:text-slate-400">{res.provider}</p>
                        </a>
                      );
                    })}
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
