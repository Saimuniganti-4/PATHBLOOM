import { useState, type FormEvent } from 'react';
import { CheckCircle2, Info, RotateCcw, Save } from 'lucide-react';
import { CAREER_CATEGORIES } from '../data/careers';
import type { NavSection, StudentProfile } from '../types/pathbloom';

interface ProfileViewProps {
  profile: StudentProfile;
  onSaveProfile: (profile: StudentProfile) => void;
  onResetAll: () => void;
  onNavigate: (section: NavSection) => void;
}

const EDUCATION_LEVELS = [
  'Middle / High School',
  'Diploma / Polytechnic',
  'Undergraduate Student',
  'Postgraduate Student',
  'Recent Graduate / Self-Learner',
];

const YEAR_OPTIONS = ['1st Year', '2nd Year', '3rd Year', '4th Year', 'Final Year', 'Graduated / Exploring'];

const QUICK_INTERESTS = [
  'coding',
  'ai',
  'design',
  'writing',
  'numbers',
  'biology',
  'space',
  'clean-energy',
  'robots',
  'business',
  'helping',
  'security',
  'games',
  'law',
];

const QUICK_SUBJECTS = [
  'Math',
  'Computer Science',
  'Physics',
  'Biology',
  'Chemistry',
  'Economics',
  'Design & Art',
  'English & Writing',
  'Civics & Law',
  'Business Studies',
];

const WORK_STYLES = [
  'Hands-on building in small collaborative teams',
  'Deep quiet research and independent problem solving',
  'Talking with people, teaching, or leading groups',
  'Visual crafting, storytelling, and creative studio work',
  'Fieldwork, labs, or physical hardware testing',
];

function parseCommaList(text: string): string[] {
  return text
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean);
}

