import { useCallback, useEffect, useState } from 'react';
import type {
  ActivityEntry,
  AiRecommendationResult,
  CompletedProjectLog,
  MentorMessage,
  NavSection,
  PersonalReminder,
  StudentProfile,
} from '../types/pathbloom';

const STORAGE_KEY = 'pathbloom_student_state_v1';

export interface PathBloomState {
  profile: StudentProfile;
  selectedCareerId: string;
  savedCareerIds: string[];
  completedMilestones: Record<string, string[]>;
  completedSkills: string[];
  bookmarkedOpportunities: string[];
  personalReminders: PersonalReminder[];
  completedProjects: CompletedProjectLog[];
  checkedGrowthItems: string[];
  activeGoals: string[];
  recentActivity: ActivityEntry[];
  mentorHistory: MentorMessage[];
  lastAiRecommendations: AiRecommendationResult | null;
  darkMode: boolean;
}

const DEFAULT_PROFILE: StudentProfile = {
  name: 'Alex',
  educationLevel: 'Undergraduate Student',
  degreeBranch: 'Computer Science / General Exploration',
  yearOfStudy: '2nd Year',
  interests: ['coding', 'ai', 'design', 'clean-energy'],
  favoriteSubjects: ['Math', 'Computer Science', 'Design'],
  currentSkills: ['Problem solving', 'Spreadsheets', 'Basic HTML'],
  skillsToLearn: ['Python Programming', 'UI/UX Design', 'Applied AI'],
  preferredIndustries: ['Technology and Software', 'Artificial Intelligence and Data', 'New and Emerging Fields'],
  careerGoals: 'Explore modern careers, build 2 beginner projects, and prepare for my first summer internship.',
  workStyle: 'Hands-on building in small collaborative teams',
  locationPreference: 'Flexible / Remote or Hybrid',
  onboardingCompleted: false,
};

const DEFAULT_STATE: PathBloomState = {
  profile: DEFAULT_PROFILE,
  selectedCareerId: 'software-engineer',
  savedCareerIds: ['software-engineer', 'ai-engineer', 'ui-ux-designer'],
  completedMilestones: {},
  completedSkills: [],
  bookmarkedOpportunities: ['opp-mlh', 'opp-gsoc'],
  personalReminders: [],
  completedProjects: [],
  checkedGrowthItems: [],
  activeGoals: [
    'Complete Stage 1 of my chosen career roadmap',
    'Practice 20 minutes of a starter skill three times this week',
    'Outline one beginner portfolio project',
  ],
  recentActivity: [
    {
      id: 'act-init',
      label: 'Started exploring PathBloom career ecosystem',
      section: 'dashboard',
      timestamp: 'Today',
    },
  ],
  mentorHistory: [],
  lastAiRecommendations: null,
  darkMode: false,
};

function loadInitialState(): PathBloomState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_STATE;
    const parsed = JSON.parse(raw) as Partial<PathBloomState>;
    return {
      ...DEFAULT_STATE,
      ...parsed,
      profile: {
        ...DEFAULT_PROFILE,
        ...(parsed.profile || {}),
      },
    };
  } catch {
    return DEFAULT_STATE;
  }
}

