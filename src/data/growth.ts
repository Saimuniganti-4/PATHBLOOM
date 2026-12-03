import type { GrowthModule } from '../types/pathbloom';

export const GROWTH_MODULES: GrowthModule[] = [
  {
    id: 'growth-resume',
    title: 'Resume Preparation',
    summary: 'Keep your resume to one clean page that proves what you built and learned—no inflated buzzwords needed.',
    keyPrinciples: [
      'Use simple readable fonts and clear headings: Education, Skills, Projects, Activities.',
      'For each project, write one line on what you built, how you built it, and what result it achieved.',
      'Only list skills you can comfortably talk about for 2 minutes in an interview.',
      'Save and send as a clean PDF named Firstname_Lastname_Resume.pdf.',
    ],
    checklist: [
      'Fits comfortably on 1 clean page with generous margins',
      'Zero spelling or date mistakes',
      'Includes 2–3 real projects with clear links or descriptions',
      'Tailored slightly to match the role you are applying for',
    ],
  },
  {
    id: 'growth-interviews',
    title: 'Interview Skills',
    summary: 'An interview is simply a calm conversation to see how you think, learn, and treat teammates.',
    keyPrinciples: [
      'Use STAR for experience questions: Situation, Task, Action (what YOU did), Result.',
      'When stuck on a technical question, think out loud step by step instead of freezing silently.',
      'It is completely okay to say "I am not sure yet, here is how I would find out."',
      'Always bring 2 thoughtful questions about the team or what a starter week looks like.',
    ],
    checklist: [
      'Practiced a calm 60-second introduction about yourself',
      'Prepared 2 project stories showing a challenge you solved',
      'Tested your microphone and quiet space before online interviews',
    ],
  },
  {
    id: 'growth-communication',
    title: 'Clear Communication',
    summary: 'Being smart helps you start; explaining ideas simply helps teams actually use your work.',
    keyPrinciples: [
      'Lead with the takeaway first, then share supporting details.',
      'Avoid hiding behind big words—clear plain English shows true understanding.',
      'Listen completely before planning your reply.',
    ],
    checklist: [
      'Practice summarizing a 5-minute video in 3 clear sentences',
      'Check emails for polite tone and clear action items',
    ],
  },
  {
    id: 'growth-gd',
    title: 'Group Discussions',
    summary: 'Strong group discussion participants elevate the whole table instead of shouting over others.',
    keyPrinciples: [
      'Listen carefully and build on someone else’s good point ("Building on what Priya mentioned...").',
      'Share 1–2 concrete facts or real examples rather than speaking just to fill time.',
      'If a quiet teammate has not spoken, invite their perspective kindly.',
    ],
    checklist: [
      'Keep notes on 3 current topics (tech, environment, education)',
      'Practice speaking calmly for 30–45 seconds at a time',
    ],
  },
  {
    id: 'growth-networking',
    title: 'Professional Networking',
    summary: 'Real networking is simply building genuine, helpful relationships over time—never begging for favors.',
    keyPrinciples: [
      'When messaging someone, be specific: mention what you admire about their work and ask ONE short question.',
      'Share helpful notes, thank people who help you, and stay curious about others.',
      'Classmates, teachers, club seniors, and hackathon teammates are your first real network.',
    ],
    checklist: [
      'Reach out politely to 1 senior or alum to ask about their daily work',
      'Send a short thank-you note after helpful advice or events',
    ],
  },
  {
    id: 'growth-linkedin',
    title: 'LinkedIn Profile Improvement',
    summary: 'Think of LinkedIn as a friendly living portfolio where mentors and teams can understand your learning journey.',
    keyPrinciples: [
      'Write a clear headline showing what you study and build (e.g., "CS Student exploring Web & Accessibility").',
      'Use a smiling, well-lit headshot against a plain background.',
      'Share short, honest posts when you finish a project—including what was tricky and what you learned.',
    ],
    checklist: [
      'Clear headline and 3-sentence "About" summary in plain language',
      'Added 2+ projects with screenshots or repository links',
      'Custom clean profile URL set',
    ],
  },
  {
    id: 'growth-teamwork',
    title: 'Teamwork & Collaboration',
    summary: 'Great products and research happen when teammates trust each other and divide work clearly.',
    keyPrinciples: [
      'Agree early on who owns what piece and when you will check in.',
      'Speak up early if you are stuck—hiding delays hurts the whole group.',
      'Give feedback on the work, never attack the person.',
    ],
    checklist: [
      'Used a shared checklist or GitHub board in a group assignment',
      'Practiced giving constructive, kind feedback on a peer’s draft',
    ],
  },
  {
    id: 'growth-problem-solving',
    title: 'Structured Problem-Solving',
    summary: 'Big scary problems shrink fast when you split them into tiny testable steps.',
    keyPrinciples: [
      'Define the exact problem before jumping into solutions.',
      'Break a large goal into the smallest piece you can test in 30 minutes.',
      'Change one thing at a time when debugging.',
    ],
    checklist: [
      'Write down the problem in 1 sentence before coding or designing',
      'Keep a small bug/mistake notebook so you never repeat the same trap',
    ],
  },
  {
    id: 'growth-internship',
    title: 'Internship Readiness',
    summary: 'You do not need to know everything to start an internship—you need curiosity, reliability, and basic proof of work.',
    keyPrinciples: [
      'Build 2 finished projects rather than 10 half-started tutorials.',
      'Apply steadily across startups, mid-size firms, and open programs—not just 3 giant brand names.',
      'Ask thoughtful questions during your internship and keep clean daily notes.',
    ],
    checklist: [
      '2 finished portfolio projects ready to show',
      '1-page resume reviewed by a peer or mentor',
      'List of 10 target organizations and verified career portals saved',
    ],
  },
];
