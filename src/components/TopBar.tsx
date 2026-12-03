import { Menu, Moon, Sun, UserCircle2 } from 'lucide-react';
import type { NavSection } from '../types/pathbloom';

interface TopBarProps {
  activeSection: NavSection;
  onOpenMobileMenu: () => void;
  onNavigate: (section: NavSection) => void;
  darkMode: boolean;
  onToggleDarkMode: () => void;
  studentName: string;
}

const SECTION_TITLES: Record<NavSection, string> = {
  dashboard: 'Dashboard',
  careers: 'Discover Careers',
  roadmaps: 'Career Roadmaps',
  skills: 'Skill Builder',
  opportunities: 'Opportunity Hub',
  companies: 'Company Insights',
  resources: 'Free Resource Library',
  projects: 'Projects & Portfolio',
  mentor: 'AI Career Mentor',
  growth: 'Professional Growth',
  profile: 'Student Profile',
};

export function TopBar({
  activeSection,
  onOpenMobileMenu,
  onNavigate,
  darkMode,
  onToggleDarkMode,
  studentName,
}: TopBarProps) {
  return (
    <header className="sticky top-0 z-30 flex items-center justify-between gap-4 border-b border-slate-200 bg-white/95 px-4 py-3 backdrop-blur-sm sm:px-6 lg:px-8 dark:border-slate-800 dark:bg-slate-950/95">
      <div className="flex items-center gap-3 min-w-0">
        <button
          type="button"
          onClick={onOpenMobileMenu}
          aria-label="Open navigation menu"
          className="lg:hidden rounded-lg border border-slate-200 p-2 text-slate-700 hover:bg-slate-100 dark:border-slate-800 dark:text-slate-200 dark:hover:bg-slate-900"
        >
          <Menu className="h-5 w-5" />
        </button>
        <div className="min-w-0">
          <div className="flex items-center gap-2 text-sm text-slate-500 dark:text-slate-400">
            <span className="hidden sm:inline">PathBloom</span>
            <span className="hidden sm:inline" aria-hidden="true">/</span>
            <span className="font-display font-semibold text-slate-900 dark:text-white truncate">
              {SECTION_TITLES[activeSection]}
            </span>
          </div>
        </div>
      </div>

      <div className="flex items-center gap-2.5 shrink-0">
        <button
          type="button"
          onClick={onToggleDarkMode}
          aria-label={darkMode ? 'Switch to light theme' : 'Switch to dark theme'}
          className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-slate-200 text-slate-600 transition-colors hover:bg-slate-100 hover:text-slate-900 dark:border-slate-800 dark:text-slate-300 dark:hover:bg-slate-900 dark:hover:text-white"
        >
          {darkMode ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
        </button>

        <button
          type="button"
          onClick={() => onNavigate('profile')}
          className="inline-flex h-10 items-center gap-2 rounded-lg border border-slate-200 px-3 text-sm font-medium text-slate-700 transition-colors hover:bg-slate-100 whitespace-nowrap shrink-0 dark:border-slate-800 dark:text-slate-200 dark:hover:bg-slate-900"
        >
          <UserCircle2 className="h-4 w-4 text-violet-700 dark:text-violet-400" />
          <span className="max-w-[110px] truncate">{studentName || 'Profile'}</span>
        </button>

        <button
          type="button"
          onClick={() => onNavigate('mentor')}
          className="inline-flex h-10 items-center rounded-lg bg-violet-700 px-4 text-sm font-medium text-white transition-colors hover:bg-violet-800 whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-violet-600"
        >
          Ask AI Mentor
        </button>
      </div>
    </header>
  );
}