export function ProfileView({ profile, onSaveProfile, onResetAll, onNavigate }: ProfileViewProps) {
  const [name, setName] = useState(profile.name);
  const [educationLevel, setEducationLevel] = useState(profile.educationLevel);
  const [degreeBranch, setDegreeBranch] = useState(profile.degreeBranch);
  const [yearOfStudy, setYearOfStudy] = useState(profile.yearOfStudy);
  const [interests, setInterests] = useState<string[]>(profile.interests);
  const [customInterestsText, setCustomInterestsText] = useState(
    profile.interests.filter((i) => !QUICK_INTERESTS.includes(i)).join(', '),
  );
  const [favoriteSubjects, setFavoriteSubjects] = useState<string[]>(profile.favoriteSubjects);
  const [currentSkillsText, setCurrentSkillsText] = useState(profile.currentSkills.join(', '));
  const [skillsToLearnText, setSkillsToLearnText] = useState(profile.skillsToLearn.join(', '));
  const [preferredIndustries, setPreferredIndustries] = useState<string[]>(profile.preferredIndustries);
  const [careerGoals, setCareerGoals] = useState(profile.careerGoals);
  const [workStyle, setWorkStyle] = useState(profile.workStyle);
  const [locationPreference, setLocationPreference] = useState(profile.locationPreference);

  const [errorMsg, setErrorMsg] = useState('');
  const [savedBanner, setSavedBanner] = useState(false);
  const [confirmReset, setConfirmReset] = useState(false);

  const toggleItem = (list: string[], setter: (next: string[]) => void, item: string) => {
    setter(list.includes(item) ? list.filter((i) => i !== item) : [...list, item]);
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    setSavedBanner(false);

    if (!name.trim()) {
      setErrorMsg('Please enter your name or a friendly nickname so we can personalize your dashboard.');
      return;
    }

    const combinedInterests = Array.from(
      new Set([...interests, ...parseCommaList(customInterestsText.toLowerCase())]),
    );

    if (combinedInterests.length === 0) {
      setErrorMsg('Pick at least one interest so PathBloom can recommend relevant careers.');
      return;
    }

    onSaveProfile({
      name: name.trim(),
      educationLevel,
      degreeBranch: degreeBranch.trim() || 'Exploring multiple branches',
      yearOfStudy,
      interests: combinedInterests,
      favoriteSubjects,
      currentSkills: parseCommaList(currentSkillsText),
      skillsToLearn: parseCommaList(skillsToLearnText),
      preferredIndustries,
      careerGoals: careerGoals.trim(),
      workStyle,
      locationPreference: locationPreference.trim() || 'Flexible',
      onboardingCompleted: true,
    });

    setSavedBanner(true);
  };

  return (
    <div className="mx-auto max-w-4xl space-y-8">
      <div>
        <h1 className="font-display text-2xl font-bold tracking-tight text-slate-900 dark:text-white sm:text-3xl">
          Your Student Profile
        </h1>
        <p className="mt-2 text-base text-slate-600 dark:text-slate-300 leading-relaxed">
          Tell PathBloom about your interests, subjects, and goals. Everything here shapes your
          recommended careers, skill suggestions, and AI Mentor advice—and you can change it anytime.
        </p>
      </div>

      <form
        onSubmit={handleSubmit}
        className="space-y-8 rounded-2xl border border-slate-200 bg-white p-6 sm:p-8 dark:border-slate-800 dark:bg-slate-900"
      >
        {errorMsg && (
          <div
            role="alert"
            className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm font-medium text-red-800 dark:border-red-900/50 dark:bg-red-950/40 dark:text-red-200"
          >
            {errorMsg}
          </div>
        )}

        {savedBanner && (
          <div
            role="status"
            className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-900 dark:border-emerald-900/50 dark:bg-emerald-950/40 dark:text-emerald-200"
          >
            <div className="flex items-center gap-2 font-medium">
              <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600 dark:text-emerald-400" />
              <span>Profile saved! Your dashboard and career suggestions are now updated.</span>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('careers')}
              className="rounded-lg bg-emerald-700 px-3 py-1.5 text-xs font-medium text-white hover:bg-emerald-800 whitespace-nowrap"
            >
              See Matching Careers
            </button>
          </div>
        )}

        <section className="space-y-4">
          <h2 className="font-display text-lg font-semibold text-slate-900 dark:text-white">
            01. About Your Studies
          </h2>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="pb-name" className="block text-sm font-medium text-slate-700 dark:text-slate-200">
                Your Name
              </label>
              <input
                id="pb-name"
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g., Maya or Aarav"
                className="mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:border-violet-600 focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-white"
              />
            </div>

            <div>
              <label htmlFor="pb-edu" className="block text-sm font-medium text-slate-700 dark:text-slate-200">
                Education Level
              </label>
              <select
                id="pb-edu"
                value={educationLevel}
                onChange={(e) => setEducationLevel(e.target.value)}
                className="mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:border-violet-600 focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-white"
              >
                {EDUCATION_LEVELS.map((lvl) => (
                  <option key={lvl} value={lvl}>
                    {lvl}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor="pb-branch" className="block text-sm font-medium text-slate-700 dark:text-slate-200">
                Degree, Stream, or Branch
              </label>
              <input
                id="pb-branch"
                type="text"
                value={degreeBranch}
                onChange={(e) => setDegreeBranch(e.target.value)}
                placeholder="e.g., B.Tech Computer Science, Commerce, Biology, High School"
                className="mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:border-violet-600 focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-white"
              />
            </div>

            <div>
              <label htmlFor="pb-year" className="block text-sm font-medium text-slate-700 dark:text-slate-200">
                Year of Study
              </label>
              <select
                id="pb-year"
                value={yearOfStudy}
                onChange={(e) => setYearOfStudy(e.target.value)}
                className="mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:border-violet-600 focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-white"
              >
                {YEAR_OPTIONS.map((y) => (
                  <option key={y} value={y}>
                    {y}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </section>

        <hr className="border-slate-200 dark:border-slate-800" />

        <section className="space-y-4">
          <h2 className="font-display text-lg font-semibold text-slate-900 dark:text-white">
            02. Interests & Favorite Subjects
          </h2>

          <div>
            <span className="block text-sm font-medium text-slate-700 dark:text-slate-200">
              Select topics you enjoy exploring
            </span>
            <div className="mt-2 flex flex-wrap gap-2">
              {QUICK_INTERESTS.map((item) => {
                const selected = interests.includes(item);
                return (
                  <button
                    key={item}
                    type="button"
                    onClick={() => toggleItem(interests, setInterests, item)}
                    className={`rounded-lg border px-3 py-1.5 text-sm font-medium transition-colors capitalize whitespace-nowrap ${
                      selected
                        ? 'border-violet-700 bg-violet-700 text-white'
                        : 'border-slate-200 bg-slate-50 text-slate-700 hover:border-slate-300 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200'
                    }`}
                  >
                    {item.replace('-', ' ')}
                  </button>
                );
              })}
            </div>
            <label htmlFor="pb-custom-int" className="mt-3 block text-xs text-slate-500 dark:text-slate-400">
              Add any extra interests separated by commas (optional)
            </label>
            <input
              id="pb-custom-int"
              type="text"
              value={customInterestsText}
              onChange={(e) => setCustomInterestsText(e.target.value)}
              placeholder="e.g., music, healthcare, photography, sustainability"
              className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-sm text-slate-900 focus:border-violet-600 focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-white"
            />
          </div>

          <div>
            <span className="block text-sm font-medium text-slate-700 dark:text-slate-200">
              Favorite school or college subjects
            </span>
            <div className="mt-2 flex flex-wrap gap-2">
              {QUICK_SUBJECTS.map((subj) => {
                const selected = favoriteSubjects.includes(subj);
                return (
                  <button
                    key={subj}
                    type="button"
                    onClick={() => toggleItem(favoriteSubjects, setFavoriteSubjects, subj)}
                    className={`rounded-lg border px-3 py-1.5 text-sm font-medium transition-colors whitespace-nowrap ${
                      selected
                        ? 'border-emerald-700 bg-emerald-700 text-white'
                        : 'border-slate-200 bg-slate-50 text-slate-700 hover:border-slate-300 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200'
                    }`}
                  >
                    {subj}
                  </button>
                );
              })}
            </div>
          </div>
        </section>

        <hr className="border-slate-200 dark:border-slate-800" />

        <section className="space-y-4">
          <h2 className="font-display text-lg font-semibold text-slate-900 dark:text-white">
            03. Skills & Preferred Industries
          </h2>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="pb-cur-skills" className="block text-sm font-medium text-slate-700 dark:text-slate-200">
                Skills you already have (comma-separated)
              </label>
              <input
                id="pb-cur-skills"
                type="text"
                value={currentSkillsText}
                onChange={(e) => setCurrentSkillsText(e.target.value)}
                placeholder="e.g., Excel, Python basics, Drawing, Public speaking"
                className="mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:border-violet-600 focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-white"
              />
            </div>

            <div>
              <label htmlFor="pb-learn-skills" className="block text-sm font-medium text-slate-700 dark:text-slate-200">
                Skills you want to learn next (comma-separated)
              </label>
              <input
                id="pb-learn-skills"
                type="text"
                value={skillsToLearnText}
                onChange={(e) => setSkillsToLearnText(e.target.value)}
                placeholder="e.g., SQL, UI/UX Design, Machine Learning"
                className="mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:border-violet-600 focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-white"
              />
            </div>
          </div>

          <div>
            <span className="block text-sm font-medium text-slate-700 dark:text-slate-200">
              Industries you are curious about
            </span>
            <div className="mt-2 grid grid-cols-1 gap-2 sm:grid-cols-2">
              {CAREER_CATEGORIES.map((cat) => {
                const selected = preferredIndustries.includes(cat.name);
                return (
                  <button
                    key={cat.id}
                    type="button"
                    onClick={() => toggleItem(preferredIndustries, setPreferredIndustries, cat.name)}
                    className={`flex items-center justify-between rounded-lg border px-3 py-2 text-left text-sm transition-colors ${
                      selected
                        ? 'border-violet-700 bg-violet-50 text-violet-950 font-medium dark:border-violet-500 dark:bg-violet-950/50 dark:text-violet-100'
                        : 'border-slate-200 text-slate-700 hover:bg-slate-50 dark:border-slate-800 dark:text-slate-300 dark:hover:bg-slate-800/60'
                    }`}
                  >
                    <span className="truncate">{cat.name}</span>
                    {selected && <CheckCircle2 className="h-4 w-4 shrink-0 text-violet-700 dark:text-violet-400" />}
                  </button>
                );
              })}
            </div>
          </div>
        </section>

        <hr className="border-slate-200 dark:border-slate-800" />

        <section className="space-y-4">
          <h2 className="font-display text-lg font-semibold text-slate-900 dark:text-white">
            04. Goals, Work Style & Location
          </h2>
          <div>
            <label htmlFor="pb-goals" className="block text-sm font-medium text-slate-700 dark:text-slate-200">
              Your current career or learning goal
            </label>
            <textarea
              id="pb-goals"
              rows={3}
              value={careerGoals}
              onChange={(e) => setCareerGoals(e.target.value)}
              placeholder="e.g., I want to explore careers outside my branch and build 2 real beginner projects this year."
              className="mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:border-violet-600 focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-white"
            />
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="pb-workstyle" className="block text-sm font-medium text-slate-700 dark:text-slate-200">
                Preferred Work Style
              </label>
              <select
                id="pb-workstyle"
                value={workStyle}
                onChange={(e) => setWorkStyle(e.target.value)}
                className="mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:border-violet-600 focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-white"
              >
                {WORK_STYLES.map((ws) => (
                  <option key={ws} value={ws}>
                    {ws}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor="pb-loc" className="block text-sm font-medium text-slate-700 dark:text-slate-200">
                Geographic / Work Mode Preference
              </label>
              <input
                id="pb-loc"
                type="text"
                value={locationPreference}
                onChange={(e) => setLocationPreference(e.target.value)}
                placeholder="e.g., Remote, Hybrid, Local city, Open to relocate"
                className="mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:border-violet-600 focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-white"
              />
            </div>
          </div>
        </section>

        <div className="flex flex-wrap items-center justify-between gap-4 pt-2">
          <button
            type="submit"
            className="inline-flex items-center gap-2 rounded-lg bg-violet-700 px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-violet-800 whitespace-nowrap"
          >
            <Save className="h-4 w-4" />
            Save Student Profile
          </button>

          {!confirmReset ? (
            <button
              type="button"
              onClick={() => setConfirmReset(true)}
              className="inline-flex items-center gap-2 rounded-lg border border-slate-300 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-100 whitespace-nowrap dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
            >
              <RotateCcw className="h-4 w-4" />
              Reset Workspace Data
            </button>
          ) : (
            <div className="flex items-center gap-2">
              <span className="text-xs text-slate-600 dark:text-slate-400">Clear saved progress?</span>
              <button
                type="button"
                onClick={() => {
                  onResetAll();
                  setConfirmReset(false);
                }}
                className="rounded-lg bg-red-600 px-3 py-1.5 text-xs font-medium text-white hover:bg-red-700"
              >
                Confirm Reset
              </button>
              <button
                type="button"
                onClick={() => setConfirmReset(false)}
                className="rounded-lg border border-slate-300 px-3 py-1.5 text-xs font-medium text-slate-700 dark:border-slate-700 dark:text-slate-300"
              >
                Cancel
              </button>
            </div>
          )}
        </div>
      </form>

      <div className="flex items-start gap-3 rounded-2xl border border-slate-200 bg-white p-5 text-sm text-slate-600 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300">
        <Info className="mt-0.5 h-5 w-5 shrink-0 text-violet-700 dark:text-violet-400" />
        <div>
          <p className="font-semibold text-slate-900 dark:text-white">How your profile is saved</p>
          <p className="mt-1 leading-relaxed">
            PathBloom currently saves your profile, completed roadmap steps, goals, and project logs
            locally in your browser so you can start exploring right away without needing an account.
            To sync progress across phones and laptops later, you can connect a user login and database
            (such as Firebase or PostgreSQL).
          </p>
        </div>
      </div>
    </div>
  );
}
