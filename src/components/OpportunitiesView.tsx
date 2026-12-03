import { useMemo, useState, type FormEvent } from 'react';
import {
  BellPlus,
  Bookmark,
  BookmarkCheck,
  Calendar,
  ExternalLink,
  Info,
  Search,
  Trash2,
} from 'lucide-react';
import { OPPORTUNITY_PORTALS } from '../data/opportunities';
import type { OpportunityCategory, PersonalReminder } from '../types/pathbloom';

interface OpportunitiesViewProps {
  bookmarkedOpportunities: string[];
  personalReminders: PersonalReminder[];
  onToggleBookmark: (oppId: string, oppName: string) => void;
  onAddReminder: (reminder: Omit<PersonalReminder, 'id'>) => void;
  onRemoveReminder: (id: string) => void;
}

const CATEGORIES: Array<'All' | OpportunityCategory> = [
  'All',
  'Hackathon',
  'Ideathon',
  'Coding Competition',
  'Internship Portal',
  'Scholarship',
  'Research',
  'Workshop',
  'Conference',
];

export function OpportunitiesView({
  bookmarkedOpportunities,
  personalReminders,
  onToggleBookmark,
  onAddReminder,
  onRemoveReminder,
}: OpportunitiesViewProps) {
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState<'All' | OpportunityCategory>('All');
  const [modeFilter, setModeFilter] = useState<'All' | 'Online' | 'Offline' | 'Online & Offline'>('All');
  const [onlyBookmarked, setOnlyBookmarked] = useState(false);

  // Personal reminder form
  const [remTitle, setRemTitle] = useState('');
  const [remOrganizer, setRemOrganizer] = useState('');
  const [remCategory, setRemCategory] = useState<OpportunityCategory>('Hackathon');
  const [remDate, setRemDate] = useState('');
  const [remNotes, setRemNotes] = useState('');
  const [remError, setRemError] = useState('');

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return OPPORTUNITY_PORTALS.filter((opp) => {
      if (onlyBookmarked && !bookmarkedOpportunities.includes(opp.id)) return false;
      if (category !== 'All' && opp.category !== category) return false;
      if (modeFilter !== 'All' && opp.mode !== modeFilter) return false;
      if (!q) return true;
      return (
        opp.name.toLowerCase().includes(q) ||
        opp.organizer.toLowerCase().includes(q) ||
        opp.description.toLowerCase().includes(q) ||
        opp.eligibility.toLowerCase().includes(q)
      );
    });
  }, [search, category, modeFilter, onlyBookmarked, bookmarkedOpportunities]);

  const handleReminderSubmit = (e: FormEvent) => {
    e.preventDefault();
    setRemError('');
    if (!remTitle.trim() || !remDate) {
      setRemError('Please enter an event name and reminder deadline date.');
      return;
    }
    onAddReminder({
      title: remTitle.trim(),
      organizer: remOrganizer.trim() || 'Self-tracked',
      category: remCategory,
      deadlineDate: remDate,
      notes: remNotes.trim(),
    });
    setRemTitle('');
    setRemOrganizer('');
    setRemDate('');
    setRemNotes('');
  };

  return (
    <div className="mx-auto max-w-7xl space-y-6">
      <div>
        <h1 className="font-display text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl dark:text-white">
          Opportunity Hub
        </h1>
        <p className="mt-1.5 max-w-2xl text-base text-slate-600 dark:text-slate-300">
          Discover verified hackathons, ideathons, coding competitions, internships, scholarships, and research portals—and save personal deadline reminders.
        </p>
      </div>

      {/* Honest Live Feed Notice */}
      <div className="flex items-start gap-3 rounded-xl border border-amber-200 bg-amber-50/80 p-4 text-sm text-amber-950 dark:border-amber-900/60 dark:bg-amber-950/30 dark:text-amber-200">
        <Info className="mt-0.5 h-4 w-4 shrink-0 text-amber-700 dark:text-amber-400" />
        <div>
          <p className="font-semibold">Honest Notice on Live Deadlines</p>
          <p className="mt-0.5 leading-relaxed">
            PathBloom does not fabricate fake deadlines or invent pretend events. Because a live external event feed is not connected yet, this hub lists <strong>verified official program portals</strong> so you can check current cycle dates safely—plus a personal reminder tracker below once you spot a deadline you want to apply for.
          </p>
        </div>
      </div>

      {/* Personal Deadline Reminders */}
      <section className="rounded-2xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900">
        <div className="flex items-center gap-2">
          <BellPlus className="h-5 w-5 text-violet-700 dark:text-violet-400" />
          <h2 className="font-display text-lg font-bold text-slate-900 dark:text-white">
            Your Personal Deadline Reminders
          </h2>
        </div>
        <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
          Found an active hackathon or scholarship on an official portal? Save its deadline here.
        </p>

        <form onSubmit={handleReminderSubmit} className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-12">
          <input
            type="text"
            value={remTitle}
            onChange={(e) => setRemTitle(e.target.value)}
            placeholder="Opportunity name (e.g., Campus AI Hackathon)"
            aria-label="Opportunity name"
            className="sm:col-span-4 rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-violet-600 focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-white"
          />
          <input
            type="text"
            value={remOrganizer}
            onChange={(e) => setRemOrganizer(e.target.value)}
            placeholder="Organizer"
            aria-label="Organizer"
            className="sm:col-span-2 rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-violet-600 focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-white"
          />
          <select
            value={remCategory}
            onChange={(e) => setRemCategory(e.target.value as OpportunityCategory)}
            aria-label="Reminder category"
            className="sm:col-span-2 rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-violet-600 focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-white"
          >
            {CATEGORIES.filter((c) => c !== 'All').map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>
          <input
            type="date"
            value={remDate}
            onChange={(e) => setRemDate(e.target.value)}
            aria-label="Deadline date"
            className="sm:col-span-2 rounded-lg border border-slate-300 bg-white px-3 py-2 font-mono text-sm text-slate-900 focus:border-violet-600 focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-white"
          />
          <button
            type="submit"
            className="sm:col-span-2 rounded-lg bg-violet-700 px-4 py-2 text-sm font-semibold text-white hover:bg-violet-800 whitespace-nowrap"
          >
            Save Reminder
          </button>
          <input
            type="text"
            value={remNotes}
            onChange={(e) => setRemNotes(e.target.value)}
            placeholder="Optional notes (e.g., team of 3, need project link)"
            aria-label="Optional reminder notes"
            className="sm:col-span-12 rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-violet-600 focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-white"
          />
        </form>

        {remError && (
          <p role="alert" className="mt-2 text-xs font-medium text-red-600 dark:text-red-400">
            {remError}
          </p>
        )}

        {personalReminders.length > 0 && (
          <div className="mt-4 divide-y divide-slate-100 border-t border-slate-100 dark:divide-slate-800 dark:border-slate-800">
            {personalReminders.map((rem) => (
              <div key={rem.id} className="flex flex-wrap items-center justify-between gap-3 py-3 text-sm">
                <div>
                  <p className="font-semibold text-slate-900 dark:text-white">
                    {rem.title} <span className="font-normal text-slate-500">· {rem.organizer} · {rem.category}</span>
                  </p>
                  {rem.notes && <p className="text-xs text-slate-600 dark:text-slate-400">{rem.notes}</p>}
                </div>
                <div className="flex items-center gap-3">
                  <span className="inline-flex items-center gap-1 font-mono text-xs font-medium text-amber-700 dark:text-amber-400">
                    <Calendar className="h-3.5 w-3.5" />
                    Due {rem.deadlineDate}
                  </span>
                  <button
                    type="button"
                    onClick={() => onRemoveReminder(rem.id)}
                    aria-label={`Delete reminder ${rem.title}`}
                    className="rounded p-1 text-slate-400 hover:text-red-600"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Portal Search & Filters */}
      <div className="space-y-3 rounded-2xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900">
        <div className="grid grid-cols-1 gap-3 md:grid-cols-12">
          <div className="relative md:col-span-6">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search portals (e.g., NASA, MLH, Kaggle, research, scholarship)..."
              aria-label="Search opportunities"
              className="w-full rounded-lg border border-slate-300 bg-white py-2 pl-9 pr-3 text-sm text-slate-900 focus:border-violet-600 focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-white"
            />
          </div>

          <div className="md:col-span-3">
            <select
              value={modeFilter}
              onChange={(e) => setModeFilter(e.target.value as 'All' | 'Online' | 'Offline' | 'Online & Offline')}
              aria-label="Filter by mode"
              className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-violet-600 focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-white"
            >
              <option value="All">All Modes</option>
              <option value="Online">Online</option>
              <option value="Offline">Offline</option>
              <option value="Online & Offline">Online & Offline</option>
            </select>
          </div>

          <div className="md:col-span-3 flex items-center justify-end">
            <button
              type="button"
              onClick={() => setOnlyBookmarked((v) => !v)}
              className={`w-full rounded-lg border px-3 py-2 text-sm font-medium transition-colors ${
                onlyBookmarked
                  ? 'border-violet-700 bg-violet-700 text-white'
                  : 'border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300'
              }`}
            >
              Bookmarked ({bookmarkedOpportunities.length})
            </button>
          </div>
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
                  : 'bg-slate-100 text-slate-700 hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-300'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      {/* Portals Grid */}
      {filtered.length === 0 ? (
        <div className="rounded-2xl border border-slate-200 bg-white p-8 text-center dark:border-slate-800 dark:bg-slate-900">
          <p className="font-display font-semibold text-slate-900 dark:text-white">
            No opportunity portals match your filters
          </p>
          <button
            type="button"
            onClick={() => {
              setSearch('');
              setCategory('All');
              setModeFilter('All');
              setOnlyBookmarked(false);
            }}
            className="mt-3 rounded-lg bg-violet-700 px-4 py-2 text-xs font-semibold text-white"
          >
            Show All Portals
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {filtered.map((opp) => {
            const bookmarked = bookmarkedOpportunities.includes(opp.id);
            return (
              <div
                key={opp.id}
                className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900"
              >
                <div>
                  <div className="flex items-start justify-between gap-3">
                    <p className="text-xs text-slate-500 dark:text-slate-400">
                      {opp.category} · {opp.mode} · {opp.location}
                    </p>
                    <button
                      type="button"
                      onClick={() => onToggleBookmark(opp.id, opp.name)}
                      aria-label={bookmarked ? `Remove bookmark ${opp.name}` : `Bookmark ${opp.name}`}
                      className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-violet-700 dark:hover:bg-slate-800"
                    >
                      {bookmarked ? (
                        <BookmarkCheck className="h-4 w-4 text-emerald-600 dark:text-emerald-400" />
                      ) : (
                        <Bookmark className="h-4 w-4" />
                      )}
                    </button>
                  </div>

                  <h3 className="mt-1 font-display text-lg font-bold text-slate-900 dark:text-white">
                    {opp.name}
                  </h3>
                  <p className="text-xs font-medium text-violet-700 dark:text-violet-400">
                    Organized by {opp.organizer}
                  </p>
                  <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                    {opp.description}
                  </p>

                  <div className="mt-3 space-y-1 text-xs text-slate-600 dark:text-slate-400">
                    <p>
                      <strong className="text-slate-800 dark:text-slate-200">Eligibility:</strong> {opp.eligibility}
                    </p>
                    <p>
                      <strong className="text-slate-800 dark:text-slate-200">Schedule:</strong> {opp.scheduleNote}
                    </p>
                    <p className="text-emerald-700 dark:text-emerald-400 font-medium">
                      {opp.verificationStatus}
                    </p>
                  </div>
                </div>

                <div className="mt-4 border-t border-slate-100 pt-3 dark:border-slate-800">
                  <a
                    href={opp.officialUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 rounded-lg bg-slate-900 px-3.5 py-2 text-xs font-semibold text-white hover:bg-slate-800 dark:bg-violet-700 dark:hover:bg-violet-800"
                  >
                    Open Official Portal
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
