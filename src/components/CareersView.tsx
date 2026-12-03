import { useMemo, useState, type FormEvent } from 'react';
import {
  AlertCircle,
  ArrowLeft,
  Bookmark,
  BookmarkCheck,
  CheckCircle2,
  Compass,
  ExternalLink,
  GitCompare,
  Loader2,
  Map,
  RefreshCw,
  Search,
  Sparkles,
  X,
} from 'lucide-react';
import {
  CAREER_BY_ID,
  CAREER_CATEGORIES,
  CAREERS,
  CATEGORY_BY_ID,
  buildOfflineFallbackRecommendations,
  findCareerByTitle,
} from '../data/careers';
import { RESOURCE_BY_ID } from '../data/resources';
import type {
  AiRecommendationResult,
  Career,
  DifficultyLevel,
  QualificationType,
  StudentProfile,
} from '../types/pathbloom';
import { ResilientImage } from './ResilientImage';

interface CareersViewProps {
  profile: StudentProfile;
  selectedCareerId: string;
  savedCareerIds: string[];
  lastAiRecommendations: AiRecommendationResult | null;
  initialOpenDetailId?: string | null;
  onClearInitialDetail?: () => void;
  onToggleSaveCareer: (careerId: string, title: string) => void;
  onOpenRoadmap: (careerId: string) => void;
  onSaveAiRecommendations: (res: AiRecommendationResult | null) => void;
}

