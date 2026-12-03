import { useMemo, useState, type FormEvent } from 'react';
import {
  ArrowRight,
  BookOpen,
  Briefcase,
  CheckCircle2,
  Compass,
  ExternalLink,
  Map,
  MessageSquareHeart,
  Plus,
  Trash2,
} from 'lucide-react';
import {
  CAREER_BY_ID,
  CAREERS,
  CATEGORY_BY_ID,
  buildCareerRoadmap,
  computeProfileMatches,
} from '../data/careers';
import { OPPORTUNITY_PORTALS } from '../data/opportunities';
import { LEARNING_RESOURCES } from '../data/resources';
import { SKILL_MODULES } from '../data/skills';
import type { PathBloomState } from '../hooks/usePathBloomState';
import type { NavSection } from '../types/pathbloom';
import { ResilientImage } from './ResilientImage';

interface DashboardViewProps {
  state: PathBloomState;
  onNavigate: (section: NavSection) => void;
  onOpenCareer: (careerId: string) => void;
  onOpenRoadmap: (careerId: string) => void;
  onAddGoal: (goal: string) => void;
  onRemoveGoal: (goal: string) => void;
}

export function DashboardView({
  state,
  onNavigate,
  onOpenCareer,
  onOpenRoadmap,
  onAddGoal,
  onRemoveGoal,
}: DashboardViewProps) {
  const [newGoal, setNewGoal] = useState('');
  const { profile } = state;

  const activeCareer = CAREER_BY_ID[state.selectedCareerId] || CAREERS[0];
  const activeRoadmap = useMemo(() => buildCareerRoadmap(activeCareer), [activeCareer]);
  const completedForActive = state.completedMilestones[activeCareer.id] || [];
  const roadmapPct = Math.round((completedForActive.length / activeRoadmap.length) * 100);

  const recommendedMatches = useMemo(() => computeProfileMatches(profile).slice(0, 4), [profile]);

  const suggestedSkills = useMemo(() => {
    const learnLower = profile.skillsToLearn.map((s) => s.toLowerCase());
    return [...SKILL_MODULES]
      .sort((a, b) => {
        const aHit = learnLower.some((l) => a.name.toLowerCase().includes(l) || l.includes(a.category.toLowerCase())) ? 1 : 0;
        const bHit = learnLower.some((l) => b.name.toLowerCase().includes(l) || l.includes(b.category.toLowerCase())) ? 1 : 0;
        return bHit - aHit;
      })
      .slice(0, 4);
  }, [profile.skillsToLearn]);

  const featuredModern = useMemo(
    () => CAREERS.filter((c) => c.categoryId === 'emerging-fields' || c.categoryId === 'ai-data').slice(0, 4),
    [],
  );

  const upcomingHackathons = useMemo(
    () => OPPORTUNITY_PORTALS.filter((o) => o.category === 'Hackathon' || o.category === 'Ideathon').slice(0, 3),
    [],
  );

  const internshipPortals = useMemo(
    () => OPPORTUNITY_PORTALS.filter((o) => o.category === 'Internship Portal' || o.category === 'Research').slice(0, 3),
    [],
  );

  const freeResources = useMemo(
    () => LEARNING_RESOURCES.filter((r) => r.accessType === 'Completely Free').slice(0, 4),
    [],
  );

  const totalMilestonesCompleted = Object.values(state.completedMilestones).reduce(
    (sum, list) => sum + list.length,
    0,
  );

  const handleGoalSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!newGoal.trim()) return;
    onAddGoal(newGoal);
    setNewGoal('');
  };

  return (
    <div className="mx-auto max-w-7xl space-y-8">
      {/* Hero Banner */}
      <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900">
        <div className="grid grid-cols-1 items-stretch lg:grid-cols-12">
          <div className="flex flex-col justify-between p-6 sm:p-8 lg:col-span-7">
            <div>
              <p className="text-sm font-medium text-violet-700 dark:text-violet-400">
                {profile.educationLevel} · {profile.degreeBranch}
              </p>
              <h1 className="mt-2 font-display text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl lg:text-4xl dark:text-white">
                Welcome back, {profile.name || 'Student'}. Let’s build your next step.
              </h1>
              <p className="mt-3 max-w-xl text-base leading-relaxed text-slate-600 dark:text-slate-300">
                Discover your path. Build your future. Explore {CAREERS.length} careers in plain English,
                follow step-by-step roadmaps, practice with verified free courses, and ask Bloom whenever you feel stuck.
              </p>
            </div>

            <div className="mt-6 flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={() => onNavigate('careers')}
                className="inline-flex items-center gap-2 rounded-lg bg-violet-700 px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-violet-800 whitespace-nowrap"
              >
                <Compass className="h-4 w-4" />
                Explore Careers
              </button>
              <button
                type="button"
                onClick={() => onNavigate('mentor')}
                className="inline-flex items-center gap-2 rounded-lg border border-slate-300 bg-white px-4 py-2.5 text-sm font-semibold text-slate-800 transition-colors hover:bg-slate-50 whitespace-nowrap dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100 dark:hover:bg-slate-800"
              >
                <MessageSquareHeart className="h-4 w-4 text-emerald-600 dark:text-emerald-400" />
                Talk to AI Mentor
              </button>
              {!profile.onboardingCompleted && (
                <button
                  type="button"
                  onClick={() => onNavigate('profile')}
                  className="text-sm font-medium text-violet-700 underline underline-offset-4 hover:text-violet-900 whitespace-nowrap dark:text-violet-400"
                >
                  Personalize my profile
                </button>
              )}
            </div>
          </div>

          <div className="relative min-h-[220px] lg:col-span-5">
            <ResilientImage
              src="/src/assets/images/hero_pathbloom_workspace_1796277413032.jpg"
              alt="PathBloom student career workspace illustration"
              fallbackLabel="PathBloom Career Studio"
              className="h-full w-full object-cover"
            />
          </div>
        </div>
      </section>

      {/* Full-width 4-metric strip below hero */}
      <section aria-label="Journey summary" className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <div className="rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
          <p className="text-xs font-medium text-slate-500 dark:text-slate-400">Active Career Roadmap</p>
          <p className="mt-1 font-display text-lg font-bold text-slate-900 truncate dark:text-white">
            {activeCareer.title}
          </p>
          <p className="mt-1 font-mono text-xs tabular-nums text-emerald-700 dark:text-emerald-400">
            {completedForActive.length} / {activeRoadmap.length} stages ({roadmapPct}%)
          </p>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
          <p className="text-xs font-medium text-slate-500 dark:text-slate-400">Milestones Finished</p>
          <p className="mt-1 font-mono text-2xl font-bold tabular-nums text-slate-900 dark:text-white">
            {totalMilestonesCompleted}
          </p>
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">Across saved career paths</p>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
          <p className="text-xs font-medium text-slate-500 dark:text-slate-400">Skills & Projects</p>
          <p className="mt-1 font-mono text-2xl font-bold tabular-nums text-slate-900 dark:text-white">
            {state.completedSkills.length} / {state.completedProjects.length}
          </p>
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">Guides done · Projects logged</p>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
          <p className="text-xs font-medium text-slate-500 dark:text-slate-400">Saved Opportunities</p>
          <p className="mt-1 font-mono text-2xl font-bold tabular-nums text-slate-900 dark:text-white">
            {state.bookmarkedOpportunities.length + state.personalReminders.length}
          </p>
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">Bookmarks & reminders</p>
        </div>
      </section>

      {/* Career Journey Progress + Active Goals */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <section className="rounded-2xl border border-slate-200 bg-white p-6 lg:col-span-7 dark:border-slate-800 dark:bg-slate-900">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="font-display text-lg font-bold text-slate-900 dark:text-white">
                Career Journey Progress
              </h2>
              <p className="text-sm text-slate-500 dark:text-slate-400">
                {activeCareer.title} · 9-stage growth map
              </p>
            </div>
            <button
              type="button"
              onClick={() => onOpenRoadmap(activeCareer.id)}
              className="inline-flex items-center gap-1.5 rounded-lg bg-slate-900 px-3.5 py-2 text-xs font-semibold text-white hover:bg-slate-800 whitespace-nowrap dark:bg-violet-700 dark:hover:bg-violet-800"
            >
              <Map className="h-3.5 w-3.5" />
              Open Full Roadmap
            </button>
          </div>

          <div className="mt-5">
            <div className="flex items-center justify-between text-xs font-medium text-slate-600 dark:text-slate-300">
              <span>Overall readiness steps checked</span>
              <span className="font-mono tabular-nums">{roadmapPct}%</span>
            </div>
            <div className="mt-2 h-2.5 w-full overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800">
              <div
                className="h-full rounded-full bg-gradient-to-r from-violet-600 to-emerald-600 transition-all duration-300"
                style={{ width: `${roadmapPct}%` }}
              />
            </div>
          </div>

          {/* Interactive SVG step progress chart */}
          <div className="mt-6 grid grid-cols-3 gap-2.5 sm:grid-cols-9">
            {activeRoadmap.map((step) => {
              const done = completedForActive.includes(step.id);
              return (
                <button
                  key={step.id}
                  type="button"
                  onClick={() => onOpenRoadmap(activeCareer.id)}
                  title={`${step.stageNumber}. ${step.stageName}`}
                  className={`flex flex-col items-center rounded-lg border p-2.5 text-center transition-colors ${
                    done
                      ? 'border-emerald-300 bg-emerald-50 text-emerald-900 dark:border-emerald-800 dark:bg-emerald-950/40 dark:text-emerald-200'
                      : 'border-slate-200 bg-slate-50 text-slate-600 hover:border-violet-300 dark:border-slate-800 dark:bg-slate-950 dark:text-slate-400'
                  }`}
                >
                  <span className="font-mono text-xs font-semibold tabular-nums">
                    {done ? 'Done' : `0${step.stageNumber}`}
                  </span>
                  <span className="mt-1 line-clamp-2 text-[11px] leading-tight">
                    {step.stageName}
                  </span>
                </button>
              );
            })}
          </div>
        </section>

        <section className="rounded-2xl border border-slate-200 bg-white p-6 lg:col-span-5 dark:border-slate-800 dark:bg-slate-900">
          <h2 className="font-display text-lg font-bold text-slate-900 dark:text-white">
            Active Learning Goals
          </h2>
          <p className="text-sm text-slate-500 dark:text-slate-400">
            Keep 2 or 3 tiny weekly steps to build steady momentum.
          </p>

          <form onSubmit={handleGoalSubmit} className="mt-4 flex gap-2">
            <input
              type="text"
              value={newGoal}
              onChange={(e) => setNewGoal(e.target.value)}
              placeholder="Add a weekly goal..."
              aria-label="Add a weekly learning goal"
              className="min-w-0 flex-1 rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-violet-600 focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-white"
            />
            <button
              type="submit"
              className="inline-flex items-center gap-1 rounded-lg bg-violet-700 px-3.5 py-2 text-sm font-medium text-white hover:bg-violet-800 whitespace-nowrap shrink-0"
            >
              <Plus className="h-4 w-4" />
              Add
            </button>
          </form>

          <ul className="mt-4 divide-y divide-slate-100 dark:divide-slate-800">
            {state.activeGoals.length === 0 ? (
              <li className="py-4 text-sm text-slate-500 dark:text-slate-400">
                No goals added yet. Type a small goal above to start tracking.
              </li>
            ) : (
              state.activeGoals.map((goal) => (
                <li key={goal} className="flex items-start justify-between gap-3 py-2.5 text-sm">
                  <span className="text-slate-700 dark:text-slate-200 leading-snug">{goal}</span>
                  <button
                    type="button"
                    onClick={() => onRemoveGoal(goal)}
                    aria-label={`Remove goal: ${goal}`}
                    className="rounded p-1 text-slate-400 hover:bg-slate-100 hover:text-red-600 dark:hover:bg-slate-800"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </li>
              ))
            )}
          </ul>
        </section>
      </div>

      {/* Recommended Careers & Skills to Learn Next */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <section className="rounded-2xl border border-slate-200 bg-white p-6 lg:col-span-7 dark:border-slate-800 dark:bg-slate-900">
          <div className="flex items-center justify-between gap-3">
            <div>
              <h2 className="font-display text-lg font-bold text-slate-900 dark:text-white">
                Recommended Career Paths
              </h2>
              <p className="text-sm text-slate-500 dark:text-slate-400">
                Matched from your interests ({profile.interests.slice(0, 3).join(', ')})
              </p>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('careers')}
              className="inline-flex items-center gap-1 text-sm font-semibold text-violet-700 hover:text-violet-900 whitespace-nowrap dark:text-violet-400"
            >
              View all {CAREERS.length}
              <ArrowRight className="h-4 w-4" />
            </button>
          </div>

          <div className="mt-4 divide-y divide-slate-100 dark:divide-slate-800">
            {recommendedMatches.map(({ career, reason }) => {
              const cat = CATEGORY_BY_ID[career.categoryId];
              return (
                <div key={career.id} className="flex flex-col gap-2 py-3.5 sm:flex-row sm:items-center sm:justify-between">
                  <div className="min-w-0">
                    <p className="text-xs text-slate-500 dark:text-slate-400">
                      {cat?.name} · {career.difficulty} · {career.qualificationType}
                    </p>
                    <h3 className="mt-0.5 font-display text-base font-semibold text-slate-900 dark:text-white">
                      {career.title}
                    </h3>
                    <p className="mt-0.5 text-sm text-slate-600 dark:text-slate-300 line-clamp-2">
                      {reason}
                    </p>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={() => onOpenCareer(career.id)}
                      className="rounded-lg border border-slate-300 px-3 py-1.5 text-xs font-semibold text-slate-800 hover:bg-slate-50 whitespace-nowrap dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
                    >
                      Explore
                    </button>
                    <button
                      type="button"
                      onClick={() => onOpenRoadmap(career.id)}
                      className="rounded-lg bg-violet-700 px-3 py-1.5 text-xs font-semibold text-white hover:bg-violet-800 whitespace-nowrap"
                    >
                      Roadmap
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        <section className="rounded-2xl border border-slate-200 bg-white p-6 lg:col-span-5 dark:border-slate-800 dark:bg-slate-900">
          <div className="flex items-center justify-between gap-3">
            <div>
              <h2 className="font-display text-lg font-bold text-slate-900 dark:text-white">
                Skills to Learn Next
              </h2>
              <p className="text-sm text-slate-500 dark:text-slate-400">
                Beginner-friendly building blocks
              </p>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('skills')}
              className="inline-flex items-center gap-1 text-sm font-semibold text-violet-700 hover:text-violet-900 whitespace-nowrap dark:text-violet-400"
            >
              Skill Builder
              <ArrowRight className="h-4 w-4" />
            </button>
          </div>

          <div className="mt-4 divide-y divide-slate-100 dark:divide-slate-800">
            {suggestedSkills.map((skill) => {
              const done = state.completedSkills.includes(skill.id);
              return (
                <div key={skill.id} className="py-3">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs text-slate-500 dark:text-slate-400">
                      {skill.category} · {skill.difficulty}
                    </span>
                    {done && (
                      <span className="inline-flex items-center gap-1 text-xs font-medium text-emerald-700 dark:text-emerald-400">
                        <CheckCircle2 className="h-3.5 w-3.5" />
                        Completed
                      </span>
                    )}
                  </div>
                  <h3 className="mt-0.5 font-display text-sm font-semibold text-slate-900 dark:text-white">
                    {skill.name}
                  </h3>
                  <p className="mt-0.5 text-xs text-slate-600 dark:text-slate-300 line-clamp-2">
                    {skill.simpleExplanation}
                  </p>
                </div>
              );
            })}
          </div>
        </section>
      </div>

      {/* Featured Modern Professions */}
      <section className="rounded-2xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="font-display text-lg font-bold text-slate-900 dark:text-white">
              Featured Modern & Emerging Professions
            </h2>
            <p className="text-sm text-slate-500 dark:text-slate-400">
              Fast-growing roles shaping science, climate, robotics, and software
            </p>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('careers')}
            className="text-sm font-semibold text-violet-700 hover:text-violet-900 whitespace-nowrap dark:text-violet-400"
          >
            Browse all 12 industries
          </button>
        </div>

        <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {featuredModern.map((career) => (
            <button
              key={career.id}
              type="button"
              onClick={() => onOpenCareer(career.id)}
              className="flex flex-col justify-between rounded-xl border border-slate-200 p-4 text-left transition-colors hover:border-violet-400 hover:bg-slate-50/70 dark:border-slate-800 dark:hover:border-violet-600 dark:hover:bg-slate-800/40"
            >
              <div>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  {CATEGORY_BY_ID[career.categoryId]?.name}
                </p>
                <h3 className="mt-1 font-display text-base font-semibold text-slate-900 dark:text-white">
                  {career.title}
                </h3>
                <p className="mt-1.5 text-sm text-slate-600 dark:text-slate-300 line-clamp-3">
                  {career.whatTheyDo}
                </p>
              </div>
              <span className="mt-3 inline-flex items-center gap-1 text-xs font-semibold text-violet-700 dark:text-violet-400">
                Read career guide
                <ArrowRight className="h-3.5 w-3.5" />
              </span>
            </button>
          ))}
        </div>
      </section>

      {/* Hackathons & Internships + Free Resources + Recent Activity */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <section className="rounded-2xl border border-slate-200 bg-white p-6 lg:col-span-4 dark:border-slate-800 dark:bg-slate-900">
          <div className="flex items-center justify-between gap-2">
            <h2 className="font-display text-base font-bold text-slate-900 dark:text-white">
              Hackathons & Internships
            </h2>
            <button
              type="button"
              onClick={() => onNavigate('opportunities')}
              className="text-xs font-semibold text-violet-700 hover:underline whitespace-nowrap dark:text-violet-400"
            >
              Opportunity Hub
            </button>
          </div>
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
            Verified official portals (check links for live dates)
          </p>

          <div className="mt-4 space-y-4">
            <div>
              <p className="text-xs font-semibold text-slate-700 dark:text-slate-200">
                Hackathons & Ideathons
              </p>
              <ul className="mt-1.5 space-y-2">
                {upcomingHackathons.map((opp) => (
                  <li key={opp.id} className="flex items-center justify-between gap-2 text-sm">
                    <span className="truncate text-slate-700 dark:text-slate-300">{opp.name}</span>
                    <a
                      href={opp.officialUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 text-xs font-medium text-violet-700 hover:underline shrink-0 dark:text-violet-400"
                    >
                      Portal <ExternalLink className="h-3 w-3" />
                    </a>
                  </li>
                ))}
              </ul>
            </div>

            <div className="border-t border-slate-100 pt-3 dark:border-slate-800">
              <p className="text-xs font-semibold text-slate-700 dark:text-slate-200">
                Recommended Internship & Research Portals
              </p>
              <ul className="mt-1.5 space-y-2">
                {internshipPortals.map((opp) => (
                  <li key={opp.id} className="flex items-center justify-between gap-2 text-sm">
                    <span className="truncate text-slate-700 dark:text-slate-300">{opp.name}</span>
                    <a
                      href={opp.officialUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 text-xs font-medium text-emerald-700 hover:underline shrink-0 dark:text-emerald-400"
                    >
                      Visit <ExternalLink className="h-3 w-3" />
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </section>

        <section className="rounded-2xl border border-slate-200 bg-white p-6 lg:col-span-4 dark:border-slate-800 dark:bg-slate-900">
          <div className="flex items-center justify-between gap-2">
            <h2 className="font-display text-base font-bold text-slate-900 dark:text-white">
              Free Learning Resources
            </h2>
            <button
              type="button"
              onClick={() => onNavigate('resources')}
              className="text-xs font-semibold text-violet-700 hover:underline whitespace-nowrap dark:text-violet-400"
            >
              All resources
            </button>
          </div>
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
            100% free trusted platforms
          </p>

          <ul className="mt-4 divide-y divide-slate-100 dark:divide-slate-800">
            {freeResources.map((res) => (
              <li key={res.id} className="py-2.5">
                <a
                  href={res.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="group flex items-start justify-between gap-2"
                >
                  <div className="min-w-0">
                    <p className="text-sm font-medium text-slate-900 group-hover:text-violet-700 truncate dark:text-white dark:group-hover:text-violet-400">
                      {res.title}
                    </p>
                    <p className="text-xs text-slate-500 dark:text-slate-400">
                      {res.provider} · {res.difficulty}
                    </p>
                  </div>
                  <BookOpen className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600 dark:text-emerald-400" />
                </a>
              </li>
            ))}
          </ul>
        </section>

        <section className="rounded-2xl border border-slate-200 bg-white p-6 lg:col-span-4 dark:border-slate-800 dark:bg-slate-900">
          <div className="flex items-center justify-between gap-2">
            <h2 className="font-display text-base font-bold text-slate-900 dark:text-white">
              Recent Activity
            </h2>
            <Briefcase className="h-4 w-4 text-slate-400" />
          </div>
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
            Your latest steps on PathBloom
          </p>

          <ul className="mt-4 divide-y divide-slate-100 dark:divide-slate-800">
            {state.recentActivity.slice(0, 5).map((act) => (
              <li key={act.id} className="flex items-start justify-between gap-2 py-2.5 text-xs">
                <span className="text-slate-700 dark:text-slate-300 leading-snug">{act.label}</span>
                <span className="font-mono text-slate-400 whitespace-nowrap shrink-0">
                  {act.timestamp}
                </span>
              </li>
            ))}
          </ul>
        </section>
      </div>
    </div>
  );
}
