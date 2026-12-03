import type {
  AiRecommendationResult,
  Career,
  CareerCategory,
  RoadmapMilestone,
  StudentProfile,
} from '../types/pathbloom';
import { CAREERS_PART_1, expandCareerSeed } from './careersPart1';
import { CAREERS_PART_2 } from './careersPart2';
import { CAREERS_PART_3 } from './careersPart3';

export const CAREER_CATEGORIES: CareerCategory[] = [
  {
    id: 'tech-software',
    code: 'A',
    name: 'Technology and Software',
    shortDesc: 'Apps, websites, cloud systems, security, games, and smart hardware.',
    image: '/src/assets/images/career_tech_engineering_1796277411104.jpg',
  },
  {
    id: 'ai-data',
    code: 'B',
    name: 'Artificial Intelligence and Data',
    shortDesc: 'Teaching computers to spot patterns, answer questions, and turn numbers into clarity.',
    image: '/src/assets/images/career_ai_science_1796277413495.jpg',
  },
  {
    id: 'design-creative',
    code: 'C',
    name: 'Design and Creative Technology',
    shortDesc: 'Interfaces, graphics, 3D worlds, animation, games, and digital storytelling.',
    image: '/src/assets/images/career_design_creative_1796277413155.jpg',
  },
  {
    id: 'business-mgmt',
    code: 'D',
    name: 'Business and Management',
    shortDesc: 'Leading products, planning projects, growing ventures, and solving team challenges.',
    image: '/src/assets/images/hero_pathbloom_workspace_1796277413032.jpg',
  },
  {
    id: 'finance-economics',
    code: 'E',
    name: 'Finance and Economics',
    shortDesc: 'Money planning, accounting, banking, risk protection, and modern FinTech.',
    image: '/src/assets/images/career_ai_science_1796277413495.jpg',
  },
  {
    id: 'healthcare-life',
    code: 'F',
    name: 'Healthcare and Life Sciences',
    shortDesc: 'Caring for patients, medical devices, lab discovery, and community health.',
    image: '/src/assets/images/career_ai_science_1796277413495.jpg',
  },
  {
    id: 'engineering-core',
    code: 'G',
    name: 'Engineering and Core Industries',
    shortDesc: 'Machines, bridges, clean energy grids, chips, rockets, and smart factories.',
    image: '/src/assets/images/career_tech_engineering_1796277411104.jpg',
  },
  {
    id: 'science-research',
    code: 'H',
    name: 'Science and Research',
    shortDesc: 'Physics, chemistry, math, space, materials, and scientific discovery.',
    image: '/src/assets/images/career_ai_science_1796277413495.jpg',
  },
  {
    id: 'media-education',
    code: 'I',
    name: 'Media, Communication and Education',
    shortDesc: 'Teaching, journalism, clear technical writing, and educational design.',
    image: '/src/assets/images/career_design_creative_1796277413155.jpg',
  },
  {
    id: 'law-government',
    code: 'J',
    name: 'Law, Government and Public Service',
    shortDesc: 'Justice, public policy, civic administration, and legal technology.',
    image: '/src/assets/images/hero_pathbloom_workspace_1796277413032.jpg',
  },
  {
    id: 'agri-env-sustain',
    code: 'K',
    name: 'Agriculture, Environment and Sustainability',
    shortDesc: 'Smart farming, clean water, food safety, climate science, and green systems.',
    image: '/src/assets/images/hero_pathbloom_workspace_1796277413032.jpg',
  },
  {
    id: 'emerging-fields',
    code: 'L',
    name: 'New and Emerging Fields',
    shortDesc: 'Quantum tech, drones, autonomous systems, AI safety, digital twins, and space tech.',
    image: '/src/assets/images/career_tech_engineering_1796277411104.jpg',
  },
];

export const CATEGORY_BY_ID: Record<string, CareerCategory> = Object.fromEntries(
  CAREER_CATEGORIES.map((c) => [c.id, c]),
);

export const CAREERS: Career[] = [
  ...CAREERS_PART_1,
  ...CAREERS_PART_2,
  ...CAREERS_PART_3,
].map(expandCareerSeed);

export const CAREER_BY_ID: Record<string, Career> = Object.fromEntries(
  CAREERS.map((c) => [c.id, c]),
);

export function findCareerByTitle(title: string): Career | undefined {
  const normalized = title.trim().toLowerCase();
  return (
    CAREERS.find((c) => c.title.toLowerCase() === normalized) ||
    CAREERS.find((c) => c.title.toLowerCase().includes(normalized) || normalized.includes(c.title.toLowerCase()))
  );
}

