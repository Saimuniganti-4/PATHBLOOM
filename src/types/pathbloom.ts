export type NavSection =
  | 'dashboard'
  | 'careers'
  | 'roadmaps'
  | 'skills'
  | 'opportunities'
  | 'companies'
  | 'resources'
  | 'projects'
  | 'mentor'
  | 'growth'
  | 'profile';

export type DifficultyLevel = 'Beginner Friendly' | 'Moderate' | 'Advanced Foundation';

export type QualificationType =
  | 'Portfolio & Skills'
  | 'Degree Helpful'
  | 'Specific Degree or License';

export interface CareerCategory {
  id: string;
  code: string;
  name: string;
  shortDesc: string;
  image: string;
}

export interface Career {
  id: string;
  title: string;
  categoryId: string;
  difficulty: DifficultyLevel;
  qualificationType: QualificationType;
  interestTags: string[];
  whatTheyDo: string;
  whyItMatters: string;
  skillsRequired: string[];
  beginnerLearningPath: string[];
  toolsAndTech: string[];
  exampleProjects: string[];
  hiringIndustries: string[];
  educationalPaths: string;
  careerProgression: string[];
  freeResourceIds: string[];
  relatedCareers: string[];
}

export interface StudentProfile {
  name: string;
  educationLevel: string;
  degreeBranch: string;
  yearOfStudy: string;
  interests: string[];
  favoriteSubjects: string[];
  currentSkills: string[];
  skillsToLearn: string[];
  preferredIndustries: string[];
  careerGoals: string;
  workStyle: string;
  locationPreference: string;
  onboardingCompleted: boolean;
}

export interface RoadmapMilestone {
  id: string;
  stageNumber: number;
  stageName: string;
  period: string;
  summary: string;
  tasks: string[];
}

export interface SkillModule {
  id: string;
  name: string;
  category:
    | 'Programming'
    | 'AI & Data'
    | 'Design'
    | 'Communication'
    | 'Business'
    | 'Finance'
    | 'Research'
    | 'Engineering';
  difficulty: DifficultyLevel;
  simpleExplanation: string;
  whyUseful: string;
  whereUsed: string;
  prerequisites: string[];
  learningSequence: string[];
  practicalExercises: string[];
  projectSuggestions: string[];
  relatedCareerTitles: string[];
  freeResourceIds: string[];
}

export interface LearningResource {
  id: string;
  title: string;
  provider: string;
  topic: string;
  difficulty: 'Beginner' | 'Intermediate' | 'All Levels';
  accessType: 'Completely Free' | 'Free Audit (Certificate Paid)';
  url: string;
  description: string;
}

export type OpportunityCategory =
  | 'Hackathon'
  | 'Ideathon'
  | 'Coding Competition'
  | 'Internship Portal'
  | 'Scholarship'
  | 'Research'
  | 'Workshop'
  | 'Conference';

export interface OpportunityPortal {
  id: string;
  name: string;
  organizer: string;
  category: OpportunityCategory;
  description: string;
  eligibility: string;
  scheduleNote: string;
  mode: 'Online' | 'Offline' | 'Online & Offline';
  location: string;
  officialUrl: string;
  verificationStatus: string;
}

export interface PersonalReminder {
  id: string;
  title: string;
  organizer: string;
  category: OpportunityCategory;
  deadlineDate: string;
  notes: string;
}

export interface CompanyInsight {
  id: string;
  name: string;
  industry: string;
  whatTheyDo: string;
  rolesTheyHire: string[];
  commonSkills: string[];
  technologiesUsed: string[];
  entryExpectations: string;
  portfolioExpectations: string;
  internshipPrep: string;
  interviewPrep: string;
  officialCareersUrl: string;
  guidanceNote: string;
}

export interface ProjectIdea {
  id: string;
  title: string;
  level: 'Beginner' | 'Intermediate' | 'Advanced';
  domain: string;
  summary: string;
  skillsPracticed: string[];
  requirements: string[];
  milestones: string[];
  githubSummaryTemplate: string;
}

export interface CompletedProjectLog {
  id: string;
  title: string;
  level: string;
  description: string;
  githubSummary: string;
  completedAt: string;
}

export interface GrowthModule {
  id: string;
  title: string;
  summary: string;
  keyPrinciples: string[];
  checklist: string[];
}

export interface MentorMessage {
  id: string;
  role: 'user' | 'model';
  text: string;
  timestamp: string;
}

export interface AiRecommendationItem {
  title: string;
  matchType: string;
  whyItFits: string;
  matchedSkills: string[];
  skillsToLearn: string[];
  firstStep: string;
}

export interface AiRecommendationResult {
  overview: string;
  honestNote: string;
  recommendations: AiRecommendationItem[];
}

export interface ActivityEntry {
  id: string;
  label: string;
  section: NavSection;
  timestamp: string;
}
