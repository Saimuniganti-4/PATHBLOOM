import { useState } from 'react';
import { CareersView } from './components/CareersView';
import { CompaniesView } from './components/CompaniesView';
import { DashboardView } from './components/DashboardView';
import { GrowthView } from './components/GrowthView';
import { MentorView } from './components/MentorView';
import { OpportunitiesView } from './components/OpportunitiesView';
import { ProfileView } from './components/ProfileView';
import { ProjectsView } from './components/ProjectsView';
import { ResourcesView } from './components/ResourcesView';
import { RoadmapsView } from './components/RoadmapsView';
import { Sidebar } from './components/Sidebar';
import { SkillsView } from './components/SkillsView';
import { TopBar } from './components/TopBar';
import { usePathBloomState } from './hooks/usePathBloomState';
import type { NavSection } from './types/pathbloom';

export default function App() {
  const {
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
    resetAllData,
  } = usePathBloomState();

  const [activeSection, setActiveSection] = useState<NavSection>('dashboard');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [careerDetailToOpen, setCareerDetailToOpen] = useState<string | null>(null);

  const navigateTo = (section: NavSection) => {
    setActiveSection(section);
    if (section !== 'careers') {
      setCareerDetailToOpen(null);
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const openCareerGuide = (careerId: string) => {
    setSelectedCareerId(careerId);
    setCareerDetailToOpen(careerId);
    setActiveSection('careers');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const openCareerRoadmap = (careerId: string) => {
    setSelectedCareerId(careerId);
    setActiveSection('roadmaps');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div className="flex min-h-screen bg-slate-50 text-slate-900 dark:bg-slate-950 dark:text-slate-100">
      <Sidebar
        activeSection={activeSection}
        onSelectSection={navigateTo}
        mobileOpen={mobileMenuOpen}
        onCloseMobile={() => setMobileMenuOpen(false)}
        studentName={state.profile.name}
      />

      <div className="flex min-w-0 flex-1 flex-col">
        <TopBar
          activeSection={activeSection}
          onOpenMobileMenu={() => setMobileMenuOpen(true)}
          onNavigate={navigateTo}
          darkMode={state.darkMode}
          onToggleDarkMode={toggleDarkMode}
          studentName={state.profile.name}
        />

        <main className="flex-1 px-4 py-6 sm:px-6 lg:px-8 lg:py-8">
          {activeSection === 'dashboard' && (
            <DashboardView
              state={state}
              onNavigate={navigateTo}
              onOpenCareer={openCareerGuide}
              onOpenRoadmap={openCareerRoadmap}
              onAddGoal={addGoal}
              onRemoveGoal={removeGoal}
            />
          )}

          {activeSection === 'careers' && (
            <CareersView
              profile={state.profile}
              selectedCareerId={state.selectedCareerId}
              savedCareerIds={state.savedCareerIds}
              lastAiRecommendations={state.lastAiRecommendations}
              initialOpenDetailId={careerDetailToOpen}
              onClearInitialDetail={() => setCareerDetailToOpen(null)}
              onToggleSaveCareer={toggleSaveCareer}
              onOpenRoadmap={openCareerRoadmap}
              onSaveAiRecommendations={setLastAiRecommendations}
            />
          )}

          {activeSection === 'roadmaps' && (
            <RoadmapsView
              profile={state.profile}
              selectedCareerId={state.selectedCareerId}
              savedCareerIds={state.savedCareerIds}
              completedMilestones={state.completedMilestones}
              onSelectCareer={setSelectedCareerId}
              onToggleMilestone={toggleMilestone}
              onOpenCareerDetail={openCareerGuide}
            />
          )}

          {activeSection === 'skills' && (
            <SkillsView
              completedSkills={state.completedSkills}
              onToggleSkill={toggleCompletedSkill}
              onOpenCareer={openCareerGuide}
            />
          )}

          {activeSection === 'opportunities' && (
            <OpportunitiesView
              bookmarkedOpportunities={state.bookmarkedOpportunities}
              personalReminders={state.personalReminders}
              onToggleBookmark={toggleBookmarkOpportunity}
              onAddReminder={addPersonalReminder}
              onRemoveReminder={removePersonalReminder}
            />
          )}

          {activeSection === 'companies' && (
            <CompaniesView onOpenCareer={openCareerGuide} />
          )}

          {activeSection === 'resources' && <ResourcesView />}

          {activeSection === 'projects' && (
            <ProjectsView
              completedProjects={state.completedProjects}
              onAddProject={addCompletedProject}
              onRemoveProject={removeCompletedProject}
            />
          )}

          {activeSection === 'mentor' && (
            <MentorView
              profile={state.profile}
              selectedCareerId={state.selectedCareerId}
              history={state.mentorHistory}
              onUpdateHistory={setMentorHistory}
              onNavigate={navigateTo}
            />
          )}

          {activeSection === 'growth' && (
            <GrowthView
              checkedItems={state.checkedGrowthItems}
              onToggleItem={toggleGrowthItem}
            />
          )}

          {activeSection === 'profile' && (
            <ProfileView
              profile={state.profile}
              onSaveProfile={updateProfile}
              onResetAll={resetAllData}
              onNavigate={navigateTo}
            />
          )}
        </main>
      </div>
    </div>
  );
}