export function buildCareerRoadmap(career: Career): RoadmapMilestone[] {
  const skill1 = career.skillsRequired[0] || 'Core Foundations';
  const skill2 = career.skillsRequired[1] || 'Practical Tools';
  const skill3 = career.skillsRequired[2] || 'Problem Solving';
  const tool1 = career.toolsAndTech[0] || 'Starter Tools';
  const tool2 = career.toolsAndTech[1] || 'Collaboration Tools';
  const proj1 = career.exampleProjects[0] || `Starter ${career.title} mini project`;
  const proj2 = career.exampleProjects[1] || `Intermediate ${career.title} case study`;

  return [
    {
      id: `${career.id}-stage-1`,
      stageNumber: 1,
      stageName: 'Beginner Foundations',
      period: 'Weeks 1–3',
      summary: `Understand what a ${career.title} actually does day to day and build your first basic habits.`,
      tasks: [
        career.beginnerLearningPath[0] || `Learn the plain-English basics of ${skill1}`,
        `Set up your free learning workspace (${tool1})`,
        `Read 2 real examples of ${career.title} work in ${career.hiringIndustries[0] || 'industry'}`,
      ],
    },
    {
      id: `${career.id}-stage-2`,
      stageNumber: 2,
      stageName: 'Essential Skills',
      period: 'Weeks 4–7',
      summary: `Practice the core building-block skills every beginner needs for ${career.title}.`,
      tasks: [
        `Practice ${skill1} through short daily exercises`,
        career.beginnerLearningPath[1] || `Start learning ${skill2}`,
        `Complete one free introductory module from PathBloom Free Resources`,
      ],
    },
    {
      id: `${career.id}-stage-3`,
      stageNumber: 3,
      stageName: 'Intermediate Learning',
      period: 'Weeks 8–12',
      summary: `Connect individual concepts together using real tools like ${tool1} and ${tool2}.`,
      tasks: [
        career.beginnerLearningPath[2] || `Combine ${skill2} and ${skill3} in guided exercises`,
        `Practice fixing common beginner mistakes on your own`,
        `Explain one concept out loud or in simple notes to check understanding`,
      ],
    },
    {
      id: `${career.id}-stage-4`,
      stageNumber: 4,
      stageName: 'Advanced Skills',
      period: 'Months 4–5',
      summary: `Build speed, accuracy, and judgment on real-world problems.`,
      tasks: [
        career.beginnerLearningPath[3] || `Tackle realistic challenges using ${tool2}`,
        `Study quality, safety, and ethics rules in ${career.hiringIndustries[0] || 'this field'}`,
        `Review what ${career.qualificationType.toLowerCase()} paths recommend next`,
      ],
    },
    {
      id: `${career.id}-stage-5`,
      stageNumber: 5,
      stageName: 'Practical Projects',
      period: 'Months 5–6',
      summary: 'Turn what you learned into visible proof that you can solve real problems.',
      tasks: [
        `Build beginner project: ${proj1}`,
        `Build second project: ${proj2}`,
        'Ask a friend, mentor, or teacher to test your work and give honest feedback',
      ],
    },
    {
      id: `${career.id}-stage-6`,
      stageNumber: 6,
      stageName: 'Portfolio Development',
      period: 'Month 7',
      summary: 'Package your projects clearly so anyone can understand what you built and why.',
      tasks: [
        'Write a plain-English summary for each project (Problem, Steps, Result)',
        'Upload code, slides, or visual case studies to GitHub or a clean portfolio page',
        'Include screenshots or short walkthroughs of your finished work',
      ],
    },
    {
      id: `${career.id}-stage-7`,
      stageNumber: 7,
      stageName: 'Internship Preparation',
      period: 'Month 8',
      summary: 'Get ready to join a real team, hackathon, or entry internship.',
      tasks: [
        'Research 5 organizations in ' + (career.hiringIndustries.slice(0, 2).join(' or ') || 'your target industry'),
        'Create a clear 1-page student resume matching your projects to beginner roles',
        'Join a student hackathon, ideathon, or open-source group project',
      ],
    },
    {
      id: `${career.id}-stage-8`,
      stageNumber: 8,
      stageName: 'Interview Preparation',
      period: 'Month 9',
      summary: 'Practice explaining your thinking clearly, calmly, and honestly.',
      tasks: [
        `Practice walking through ${proj1} in 2 minutes`,
        'Practice answering "What went wrong in your project and how did you fix it?"',
        'Prepare 3 thoughtful questions to ask interviewers about their team',
      ],
    },
    {
      id: `${career.id}-stage-9`,
      stageNumber: 9,
      stageName: 'Career Readiness',
      period: 'Ongoing',
      summary: 'Apply thoughtfully, keep learning from feedback, and explore related paths.',
      tasks: [
        'Track applications and personal growth goals calmly',
        `Explore related roles like ${career.relatedCareers.slice(0, 2).join(' and ')}`,
        'Keep one small curiosity project alive to stay sharp',
      ],
    },
  ];
}

