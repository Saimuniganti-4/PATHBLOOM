import { useMemo, useState, type FormEvent } from 'react';
import { Check, CheckCircle2, Copy, FolderGit2, Plus, Trash2 } from 'lucide-react';
import { PROJECT_IDEAS } from '../data/projects';
import type { CompletedProjectLog, ProjectIdea } from '../types/pathbloom';

interface ProjectsViewProps {
  completedProjects: CompletedProjectLog[];
  onAddProject: (proj: Omit<CompletedProjectLog, 'id' | 'completedAt'>) => void;
  onRemoveProject: (id: string) => void;
}

export function ProjectsView({
  completedProjects,
  onAddProject,
  onRemoveProject,
}: ProjectsViewProps) {
  const [levelFilter, setLevelFilter] = useState<'All' | ProjectIdea['level']>('All');
  const [selectedId, setSelectedId] = useState<string>(PROJECT_IDEAS[0].id);
  const [checkedSteps, setCheckedSteps] = useState<Record<string, boolean>>({});
  const [copiedId, setCopiedId] = useState<string | null>(null);

  // Portfolio log form
  const [projTitle, setProjTitle] = useState('');
  const [projLevel, setProjLevel] = useState('Beginner');
  const [projDesc, setProjDesc] = useState('');
  const [projGithub, setProjGithub] = useState('');
  const [formError, setFormError] = useState('');

  const filtered = useMemo(() => {
    if (levelFilter === 'All') return PROJECT_IDEAS;
    return PROJECT_IDEAS.filter((p) => p.level === levelFilter);
  }, [levelFilter]);

  const activeIdea = useMemo(
    () => filtered.find((p) => p.id === selectedId) || filtered[0],
    [filtered, selectedId],
  );

  const handleCopyTemplate = (id: string, text: string) => {
    navigator.clipboard?.writeText(text).catch(() => {});
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 1800);
  };

  const handleLogSubmit = (e: FormEvent) => {
    e.preventDefault();
    setFormError('');
    if (!projTitle.trim() || !projDesc.trim()) {
      setFormError('Please enter both a project title and a short plain-English description.');
      return;
    }
    onAddProject({
      title: projTitle.trim(),
      level: projLevel,
      description: projDesc.trim(),
      githubSummary: projGithub.trim() || projDesc.trim(),
    });
    setProjTitle('');
    setProjDesc('');
    setProjGithub('');
  };

  const prefillFromIdea = (idea: ProjectIdea) => {
    setProjTitle(idea.title);
    setProjLevel(idea.level);
    setProjDesc(idea.summary);
    setProjGithub(idea.githubSummaryTemplate);
    setFormError('');
  };

  return (
    <div className="mx-auto max-w-7xl space-y-8">
      <div>
        <h1 className="font-display text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl dark:text-white">
          Project & Portfolio Builder
        </h1>
        <p className="mt-1.5 max-w-2xl text-base text-slate-600 dark:text-slate-300">
          Choose beginner, intermediate, or advanced project blueprints, follow build milestones, prepare GitHub descriptions, and record your finished work.
        </p>
      </div>

      {/* Level filter */}
      <div className="flex flex-wrap items-center gap-2">
        {(['All', 'Beginner', 'Intermediate', 'Advanced'] as const).map((lvl) => (
          <button
            key={lvl}
            type="button"
            onClick={() => setLevelFilter(lvl)}
            className={`rounded-lg px-3.5 py-2 text-xs font-semibold transition-colors whitespace-nowrap ${
              levelFilter === lvl
                ? 'bg-violet-700 text-white'
                : 'border border-slate-200 bg-white text-slate-700 hover:bg-slate-50 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300'
            }`}
          >
            {lvl === 'All' ? 'All Levels' : lvl}
          </button>
        ))}
      </div>

      {/* Project Ideas + Blueprint Viewer */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="space-y-2.5 lg:col-span-5">
          {filtered.map((idea) => {
            const selected = activeIdea?.id === idea.id;
            return (
              <button
                key={idea.id}
                type="button"
                onClick={() => setSelectedId(idea.id)}
                className={`w-full rounded-xl border p-4 text-left transition-colors ${
                  selected
                    ? 'border-violet-600 bg-violet-50/70 dark:border-violet-500 dark:bg-violet-950/40'
                    : 'border-slate-200 bg-white hover:border-slate-300 dark:border-slate-800 dark:bg-slate-900'
                }`}
              >
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  {idea.level} · {idea.domain}
                </p>
                <h2 className="mt-1 font-display text-base font-bold text-slate-900 dark:text-white">
                  {idea.title}
                </h2>
                <p className="mt-1 text-xs text-slate-600 dark:text-slate-300 line-clamp-2">
                  {idea.summary}
                </p>
              </button>
            );
          })}
        </div>

        {activeIdea && (
          <div className="rounded-2xl border border-slate-200 bg-white p-6 sm:p-7 lg:col-span-7 dark:border-slate-800 dark:bg-slate-900">
            <div className="flex flex-wrap items-start justify-between gap-3 border-b border-slate-100 pb-4 dark:border-slate-800">
              <div>
                <p className="text-xs font-medium text-violet-700 dark:text-violet-400">
                  {activeIdea.level} · {activeIdea.domain}
                </p>
                <h2 className="mt-1 font-display text-xl font-bold text-slate-900 dark:text-white">
                  {activeIdea.title}
                </h2>
              </div>
              <button
                type="button"
                onClick={() => prefillFromIdea(activeIdea)}
                className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-700 px-3.5 py-2 text-xs font-semibold text-white hover:bg-emerald-800 whitespace-nowrap"
              >
                <Plus className="h-3.5 w-3.5" />
                Log to My Portfolio
              </button>
            </div>

            <div className="divide-y divide-slate-100 dark:divide-slate-800">
              <div className="py-4">
                <p className="text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                  {activeIdea.summary}
                </p>
                <p className="mt-2 text-xs text-slate-500 dark:text-slate-400">
                  Skills practiced: {activeIdea.skillsPracticed.join(' · ')}
                </p>
              </div>

              <div className="py-4">
                <h3 className="font-display text-sm font-semibold text-slate-900 dark:text-white">
                  Core Requirements
                </h3>
                <ul className="mt-2 space-y-1.5 text-sm text-slate-700 dark:text-slate-300">
                  {activeIdea.requirements.map((req) => (
                    <li key={req}>· {req}</li>
                  ))}
                </ul>
              </div>

              <div className="py-4">
                <h3 className="font-display text-sm font-semibold text-slate-900 dark:text-white">
                  Implementation Milestones (practice checklist)
                </h3>
                <div className="mt-2.5 space-y-2">
                  {activeIdea.milestones.map((ms, idx) => {
                    const key = `${activeIdea.id}-${idx}`;
                    const checked = Boolean(checkedSteps[key]);
                    return (
                      <label key={key} className="flex cursor-pointer items-start gap-2.5 text-sm">
                        <input
                          type="checkbox"
                          checked={checked}
                          onChange={() =>
                            setCheckedSteps((prev) => ({ ...prev, [key]: !prev[key] }))
                          }
                          className="mt-1 h-4 w-4 rounded border-slate-300 accent-violet-700"
                        />
                        <span
                          className={
                            checked
                              ? 'line-through text-slate-400 dark:text-slate-500'
                              : 'text-slate-700 dark:text-slate-300'
                          }
                        >
                          {ms}
                        </span>
                      </label>
                    );
                  })}
                </div>
              </div>

              <div className="pt-4">
                <div className="flex items-center justify-between gap-2">
                  <h3 className="font-display text-sm font-semibold text-slate-900 dark:text-white">
                    GitHub Description Draft
                  </h3>
                  <button
                    type="button"
                    onClick={() => handleCopyTemplate(activeIdea.id, activeIdea.githubSummaryTemplate)}
                    className="inline-flex items-center gap-1 text-xs font-semibold text-violet-700 hover:underline dark:text-violet-400"
                  >
                    {copiedId === activeIdea.id ? (
                      <>
                        <Check className="h-3.5 w-3.5 text-emerald-600" /> Copied
                      </>
                    ) : (
                      <>
                        <Copy className="h-3.5 w-3.5" /> Copy Text
                      </>
                    )}
                  </button>
                </div>
                <p className="mt-2 rounded-xl bg-slate-50 p-3.5 text-sm text-slate-700 dark:bg-slate-950 dark:text-slate-300">
                  {activeIdea.githubSummaryTemplate}
                </p>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Record Completed Projects & Portfolio Log */}
      <section className="rounded-2xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900">
        <div className="flex items-center gap-2">
          <FolderGit2 className="h-5 w-5 text-emerald-600 dark:text-emerald-400" />
          <h2 className="font-display text-lg font-bold text-slate-900 dark:text-white">
            My Portfolio Record
          </h2>
        </div>
        <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
          Keep track of finished projects and ready-to-paste GitHub descriptions.
        </p>

        <form onSubmit={handleLogSubmit} className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-12">
          <input
            type="text"
            value={projTitle}
            onChange={(e) => setProjTitle(e.target.value)}
            placeholder="Project title"
            aria-label="Project title"
            className="sm:col-span-5 rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-violet-600 focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-white"
          />
          <select
            value={projLevel}
            onChange={(e) => setProjLevel(e.target.value)}
            aria-label="Project difficulty level"
            className="sm:col-span-3 rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-violet-600 focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-white"
          >
            <option value="Beginner">Beginner</option>
            <option value="Intermediate">Intermediate</option>
            <option value="Advanced">Advanced</option>
          </select>
          <button
            type="submit"
            className="sm:col-span-4 rounded-lg bg-violet-700 px-4 py-2 text-sm font-semibold text-white hover:bg-violet-800 whitespace-nowrap"
          >
            Save Completed Project
          </button>

          <input
            type="text"
            value={projDesc}
            onChange={(e) => setProjDesc(e.target.value)}
            placeholder="What problem does it solve and what tools did you use?"
            aria-label="Project description"
            className="sm:col-span-6 rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-violet-600 focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-white"
          />
          <input
            type="text"
            value={projGithub}
            onChange={(e) => setProjGithub(e.target.value)}
            placeholder="GitHub README summary or repo URL (optional)"
            aria-label="GitHub summary or URL"
            className="sm:col-span-6 rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-violet-600 focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-white"
          />
        </form>

        {formError && (
          <p role="alert" className="mt-2 text-xs font-medium text-red-600 dark:text-red-400">
            {formError}
          </p>
        )}

        <div className="mt-5 divide-y divide-slate-100 border-t border-slate-100 dark:divide-slate-800 dark:border-slate-800">
          {completedProjects.length === 0 ? (
            <p className="py-5 text-sm text-slate-500 dark:text-slate-400">
              You haven’t logged a completed project yet. Pick any starter idea above or add your own project here!
            </p>
          ) : (
            completedProjects.map((item) => (
              <div key={item.id} className="flex flex-wrap items-start justify-between gap-4 py-4">
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
                    <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600 dark:text-emerald-400" />
                    <span>{item.level}</span>
                    <span aria-hidden="true">·</span>
                    <span className="font-mono">Logged {item.completedAt}</span>
                  </div>
                  <h3 className="mt-1 font-display text-base font-bold text-slate-900 dark:text-white">
                    {item.title}
                  </h3>
                  <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">{item.description}</p>
                  {item.githubSummary && (
                    <p className="mt-1.5 text-xs text-violet-700 dark:text-violet-400">
                      GitHub note: {item.githubSummary}
                    </p>
                  )}
                </div>
                <button
                  type="button"
                  onClick={() => onRemoveProject(item.id)}
                  aria-label={`Delete project ${item.title}`}
                  className="rounded p-1.5 text-slate-400 hover:bg-slate-100 hover:text-red-600 dark:hover:bg-slate-800"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            ))
          )}
        </div>
      </section>
    </div>
  );
}
