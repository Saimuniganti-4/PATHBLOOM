import {
  Award,
  BookOpen,
  Briefcase,
  Building2,
  Compass,
  FolderGit2,
  GraduationCap,
  LayoutDashboard,
  Map,
  MessageSquareHeart,
  Sparkles,
  UserCircle2,
  X,
} from 'lucide-react';
import type { NavSection } from '../types/pathbloom';
import { ResilientImage } from './ResilientImage';

interface SidebarProps {
  activeSection: NavSection;
  onSelectSection: (section: NavSection) => void;
  mobileOpen: boolean;
  onCloseMobile: () => void;
  studentName: string;
}

interface NavItemConfig {
  id: NavSection;
  label: string;
  icon: typeof LayoutDashboard;
}

const PRIMARY_NAV: NavItemConfig[] = [
  { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { id: 'careers', label: 'Discover Careers', icon: Compass },
  { id: 'roadmaps', label: 'Roadmaps', icon: Map },
  { id: 'skills', label: 'Skills', icon: GraduationCap },
  { id: 'opportunities', label: 'Opportunities', icon: Briefcase },
  { id: 'companies', label: 'Companies', icon: Building2 },
  { id: 'resources', label: 'Free Resources', icon: BookOpen },
  { id: 'projects', label: 'Projects', icon: FolderGit2 },
  { id: 'mentor', label: 'AI Mentor', icon: MessageSquareHeart },
];

const SECONDARY_NAV: NavItemConfig[] = [
  { id: 'growth', label: 'Career Growth', icon: Award },
  { id: 'profile', label: 'My Profile', icon: UserCircle2 },
];

export function Sidebar({
  activeSection,
  onSelectSection,
  mobileOpen,
  onCloseMobile,
  studentName,
}: SidebarProps) {
  const handleSelect = (id: NavSection) => {
    onSelectSection(id);
    onCloseMobile();
  };

  const navContent = (
    <div className="flex h-full flex-col justify-between bg-slate-950 px-4 py-5 text-slate-100">
      <div>
        <div className="flex items-center justify-between px-2 pb-5 border-b border-slate-800/80">
          <button
            type="button"
            onClick={() => handleSelect('dashboard')}
            className="flex items-center gap-3 text-left focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-violet-400 rounded-lg"
          >
            <ResilientImage
              src="/src/assets/images/mentor_avatar_bloom_1796277414061.jpg"
              alt="PathBloom emblem"
              className="h-9 w-9 rounded-lg object-cover shrink-0"
            />
            <div className="min-w-0">
              <div className="font-display text-base font-bold tracking-tight text-white whitespace-nowrap">
                PathBloom
              </div>
              <div className="text-xs text-slate-400 truncate">Discover your path</div>
            </div>
          </button>
          <button
            type="button"
            onClick={onCloseMobile}
            aria-label="Close navigation menu"
            className="lg:hidden rounded-lg p-2 text-slate-400 hover:bg-slate-800 hover:text-white"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <nav aria-label="Main navigation" className="mt-5 space-y-1">
          {PRIMARY_NAV.map((item) => {
            const Icon = item.icon;
            const active = activeSection === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleSelect(item.id)}
                aria-current={active ? 'page' : undefined}
                className={`flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-violet-400 ${
                  active
                    ? 'bg-violet-700 text-white'
                    : 'text-slate-300 hover:bg-slate-900 hover:text-white'
                }`}
              >
                <Icon className="h-4 w-4 shrink-0" strokeWidth={1.85} />
                <span className="truncate">{item.label}</span>
              </button>
            );
          })}
        </nav>

        <div className="mt-6 pt-5 border-t border-slate-800/80 space-y-1">
          {SECONDARY_NAV.map((item) => {
            const Icon = item.icon;
            const active = activeSection === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleSelect(item.id)}
                aria-current={active ? 'page' : undefined}
                className={`flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-violet-400 ${
                  active
                    ? 'bg-violet-700 text-white'
                    : 'text-slate-300 hover:bg-slate-900 hover:text-white'
                }`}
              >
                <Icon className="h-4 w-4 shrink-0" strokeWidth={1.85} />
                <span className="truncate">{item.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      <div className="mt-6 rounded-xl bg-slate-900 p-3.5 border border-slate-800">
        <div className="flex items-center gap-2 text-xs font-medium text-emerald-400">
          <Sparkles className="h-3.5 w-3.5 shrink-0" />
          <span>Student Workspace</span>
        </div>
        <p className="mt-1 text-sm font-semibold text-white truncate">
          {studentName || 'Student'}
        </p>
        <p className="mt-0.5 text-xs text-slate-400 leading-snug">
          Progress saves automatically in your browser.
        </p>
      </div>
    </div>
  );

  return (
    <>
      <aside className="hidden lg:block lg:w-64 lg:shrink-0 lg:sticky lg:top-0 lg:h-screen border-r border-slate-200 dark:border-slate-800">
        {navContent}
      </aside>

      {mobileOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div
            className="fixed inset-0 bg-slate-950/60 backdrop-blur-xs"
            onClick={onCloseMobile}
            aria-hidden="true"
          />
          <div className="relative z-10 w-72 max-w-[85vw] h-full shadow-2xl">
            {navContent}
          </div>
        </div>
      )}
    </>
  );
}