export interface ScoredCareerMatch {
  career: Career;
  score: number;
  matchedTokens: string[];
  missingSkills: string[];
  reason: string;
}

export function computeProfileMatches(profile: StudentProfile, extraInterest = ''): ScoredCareerMatch[] {
  const profileTokens = [
    ...profile.interests,
    ...profile.favoriteSubjects,
    ...profile.currentSkills,
    ...profile.skillsToLearn,
    ...profile.preferredIndustries,
    profile.careerGoals,
    profile.degreeBranch,
    extraInterest,
  ]
    .join(' ')
    .toLowerCase()
    .split(/[^a-z0-9+]+/)
    .filter((t) => t.length >= 3);

  const currentSkillsLower = profile.currentSkills.map((s) => s.toLowerCase());

  const scored = CAREERS.map((career) => {
    const haystack = [
      career.title,
      career.whatTheyDo,
      ...career.interestTags,
      ...career.skillsRequired,
      ...career.hiringIndustries,
      CATEGORY_BY_ID[career.categoryId]?.name || '',
    ]
      .join(' ')
      .toLowerCase();

    const matchedSet = new Set<string>();
    for (const token of profileTokens) {
      if (haystack.includes(token)) {
        matchedSet.add(token);
      }
    }

    let bonus = 0;
    if (career.difficulty === 'Beginner Friendly') bonus += 0.5;
    for (const pref of profile.preferredIndustries) {
      const cat = CATEGORY_BY_ID[career.categoryId]?.name.toLowerCase() || '';
      if (cat.includes(pref.toLowerCase()) || career.hiringIndustries.some((h) => h.toLowerCase().includes(pref.toLowerCase()))) {
        bonus += 2;
      }
    }

    const matchedSkills = career.skillsRequired.filter((req) =>
      currentSkillsLower.some((cs) => req.toLowerCase().includes(cs) || cs.includes(req.toLowerCase())),
    );
    const missingSkills = career.skillsRequired.filter((req) => !matchedSkills.includes(req));

    const matchedTokens = Array.from(matchedSet).slice(0, 4);
    const reason =
      matchedTokens.length > 0
        ? `Connects with your interest in ${matchedTokens.join(', ')} and builds toward ${career.hiringIndustries[0] || 'modern teams'}.`
        : `A ${career.difficulty.toLowerCase()} path that expands your options into ${CATEGORY_BY_ID[career.categoryId]?.name || 'a growing field'}.`;

    return {
      career,
      score: matchedSet.size * 2 + matchedSkills.length * 1.5 + bonus,
      matchedTokens,
      missingSkills,
      reason,
    };
  });

  return scored.sort((a, b) => b.score - a.score);
}

export function buildOfflineFallbackRecommendations(
  profile: StudentProfile,
  extraInterest = '',
): AiRecommendationResult {
  const ranked = computeProfileMatches(profile, extraInterest);
  const topStrong = ranked.slice(0, 3);
  const emerging =
    ranked.find((m) => m.career.categoryId === 'emerging-fields' && !topStrong.includes(m)) || ranked[3];
  const branchLower = profile.degreeBranch.toLowerCase();
  const outsideBranch =
    ranked.find(
      (m) =>
        !topStrong.includes(m) &&
        m !== emerging &&
        !m.career.title.toLowerCase().includes(branchLower) &&
        m.career.qualificationType === 'Portfolio & Skills',
    ) || ranked[4];

  const chosen = [
    ...topStrong.map((m) => ({ ...m, label: 'Strong Fit' })),
    { ...emerging, label: 'Emerging Field' },
    { ...outsideBranch, label: 'Outside Your Branch' },
  ].filter(Boolean);

  return {
    overview:
      'These suggestions were matched directly inside PathBloom using your profile interests, subjects, and skills while the live AI engine is resting.',
    honestNote:
      'No tool can predict your future perfectly. Treat these paths as friendly experiments—try a small beginner step and see what genuinely excites you.',
    recommendations: chosen.map((item) => ({
      title: item.career.title,
      matchType: item.label,
      whyItFits: item.reason,
      matchedSkills:
        item.matchedTokens.length > 0
          ? item.matchedTokens
          : profile.currentSkills.slice(0, 2).length > 0
            ? profile.currentSkills.slice(0, 2)
            : ['Curiosity to learn'],
      skillsToLearn: item.missingSkills.slice(0, 3),
      firstStep: item.career.beginnerLearningPath[0] || `Explore the ${item.career.title} roadmap.`,
    })),
  };
}