export function CareersView({
  profile,
  savedCareerIds,
  lastAiRecommendations,
  initialOpenDetailId,
  onClearInitialDetail,
  onToggleSaveCareer,
  onOpenRoadmap,
  onSaveAiRecommendations,
}: CareersViewProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [categoryFilter, setCategoryFilter] = useState<string>('all');
  const [difficultyFilter, setDifficultyFilter] = useState<'all' | DifficultyLevel>('all');
  const [qualificationFilter, setQualificationFilter] = useState<'all' | QualificationType>('all');
  const [onlySaved, setOnlySaved] = useState(false);

  const [detailCareerId, setDetailCareerId] = useState<string | null>(initialOpenDetailId || null);
  const [compareIds, setCompareIds] = useState<string[]>([]);
  const [showCompareModal, setShowCompareModal] = useState(false);

  // AI Career Discovery state
  const [customFocus, setCustomFocus] = useState('');
  const [aiLoading, setAiLoading] = useState(false);
  const [aiError, setAiError] = useState<{ message: string; retryable: boolean } | null>(null);
  const [usingOfflineMatcher, setUsingOfflineMatcher] = useState(false);

  const activeDetailCareer = useMemo(() => {
    const id = detailCareerId || initialOpenDetailId;
    return id ? CAREER_BY_ID[id] || null : null;
  }, [detailCareerId, initialOpenDetailId]);

  const filteredCareers = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return CAREERS.filter((c) => {
      if (onlySaved && !savedCareerIds.includes(c.id)) return false;
      if (categoryFilter !== 'all' && c.categoryId !== categoryFilter) return false;
      if (difficultyFilter !== 'all' && c.difficulty !== difficultyFilter) return false;
      if (qualificationFilter !== 'all' && c.qualificationType !== qualificationFilter) return false;
      if (!q) return true;
      const catName = CATEGORY_BY_ID[c.categoryId]?.name.toLowerCase() || '';
      return (
        c.title.toLowerCase().includes(q) ||
        c.whatTheyDo.toLowerCase().includes(q) ||
        catName.includes(q) ||
        c.interestTags.some((t) => t.toLowerCase().includes(q)) ||
        c.skillsRequired.some((s) => s.toLowerCase().includes(q)) ||
        c.toolsAndTech.some((t) => t.toLowerCase().includes(q)) ||
        c.hiringIndustries.some((h) => h.toLowerCase().includes(q))
      );
    });
  }, [searchQuery, categoryFilter, difficultyFilter, qualificationFilter, onlySaved, savedCareerIds]);

  const toggleCompare = (careerId: string) => {
    setCompareIds((prev) => {
      if (prev.includes(careerId)) return prev.filter((id) => id !== careerId);
      if (prev.length >= 3) return [...prev.slice(1), careerId];
      return [...prev, careerId];
    });
  };

  const runAiDiscovery = async (e?: FormEvent) => {
    if (e) e.preventDefault();
    if (aiLoading) return;
    setAiLoading(true);
    setAiError(null);
    setUsingOfflineMatcher(false);

    try {
      const controller = new AbortController();
      const timeout = setTimeout(() => controller.abort(), 25000);

      const response = await fetch('/api/ai/recommend', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        signal: controller.signal,
        body: JSON.stringify({
          profile,
          customFocus: customFocus.trim(),
          availableCareerTitles: CAREERS.map((c) => c.title),
        }),
      });

      clearTimeout(timeout);
      const data = (await response.json().catch(() => ({}))) as AiRecommendationResult & {
        error?: string;
        retryable?: boolean;
      };

      if (!response.ok) {
        setAiError({
          message:
            data.error ||
            'Our AI guide is briefly unavailable right now. You can retry or switch to the built-in profile matcher.',
          retryable: data.retryable !== false,
        });
        return;
      }

      onSaveAiRecommendations(data);
    } catch (err) {
      const isAbort = err instanceof Error && err.name === 'AbortError';
      setAiError({
        message: isAbort
          ? 'The AI recommendation request timed out. Please retry or use the built-in profile matcher.'
          : 'Could not reach the server right now. Check your connection and try again, or use the offline matcher.',
        retryable: true,
      });
    } finally {
      setAiLoading(false);
    }
  };

  const runOfflineMatcher = () => {
    setAiError(null);
    setUsingOfflineMatcher(true);
    const offline = buildOfflineFallbackRecommendations(profile, customFocus.trim());
    onSaveAiRecommendations(offline);
  };

  const closeDetail = () => {
    setDetailCareerId(null);
    if (onClearInitialDetail) onClearInitialDetail();
  };

  // Detailed Career View (All 11 Required Sections)
  if (activeDetailCareer) {
    const cat = CATEGORY_BY_ID[activeDetailCareer.categoryId];
    const isSaved = savedCareerIds.includes(activeDetailCareer.id);
    const currentSkillsLower = profile.currentSkills.map((s) => s.toLowerCase());

    return (
      <div className="mx-auto max-w-5xl space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <button
            type="button"
            onClick={closeDetail}
            className="inline-flex items-center gap-2 rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-sm font-medium text-slate-800 hover:bg-slate-50 whitespace-nowrap dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100 dark:hover:bg-slate-800"
          >
            <ArrowLeft className="h-4 w-4" />
            Back to Career Library
          </button>

          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={() => onToggleSaveCareer(activeDetailCareer.id, activeDetailCareer.title)}
              className={`inline-flex items-center gap-1.5 rounded-lg border px-3.5 py-2 text-sm font-medium whitespace-nowrap transition-colors ${
                isSaved
                  ? 'border-emerald-600 bg-emerald-50 text-emerald-800 dark:border-emerald-700 dark:bg-emerald-950/50 dark:text-emerald-200'
                  : 'border-slate-300 bg-white text-slate-800 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100'
              }`}
            >
              {isSaved ? <BookmarkCheck className="h-4 w-4" /> : <Bookmark className="h-4 w-4" />}
              {isSaved ? 'Saved Career' : 'Save Career'}
            </button>

            <button
              type="button"
              onClick={() => onOpenRoadmap(activeDetailCareer.id)}
              className="inline-flex items-center gap-1.5 rounded-lg bg-violet-700 px-4 py-2 text-sm font-semibold text-white hover:bg-violet-800 whitespace-nowrap"
            >
              <Map className="h-4 w-4" />
              Follow 9-Stage Roadmap
            </button>
          </div>
        </div>

        <article className="overflow-hidden rounded-2xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900">
          <div className="grid grid-cols-1 items-stretch md:grid-cols-12 border-b border-slate-200 dark:border-slate-800">
            <div className="p-6 sm:p-8 md:col-span-8">
              <p className="text-xs font-medium text-violet-700 dark:text-violet-400">
                Category {cat?.code}: {cat?.name} · {activeDetailCareer.difficulty} · {activeDetailCareer.qualificationType}
              </p>
              <h1 className="mt-2 font-display text-2xl font-bold text-slate-900 sm:text-3xl dark:text-white">
                {activeDetailCareer.title}
              </h1>

              <div className="mt-5 grid grid-cols-1 gap-5 sm:grid-cols-2">
                <div>
                  <h2 className="font-display text-sm font-semibold text-slate-900 dark:text-white">
                    1. What this person does
                  </h2>
                  <p className="mt-1.5 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                    {activeDetailCareer.whatTheyDo}
                  </p>
                </div>
                <div>
                  <h2 className="font-display text-sm font-semibold text-slate-900 dark:text-white">
                    2. Why this profession matters
                  </h2>
                  <p className="mt-1.5 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                    {activeDetailCareer.whyItMatters}
                  </p>
                </div>
              </div>
            </div>

            <div className="min-h-[180px] md:col-span-4">
              <ResilientImage
                src={cat?.image || ''}
                alt={`${cat?.name || activeDetailCareer.title} visual`}
                fallbackLabel={activeDetailCareer.title}
                className="h-full w-full object-cover"
              />
            </div>
          </div>

          <div className="divide-y divide-slate-100 p-6 sm:p-8 dark:divide-slate-800">
            {/* 3. Skills Required */}
            <section className="pb-6">
              <h2 className="font-display text-base font-semibold text-slate-900 dark:text-white">
                3. Skills Required (compared with your profile)
              </h2>
              <ul className="mt-3 grid grid-cols-1 gap-2 sm:grid-cols-2">
                {activeDetailCareer.skillsRequired.map((skill) => {
                  const hasSkill = currentSkillsLower.some(
                    (cs) => skill.toLowerCase().includes(cs) || cs.includes(skill.toLowerCase()),
                  );
                  return (
                    <li
                      key={skill}
                      className="flex items-center justify-between gap-2 rounded-lg border border-slate-200 px-3.5 py-2 text-sm dark:border-slate-800"
                    >
                      <span className="text-slate-800 dark:text-slate-200">{skill}</span>
                      <span
                        className={`text-xs font-medium whitespace-nowrap ${
                          hasSkill
                            ? 'text-emerald-700 dark:text-emerald-400'
                            : 'text-slate-500 dark:text-slate-400'
                        }`}
                      >
                        {hasSkill ? 'In your profile' : 'To learn'}
                      </span>
                    </li>
                  );
                })}
              </ul>
            </section>

            {/* 4. Beginner Learning Path */}
            <section className="py-6">
              <h2 className="font-display text-base font-semibold text-slate-900 dark:text-white">
                4. Beginner Learning Path
              </h2>
              <ol className="mt-3 space-y-2.5">
                {activeDetailCareer.beginnerLearningPath.map((step, idx) => (
                  <li key={step} className="flex items-start gap-3 text-sm text-slate-700 dark:text-slate-300">
                    <span className="font-mono text-xs font-semibold text-violet-700 dark:text-violet-400 mt-0.5">
                      0{idx + 1}.
                    </span>
                    <span>{step}</span>
                  </li>
                ))}
              </ol>
            </section>

            {/* 5 & 6. Tools & Real-World Projects */}
            <section className="grid grid-cols-1 gap-6 py-6 sm:grid-cols-2">
              <div>
                <h2 className="font-display text-base font-semibold text-slate-900 dark:text-white">
                  5. Useful Tools & Technologies
                </h2>
                <ul className="mt-2.5 space-y-1.5 text-sm text-slate-700 dark:text-slate-300">
                  {activeDetailCareer.toolsAndTech.map((tool) => (
                    <li key={tool}>· {tool}</li>
                  ))}
                </ul>
              </div>
              <div>
                <h2 className="font-display text-base font-semibold text-slate-900 dark:text-white">
                  6. Example Real-World Projects
                </h2>
                <ul className="mt-2.5 space-y-1.5 text-sm text-slate-700 dark:text-slate-300">
                  {activeDetailCareer.exampleProjects.map((proj) => (
                    <li key={proj}>· {proj}</li>
                  ))}
                </ul>
              </div>
            </section>

            {/* 7 & 8. Hiring Industries & Honest Educational Paths */}
            <section className="grid grid-cols-1 gap-6 py-6 sm:grid-cols-2">
              <div>
                <h2 className="font-display text-base font-semibold text-slate-900 dark:text-white">
                  7. Industries That Hire These Professionals
                </h2>
                <p className="mt-2 text-sm leading-relaxed text-slate-700 dark:text-slate-300">
                  {activeDetailCareer.hiringIndustries.join(' · ')}
                </p>
              </div>
              <div>
                <h2 className="font-display text-base font-semibold text-slate-900 dark:text-white">
                  8. Educational Paths & Honest Qualification Guide
                </h2>
                <p className="mt-2 text-sm leading-relaxed text-slate-700 dark:text-slate-300">
                  {activeDetailCareer.educationalPaths}
                </p>
              </div>
            </section>

            {/* 9. Career Progression */}
            <section className="py-6">
              <h2 className="font-display text-base font-semibold text-slate-900 dark:text-white">
                9. Possible Career Progression
              </h2>
              <div className="mt-3 flex flex-wrap items-center gap-2 text-sm">
                {activeDetailCareer.careerProgression.map((stage, idx) => (
                  <div key={stage} className="flex items-center gap-2">
                    <span className="font-medium text-slate-800 dark:text-slate-200">{stage}</span>
                    {idx < activeDetailCareer.careerProgression.length - 1 && (
                      <span className="text-slate-400" aria-hidden="true">
                        →
                      </span>
                    )}
                  </div>
                ))}
              </div>
            </section>

            {/* 10. Free Learning Resources */}
            <section className="py-6">
              <h2 className="font-display text-base font-semibold text-slate-900 dark:text-white">
                10. Verified Free Learning Resources
              </h2>
              <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-3">
                {activeDetailCareer.freeResourceIds.map((resId) => {
                  const res = RESOURCE_BY_ID[resId];
                  if (!res) return null;
                  return (
                    <a
                      key={res.id}
                      href={res.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="rounded-xl border border-slate-200 p-3.5 transition-colors hover:border-violet-400 dark:border-slate-800 dark:hover:border-violet-600"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-xs font-medium text-emerald-700 dark:text-emerald-400">
                          {res.accessType}
                        </span>
                        <ExternalLink className="h-3.5 w-3.5 text-slate-400" />
                      </div>
                      <p className="mt-1 font-display text-sm font-semibold text-slate-900 dark:text-white">
                        {res.title}
                      </p>
                      <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">{res.provider}</p>
                    </a>
                  );
                })}
              </div>
            </section>

            {/* 11. Related Careers & Alternative Paths */}
            <section className="pt-6">
              <h2 className="font-display text-base font-semibold text-slate-900 dark:text-white">
                11. Related Careers & Alternative Paths
              </h2>
              <div className="mt-3 flex flex-wrap gap-2">
                {activeDetailCareer.relatedCareers.map((relTitle) => {
                  const found = findCareerByTitle(relTitle);
                  return (
                    <button
                      key={relTitle}
                      type="button"
                      onClick={() => {
                        if (found) setDetailCareerId(found.id);
                      }}
                      disabled={!found}
                      className="rounded-lg border border-slate-200 bg-slate-50 px-3.5 py-2 text-sm font-medium text-slate-800 hover:border-violet-400 hover:bg-violet-50 disabled:opacity-60 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:border-violet-500"
                    >
                      {relTitle}
                    </button>
                  );
                })}
              </div>
            </section>
          </div>
        </article>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-7xl space-y-8">
      {/* Header */}
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl dark:text-white">
            Modern Career & Profession Explorer
          </h1>
          <p className="mt-1.5 max-w-2xl text-base text-slate-600 dark:text-slate-300">
            Explore {CAREERS.length} traditional and emerging careers across 12 industries—written in clear,
            everyday English with honest education paths.
          </p>
        </div>

        {compareIds.length > 0 && (
          <button
            type="button"
            onClick={() => setShowCompareModal(true)}
            className="inline-flex items-center gap-2 rounded-lg bg-slate-900 px-4 py-2.5 text-sm font-semibold text-white hover:bg-slate-800 whitespace-nowrap dark:bg-violet-700 dark:hover:bg-violet-800"
          >
            <GitCompare className="h-4 w-4" />
            Compare ({compareIds.length}/3)
          </button>
        )}
      </div>

      {/* Intelligent AI Career Discovery Engine */}
      <section className="rounded-2xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="max-w-2xl">
            <div className="flex items-center gap-2 text-sm font-semibold text-violet-700 dark:text-violet-400">
              <Sparkles className="h-4 w-4" />
              <span>AI Career Discovery Engine</span>
            </div>
            <h2 className="mt-1 font-display text-xl font-bold text-slate-900 dark:text-white">
              Get personalized career matches—including paths outside your degree
            </h2>
            <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">
              Uses your saved profile ({profile.degreeBranch}; interests: {profile.interests.slice(0, 4).join(', ')}).
              AI offers helpful ideas to explore—it cannot predict your future, and you stay in charge.
            </p>
          </div>
        </div>

        <form onSubmit={runAiDiscovery} className="mt-4 flex flex-col gap-3 sm:flex-row">
          <input
            type="text"
            value={customFocus}
            onChange={(e) => setCustomFocus(e.target.value)}
            placeholder="Optional: Add a curiosity (e.g., I love drawing and protecting nature, or no heavy math)"
            className="min-w-0 flex-1 rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:border-violet-600 focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-white"
          />
          <button
            type="submit"
            disabled={aiLoading}
            className="inline-flex items-center justify-center gap-2 rounded-lg bg-violet-700 px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-violet-800 disabled:opacity-60 whitespace-nowrap shrink-0"
          >
            {aiLoading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Sparkles className="h-4 w-4" />}
            {aiLoading ? 'Thinking...' : 'Discover Matches with AI'}
          </button>
          <button
            type="button"
            onClick={runOfflineMatcher}
            className="inline-flex items-center justify-center gap-2 rounded-lg border border-slate-300 bg-white px-4 py-2.5 text-sm font-medium text-slate-800 hover:bg-slate-50 whitespace-nowrap shrink-0 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-200 dark:hover:bg-slate-800"
          >
            <Compass className="h-4 w-4 text-emerald-600 dark:text-emerald-400" />
            Built-in Profile Match
          </button>
        </form>

        {aiError && (
          <div
            role="alert"
            className="mt-4 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-950 dark:border-amber-900/50 dark:bg-amber-950/40 dark:text-amber-200"
          >
            <div className="flex items-start gap-2.5">
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-amber-700 dark:text-amber-400" />
              <span>{aiError.message}</span>
            </div>
            <div className="flex items-center gap-2 shrink-0">
              {aiError.retryable && (
                <button
                  type="button"
                  onClick={() => void runAiDiscovery()}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-amber-700 px-3 py-1.5 text-xs font-semibold text-white hover:bg-amber-800"
                >
                  <RefreshCw className="h-3.5 w-3.5" />
                  Retry AI
                </button>
              )}
              <button
                type="button"
                onClick={runOfflineMatcher}
                className="rounded-lg border border-amber-400 bg-white px-3 py-1.5 text-xs font-semibold text-amber-900 hover:bg-amber-100 dark:border-amber-700 dark:bg-slate-900 dark:text-amber-200"
              >
                Use Built-in Matcher
              </button>
            </div>
          </div>
        )}

        {lastAiRecommendations && (
          <div className="mt-6 space-y-4 border-t border-slate-100 pt-5 dark:border-slate-800">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <p className="text-sm font-medium text-slate-800 dark:text-slate-200">
                {lastAiRecommendations.overview}
              </p>
              <span className="text-xs text-slate-500 dark:text-slate-400">
                {usingOfflineMatcher ? 'Built-in Matcher' : 'AI Suggested'}
              </span>
            </div>

            <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
              {lastAiRecommendations.recommendations.map((rec) => {
                const catalogMatch = findCareerByTitle(rec.title);
                return (
                  <div
                    key={rec.title}
                    className="flex flex-col justify-between rounded-xl border border-slate-200 p-4 dark:border-slate-800"
                  >
                    <div>
                      <p className="text-xs font-semibold text-violet-700 dark:text-violet-400">
                        {rec.matchType}
                      </p>
                      <h3 className="mt-1 font-display text-base font-bold text-slate-900 dark:text-white">
                        {rec.title}
                      </h3>
                      <p className="mt-1.5 text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                        {rec.whyItFits}
                      </p>
                      <div className="mt-3 space-y-1 text-xs text-slate-600 dark:text-slate-400">
                        <p>
                          <strong className="text-emerald-700 dark:text-emerald-400">Already helps:</strong>{' '}
                          {rec.matchedSkills.join(', ') || 'Your curiosity'}
                        </p>
                        <p>
                          <strong className="text-slate-800 dark:text-slate-200">Learn next:</strong>{' '}
                          {rec.skillsToLearn.join(', ')}
                        </p>
                        <p>
                          <strong className="text-slate-800 dark:text-slate-200">This week:</strong>{' '}
                          {rec.firstStep}
                        </p>
                      </div>
                    </div>

                    {catalogMatch && (
                      <div className="mt-4 flex items-center gap-2 pt-3 border-t border-slate-100 dark:border-slate-800">
                        <button
                          type="button"
                          onClick={() => setDetailCareerId(catalogMatch.id)}
                          className="rounded-lg border border-slate-300 px-3 py-1.5 text-xs font-semibold text-slate-800 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
                        >
                          Full Guide
                        </button>
                        <button
                          type="button"
                          onClick={() => onOpenRoadmap(catalogMatch.id)}
                          className="rounded-lg bg-violet-700 px-3 py-1.5 text-xs font-semibold text-white hover:bg-violet-800"
                        >
                          Roadmap
                        </button>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>

            <p className="text-xs text-slate-500 dark:text-slate-400">
              {lastAiRecommendations.honestNote}
            </p>
          </div>
        )}
      </section>

      {/* Search & Filters */}
      <section className="space-y-4 rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
        <div className="grid grid-cols-1 gap-3 md:grid-cols-12">
          <div className="relative md:col-span-5">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search profession, skill, tool, or interest..."
              aria-label="Search careers"
              className="w-full rounded-lg border border-slate-300 bg-white py-2.5 pl-10 pr-3.5 text-sm text-slate-900 focus:border-violet-600 focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-white"
            />
          </div>

          <div className="md:col-span-3">
            <select
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value)}
              aria-label="Filter by industry category"
              className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-sm text-slate-900 focus:border-violet-600 focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-white"
            >
              <option value="all">All 12 Categories ({CAREERS.length})</option>
              {CAREER_CATEGORIES.map((cat) => (
                <option key={cat.id} value={cat.id}>
                  {cat.code}. {cat.name}
                </option>
              ))}
            </select>
          </div>

          <div className="md:col-span-2">
            <select
              value={difficultyFilter}
              onChange={(e) => setDifficultyFilter(e.target.value as 'all' | DifficultyLevel)}
              aria-label="Filter by beginner difficulty"
              className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-sm text-slate-900 focus:border-violet-600 focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-white"
            >
              <option value="all">All Levels</option>
              <option value="Beginner Friendly">Beginner Friendly</option>
              <option value="Moderate">Moderate</option>
              <option value="Advanced Foundation">Advanced Foundation</option>
            </select>
          </div>

          <div className="md:col-span-2">
            <select
              value={qualificationFilter}
              onChange={(e) => setQualificationFilter(e.target.value as 'all' | QualificationType)}
              aria-label="Filter by education path"
              className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-sm text-slate-900 focus:border-violet-600 focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-white"
            >
              <option value="all">All Education Paths</option>
              <option value="Portfolio & Skills">Portfolio & Skills</option>
              <option value="Degree Helpful">Degree Helpful</option>
              <option value="Specific Degree or License">Specific Degree/License</option>
            </select>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 text-sm">
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setOnlySaved((v) => !v)}
              className={`rounded-lg border px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap ${
                onlySaved
                  ? 'border-violet-700 bg-violet-700 text-white'
                  : 'border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300'
              }`}
            >
              Saved Only ({savedCareerIds.length})
            </button>
            {(searchQuery || categoryFilter !== 'all' || difficultyFilter !== 'all' || qualificationFilter !== 'all' || onlySaved) && (
              <button
                type="button"
                onClick={() => {
                  setSearchQuery('');
                  setCategoryFilter('all');
                  setDifficultyFilter('all');
                  setQualificationFilter('all');
                  setOnlySaved(false);
                }}
                className="text-xs font-medium text-violet-700 hover:underline dark:text-violet-400"
              >
                Clear filters
              </button>
            )}
          </div>

          <p className="font-mono text-xs tabular-nums text-slate-500 dark:text-slate-400">
            Showing {filteredCareers.length} of {CAREERS.length} professions
          </p>
        </div>
      </section>

      {/* Careers Grid */}
      {filteredCareers.length === 0 ? (
        <div className="rounded-2xl border border-slate-200 bg-white p-10 text-center dark:border-slate-800 dark:bg-slate-900">
          <p className="font-display text-lg font-semibold text-slate-900 dark:text-white">
            No professions match those exact filters
          </p>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
            Try clearing one filter or searching with broader words like "data", "design", or "health".
          </p>
          <button
            type="button"
            onClick={() => {
              setSearchQuery('');
              setCategoryFilter('all');
              setDifficultyFilter('all');
              setQualificationFilter('all');
              setOnlySaved(false);
            }}
            className="mt-4 rounded-lg bg-violet-700 px-4 py-2 text-sm font-semibold text-white hover:bg-violet-800"
          >
            Show All Professions
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
          {filteredCareers.map((career) => {
            const cat = CATEGORY_BY_ID[career.categoryId];
            const isSaved = savedCareerIds.includes(career.id);
            const inCompare = compareIds.includes(career.id);
            return (
              <div
                key={career.id}
                className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-5 transition-colors hover:border-violet-300 dark:border-slate-800 dark:bg-slate-900 dark:hover:border-violet-700"
              >
                <div>
                  <div className="flex items-start justify-between gap-2">
                    <p className="text-xs text-slate-500 dark:text-slate-400">
                      {cat?.code}. {cat?.name} · {career.difficulty}
                    </p>
                    <button
                      type="button"
                      onClick={() => onToggleSaveCareer(career.id, career.title)}
                      aria-label={isSaved ? `Remove ${career.title} from saved` : `Save ${career.title}`}
                      className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-violet-700 dark:hover:bg-slate-800"
                    >
                      {isSaved ? (
                        <BookmarkCheck className="h-4 w-4 text-emerald-600 dark:text-emerald-400" />
                      ) : (
                        <Bookmark className="h-4 w-4" />
                      )}
                    </button>
                  </div>

                  <h3 className="mt-1 font-display text-lg font-bold text-slate-900 dark:text-white">
                    {career.title}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                    {career.whatTheyDo}
                  </p>

                  <p className="mt-3 text-xs text-slate-500 dark:text-slate-400">
                    Key skills: {career.skillsRequired.slice(0, 3).join(', ')}
                  </p>
                  <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                    Path: {career.qualificationType}
                  </p>
                </div>

                <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 pt-3.5 dark:border-slate-800">
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => setDetailCareerId(career.id)}
                      className="rounded-lg bg-slate-900 px-3 py-1.5 text-xs font-semibold text-white hover:bg-slate-800 whitespace-nowrap dark:bg-violet-700 dark:hover:bg-violet-800"
                    >
                      View Guide
                    </button>
                    <button
                      type="button"
                      onClick={() => onOpenRoadmap(career.id)}
                      className="rounded-lg border border-slate-300 px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50 whitespace-nowrap dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
                    >
                      Roadmap
                    </button>
                  </div>

                  <button
                    type="button"
                    onClick={() => toggleCompare(career.id)}
                    className={`inline-flex items-center gap-1 rounded-lg px-2.5 py-1.5 text-xs font-medium transition-colors whitespace-nowrap ${
                      inCompare
                        ? 'bg-emerald-50 text-emerald-800 dark:bg-emerald-950/50 dark:text-emerald-300'
                        : 'text-slate-500 hover:bg-slate-100 dark:text-slate-400 dark:hover:bg-slate-800'
                    }`}
                  >
                    {inCompare ? <CheckCircle2 className="h-3.5 w-3.5" /> : <GitCompare className="h-3.5 w-3.5" />}
                    {inCompare ? 'Comparing' : 'Compare'}
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Career Comparison Modal */}
      {showCompareModal && compareIds.length > 0 && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-xs">
          <div className="max-h-[90vh] w-full max-w-5xl overflow-auto rounded-2xl border border-slate-200 bg-white p-6 shadow-2xl dark:border-slate-800 dark:bg-slate-900">
            <div className="flex items-center justify-between gap-4 border-b border-slate-200 pb-4 dark:border-slate-800">
              <div>
                <h2 className="font-display text-xl font-bold text-slate-900 dark:text-white">
                  Side-by-Side Career Comparison
                </h2>
                <p className="text-sm text-slate-500 dark:text-slate-400">
                  Compare daily work, beginner difficulty, education paths, and starter skills.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setShowCompareModal(false)}
                aria-label="Close comparison"
                className="rounded-lg p-2 text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="mt-5 overflow-x-auto">
              <table className="w-full min-w-[600px] border-collapse text-left text-sm">
                <thead>
                  <tr className="border-b border-slate-200 dark:border-slate-800">
                    <th className="py-3 pr-4 font-display font-semibold text-slate-500 dark:text-slate-400">
                      Aspect
                    </th>
                    {compareIds.map((id) => {
                      const c = CAREER_BY_ID[id];
                      if (!c) return null;
                      return (
                        <th key={id} className="py-3 px-3 font-display text-base font-bold text-slate-900 dark:text-white">
                          <div className="flex items-center justify-between gap-2">
                            <span>{c.title}</span>
                            <button
                              type="button"
                              onClick={() => toggleCompare(id)}
                              className="text-xs font-normal text-slate-400 hover:text-red-600"
                            >
                              Remove
                            </button>
                          </div>
                        </th>
                      );
                    })}
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                  {(
                    [
                      ['Industry Category', (c: Career) => CATEGORY_BY_ID[c.categoryId]?.name || ''],
                      ['Beginner Difficulty', (c: Career) => c.difficulty],
                      ['What They Do', (c: Career) => c.whatTheyDo],
                      ['Key Skills', (c: Career) => c.skillsRequired.join(', ')],
                      ['Useful Tools', (c: Career) => c.toolsAndTech.join(', ')],
                      ['Education Paths', (c: Career) => c.educationalPaths],
                      ['Career Growth', (c: Career) => c.careerProgression.join(' → ')],
                    ] as const
                  ).map(([label, getter]) => (
                    <tr key={label}>
                      <td className="py-3.5 pr-4 align-top font-semibold text-slate-700 dark:text-slate-300">
                        {label}
                      </td>
                      {compareIds.map((id) => {
                        const c = CAREER_BY_ID[id];
                        if (!c) return null;
                        return (
                          <td key={id} className="py-3.5 px-3 align-top text-slate-600 dark:text-slate-300">
                            {getter(c)}
                          </td>
                        );
                      })}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
