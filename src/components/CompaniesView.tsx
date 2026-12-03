import { useMemo, useState } from 'react';
import { ExternalLink, Info, Search } from 'lucide-react';
import { findCareerByTitle } from '../data/careers';
import { COMPANY_INSIGHTS } from '../data/companies';

interface CompaniesViewProps {
  onOpenCareer: (careerId: string) => void;
}

export function CompaniesView({ onOpenCareer }: CompaniesViewProps) {
  const [search, setSearch] = useState('');
  const [selectedId, setSelectedId] = useState<string>(COMPANY_INSIGHTS[0].id);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return COMPANY_INSIGHTS;
    return COMPANY_INSIGHTS.filter(
      (c) =>
        c.name.toLowerCase().includes(q) ||
        c.industry.toLowerCase().includes(q) ||
        c.rolesTheyHire.some((r) => r.toLowerCase().includes(q)) ||
        c.technologiesUsed.some((t) => t.toLowerCase().includes(q)),
    );
  }, [search]);

  const activeCompany = useMemo(
    () => filtered.find((c) => c.id === selectedId) || filtered[0] || null,
    [filtered, selectedId],
  );

  return (
    <div className="mx-auto max-w-7xl space-y-6">
      <div>
        <h1 className="font-display text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl dark:text-white">
          Company & Industry Insights
        </h1>
        <p className="mt-1.5 max-w-2xl text-base text-slate-600 dark:text-slate-300">
          Understand what major employers actually build, which roles they recruit for, and how beginners can prepare thoughtfully.
        </p>
      </div>

      <div className="flex items-start gap-3 rounded-xl border border-slate-200 bg-white p-4 text-sm text-slate-600 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300">
        <Info className="mt-0.5 h-4 w-4 shrink-0 text-violet-700 dark:text-violet-400" />
        <p>
          <strong>Guidance vs. Live Job Postings:</strong> Descriptions below share general industry preparation guidance. PathBloom never invents salary figures or fake job counts—always use each company’s official Careers link for current openings.
        </p>
      </div>

      <div className="relative max-w-md">
        <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
        <input
          type="search"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search company, role, or tech (e.g., NVIDIA, Deloitte, Python)..."
          aria-label="Search companies"
          className="w-full rounded-lg border border-slate-300 bg-white py-2.5 pl-9 pr-3 text-sm text-slate-900 focus:border-violet-600 focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-white"
        />
      </div>

      {filtered.length === 0 ? (
        <div className="rounded-2xl border border-slate-200 bg-white p-8 text-center dark:border-slate-800 dark:bg-slate-900">
          <p className="font-display font-semibold text-slate-900 dark:text-white">
            No companies match that search
          </p>
          <button
            type="button"
            onClick={() => setSearch('')}
            className="mt-3 rounded-lg bg-violet-700 px-4 py-2 text-xs font-semibold text-white"
          >
            Show All Companies
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          <div className="space-y-2 lg:col-span-4">
            {filtered.map((comp) => {
              const selected = activeCompany?.id === comp.id;
              return (
                <button
                  key={comp.id}
                  type="button"
                  onClick={() => setSelectedId(comp.id)}
                  className={`w-full rounded-xl border p-4 text-left transition-colors ${
                    selected
                      ? 'border-violet-600 bg-violet-50/70 dark:border-violet-500 dark:bg-violet-950/40'
                      : 'border-slate-200 bg-white hover:border-slate-300 dark:border-slate-800 dark:bg-slate-900'
                  }`}
                >
                  <p className="text-xs text-slate-500 dark:text-slate-400">{comp.industry}</p>
                  <h2 className="mt-0.5 font-display text-base font-bold text-slate-900 dark:text-white">
                    {comp.name}
                  </h2>
                </button>
              );
            })}
          </div>

          {activeCompany && (
            <div className="rounded-2xl border border-slate-200 bg-white p-6 sm:p-8 lg:col-span-8 dark:border-slate-800 dark:bg-slate-900">
              <div className="flex flex-wrap items-start justify-between gap-4 border-b border-slate-100 pb-5 dark:border-slate-800">
                <div>
                  <p className="text-xs font-medium text-violet-700 dark:text-violet-400">
                    {activeCompany.industry}
                  </p>
                  <h2 className="mt-1 font-display text-2xl font-bold text-slate-900 dark:text-white">
                    {activeCompany.name}
                  </h2>
                  <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                    {activeCompany.whatTheyDo}
                  </p>
                </div>

                <a
                  href={activeCompany.officialCareersUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 rounded-lg bg-slate-900 px-4 py-2 text-xs font-semibold text-white hover:bg-slate-800 whitespace-nowrap dark:bg-violet-700 dark:hover:bg-violet-800"
                >
                  Official Careers Page
                  <ExternalLink className="h-3.5 w-3.5" />
                </a>
              </div>

              <div className="divide-y divide-slate-100 dark:divide-slate-800">
                <div className="py-5">
                  <h3 className="font-display text-sm font-semibold text-slate-900 dark:text-white">
                    Professions They Commonly Recruit For (click to explore)
                  </h3>
                  <div className="mt-2.5 flex flex-wrap gap-2">
                    {activeCompany.rolesTheyHire.map((role) => {
                      const found = findCareerByTitle(role);
                      return (
                        <button
                          key={role}
                          type="button"
                          onClick={() => found && onOpenCareer(found.id)}
                          disabled={!found}
                          className="rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-medium text-slate-800 hover:border-violet-400 disabled:opacity-60 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
                        >
                          {role}
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div className="grid grid-cols-1 gap-5 py-5 sm:grid-cols-2">
                  <div>
                    <h3 className="font-display text-sm font-semibold text-slate-900 dark:text-white">
                      Commonly Valued Skills
                    </h3>
                    <ul className="mt-2 space-y-1 text-sm text-slate-600 dark:text-slate-300">
                      {activeCompany.commonSkills.map((sk) => (
                        <li key={sk}>· {sk}</li>
                      ))}
                    </ul>
                  </div>
                  <div>
                    <h3 className="font-display text-sm font-semibold text-slate-900 dark:text-white">
                      Technologies Used Across Teams
                    </h3>
                    <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                      {activeCompany.technologiesUsed.join(' · ')}
                    </p>
                  </div>
                </div>

                <div className="grid grid-cols-1 gap-5 py-5 sm:grid-cols-2">
                  <div>
                    <h3 className="font-display text-sm font-semibold text-slate-900 dark:text-white">
                      Entry-Level Expectations
                    </h3>
                    <p className="mt-1.5 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                      {activeCompany.entryExpectations}
                    </p>
                  </div>
                  <div>
                    <h3 className="font-display text-sm font-semibold text-slate-900 dark:text-white">
                      Portfolio & Project Expectations
                    </h3>
                    <p className="mt-1.5 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                      {activeCompany.portfolioExpectations}
                    </p>
                  </div>
                </div>

                <div className="grid grid-cols-1 gap-5 py-5 sm:grid-cols-2">
                  <div>
                    <h3 className="font-display text-sm font-semibold text-slate-900 dark:text-white">
                      Internship Preparation
                    </h3>
                    <p className="mt-1.5 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                      {activeCompany.internshipPrep}
                    </p>
                  </div>
                  <div>
                    <h3 className="font-display text-sm font-semibold text-slate-900 dark:text-white">
                      Interview Preparation
                    </h3>
                    <p className="mt-1.5 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                      {activeCompany.interviewPrep}
                    </p>
                  </div>
                </div>

                <div className="pt-4">
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    {activeCompany.guidanceNote}
                  </p>
                </div>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