export function usePathBloomState() {
  const [state, setState] = useState<PathBloomState>(loadInitialState);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Ignore storage quota issues gracefully
    }
  }, [state]);

  useEffect(() => {
    const root = document.documentElement;
    if (state.darkMode) {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
  }, [state.darkMode]);

  const recordActivity = useCallback((label: string, section: NavSection) => {
    const entry: ActivityEntry = {
      id: `act-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      label,
      section,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    };
    setState((prev) => ({
      ...prev,
      recentActivity: [entry, ...prev.recentActivity].slice(0, 12),
    }));
  }, []);

  const updateProfile = useCallback((profile: StudentProfile) => {
    setState((prev) => ({
      ...prev,
      profile: { ...profile, onboardingCompleted: true },
      recentActivity: [
        {
          id: `act-${Date.now()}`,
          label: `Updated student profile (${profile.name || 'Student'})`,
          section: 'profile' as NavSection,
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        },
        ...prev.recentActivity,
      ].slice(0, 12),
    }));
  }, []);

  const setSelectedCareerId = useCallback((careerId: string) => {
    setState((prev) => ({ ...prev, selectedCareerId: careerId }));
  }, []);

  const toggleSaveCareer = useCallback((careerId: string, careerTitle?: string) => {
    setState((prev) => {
      const exists = prev.savedCareerIds.includes(careerId);
      const nextSaved = exists
        ? prev.savedCareerIds.filter((id) => id !== careerId)
        : [careerId, ...prev.savedCareerIds];
      const nextActivity = careerTitle
        ? [
            {
              id: `act-${Date.now()}`,
              label: exists ? `Removed ${careerTitle} from saved paths` : `Saved ${careerTitle} to career list`,
              section: 'careers' as NavSection,
              timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
            },
            ...prev.recentActivity,
          ].slice(0, 12)
        : prev.recentActivity;
      return { ...prev, savedCareerIds: nextSaved, recentActivity: nextActivity };
    });
  }, []);

  const toggleMilestone = useCallback((careerId: string, milestoneId: string, stageTitle?: string) => {
    setState((prev) => {
      const current = prev.completedMilestones[careerId] || [];
      const done = current.includes(milestoneId);
      const nextList = done ? current.filter((m) => m !== milestoneId) : [...current, milestoneId];
      const nextActivity =
        !done && stageTitle
          ? [
              {
                id: `act-${Date.now()}`,
                label: `Completed roadmap stage: ${stageTitle}`,
                section: 'roadmaps' as NavSection,
                timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
              },
              ...prev.recentActivity,
            ].slice(0, 12)
          : prev.recentActivity;
      return {
        ...prev,
        completedMilestones: {
          ...prev.completedMilestones,
          [careerId]: nextList,
        },
        recentActivity: nextActivity,
      };
    });
  }, []);

  const toggleCompletedSkill = useCallback((skillId: string, skillName?: string) => {
    setState((prev) => {
      const exists = prev.completedSkills.includes(skillId);
      const next = exists
        ? prev.completedSkills.filter((id) => id !== skillId)
        : [...prev.completedSkills, skillId];
      const nextActivity =
        !exists && skillName
          ? [
              {
                id: `act-${Date.now()}`,
                label: `Finished starter skill guide: ${skillName}`,
                section: 'skills' as NavSection,
                timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
              },
              ...prev.recentActivity,
            ].slice(0, 12)
          : prev.recentActivity;
      return { ...prev, completedSkills: next, recentActivity: nextActivity };
    });
  }, []);

  const toggleBookmarkOpportunity = useCallback((oppId: string, oppName?: string) => {
    setState((prev) => {
      const exists = prev.bookmarkedOpportunities.includes(oppId);
      const next = exists
        ? prev.bookmarkedOpportunities.filter((id) => id !== oppId)
        : [...prev.bookmarkedOpportunities, oppId];
      const nextActivity =
        !exists && oppName
          ? [
              {
                id: `act-${Date.now()}`,
                label: `Bookmarked opportunity portal: ${oppName}`,
                section: 'opportunities' as NavSection,
                timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
              },
              ...prev.recentActivity,
            ].slice(0, 12)
          : prev.recentActivity;
      return { ...prev, bookmarkedOpportunities: next, recentActivity: nextActivity };
    });
  }, []);

  const addPersonalReminder = useCallback((reminder: Omit<PersonalReminder, 'id'>) => {
    const newItem: PersonalReminder = {
      ...reminder,
      id: `rem-${Date.now()}`,
    };
    setState((prev) => ({
      ...prev,
      personalReminders: [newItem, ...prev.personalReminders],
      recentActivity: [
        {
          id: `act-${Date.now()}`,
          label: `Added deadline reminder: ${reminder.title}`,
          section: 'opportunities' as NavSection,
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        },
        ...prev.recentActivity,
      ].slice(0, 12),
    }));
  }, []);

  const removePersonalReminder = useCallback((id: string) => {
    setState((prev) => ({
      ...prev,
      personalReminders: prev.personalReminders.filter((r) => r.id !== id),
    }));
  }, []);

  const addCompletedProject = useCallback((proj: Omit<CompletedProjectLog, 'id' | 'completedAt'>) => {
    const entry: CompletedProjectLog = {
      ...proj,
      id: `log-${Date.now()}`,
      completedAt: new Date().toLocaleDateString(),
    };
    setState((prev) => ({
      ...prev,
      completedProjects: [entry, ...prev.completedProjects],
      recentActivity: [
        {
          id: `act-${Date.now()}`,
          label: `Logged portfolio project: ${proj.title}`,
          section: 'projects' as NavSection,
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        },
        ...prev.recentActivity,
      ].slice(0, 12),
    }));
  }, []);

  const removeCompletedProject = useCallback((id: string) => {
    setState((prev) => ({
      ...prev,
      completedProjects: prev.completedProjects.filter((p) => p.id !== id),
    }));
  }, []);

  const toggleGrowthItem = useCallback((itemId: string) => {
    setState((prev) => {
      const exists = prev.checkedGrowthItems.includes(itemId);
      return {
        ...prev,
        checkedGrowthItems: exists
          ? prev.checkedGrowthItems.filter((id) => id !== itemId)
          : [...prev.checkedGrowthItems, itemId],
      };
    });
  }, []);

  const addGoal = useCallback((goal: string) => {
    const clean = goal.trim();
    if (!clean) return;
    setState((prev) => ({
      ...prev,
      activeGoals: [clean, ...prev.activeGoals.filter((g) => g !== clean)].slice(0, 8),
    }));
  }, []);

  const removeGoal = useCallback((goal: string) => {
    setState((prev) => ({
      ...prev,
      activeGoals: prev.activeGoals.filter((g) => g !== goal),
    }));
  }, []);

  const setMentorHistory = useCallback((messages: MentorMessage[]) => {
    setState((prev) => ({ ...prev, mentorHistory: messages.slice(-24) }));
  }, []);

  const setLastAiRecommendations = useCallback((res: AiRecommendationResult | null) => {
    setState((prev) => ({ ...prev, lastAiRecommendations: res }));
  }, []);

  const toggleDarkMode = useCallback(() => {
    setState((prev) => ({ ...prev, darkMode: !prev.darkMode }));
  }, []);

  const resetAllData = useCallback(() => {
    localStorage.removeItem(STORAGE_KEY);
    setState(DEFAULT_STATE);
  }, []);

  return {
    state,
    updateProfile,
    setSelectedCareerId,
    toggleSaveCareer,
    toggleMilestone,
    toggleCompletedSkill,
    toggleBookmarkOpportunity,
    addPersonalReminder,
    removePersonalReminder,
    addCompletedProject,
    removeCompletedProject,
    toggleGrowthItem,
    addGoal,
    removeGoal,
    setMentorHistory,
    setLastAiRecommendations,
    toggleDarkMode,
    recordActivity,
    resetAllData,
  };
}
