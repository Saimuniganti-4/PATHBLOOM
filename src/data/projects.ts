import type { ProjectIdea } from '../types/pathbloom';

export const PROJECT_IDEAS: ProjectIdea[] = [
  {
    id: 'proj-study-planner',
    title: 'Smart Daily Study & Habit Tracker',
    level: 'Beginner',
    domain: 'Web & Software',
    summary: 'A clean web app where students add daily study tasks, mark them complete, and see a visual weekly streak.',
    skillsPracticed: ['HTML & CSS layout', 'JavaScript state', 'LocalStorage saving'],
    requirements: [
      'Form to add a new study task with subject and minutes',
      'Button to mark tasks done and show progress percentage',
      'Tasks stay saved after refreshing the browser',
    ],
    milestones: [
      'Sketch the screen layout on paper',
      'Build the static HTML task list and add-task form',
      'Wire JavaScript click handlers and localStorage',
      'Test on mobile screen size and write a clean README',
    ],
    githubSummaryTemplate:
      'Built a distraction-free student study tracker that saves daily tasks in the browser and calculates completion progress automatically.',
  },
  {
    id: 'proj-budget-sheet',
    title: 'Student Monthly Budget & Savings Explorer',
    level: 'Beginner',
    domain: 'Data & Finance',
    summary: 'Analyze sample student expenses in SQL or Python/Sheets and show where small savings add up over a semester.',
    skillsPracticed: ['Spreadsheets or Python Pandas', 'Data cleaning', 'Clear bar charts'],
    requirements: [
      'Organize 50+ sample expenses by category (food, books, travel)',
      'Calculate monthly totals and percentages cleanly',
      'Present 3 simple money-saving insights in plain English',
    ],
    milestones: [
      'Create or clean the sample CSV dataset',
      'Group spending totals by category',
      'Build two easy-to-read charts',
      'Write a 1-page summary of findings',
    ],
    githubSummaryTemplate:
      'Created a beginner financial analysis project grouping student expense categories and visualizing realistic monthly saving opportunities.',
  },
  {
    id: 'proj-accessible-redesign',
    title: 'Accessible Campus Map & Timetable Redesign',
    level: 'Beginner',
    domain: 'UI/UX Design',
    summary: 'Redesign a confusing school timetable or campus map so first-year students and screen-reader users navigate easily.',
    skillsPracticed: ['User interviews', 'Typography & color contrast', 'Figma prototyping'],
    requirements: [
      'Interview 3 classmates on what confuses them today',
      'Create wireframes fixing clutter and low-contrast text',
      'Build an interactive 4-screen Figma prototype',
    ],
    milestones: [
      'Gather 3 quick user interviews and notes',
      'Sketch 2 layout ideas on paper',
      'Design high-contrast screens in Figma',
      'Ask 2 new friends to test finding a room in under 15 seconds',
    ],
    githubSummaryTemplate:
      'Redesigned a student timetable and campus finder workflow using WCAG AA contrast checks and usability testing with peers.',
  },
  {
    id: 'proj-notes-helper',
    title: 'Plain-English Study Note Summarizer',
    level: 'Intermediate',
    domain: 'AI & Full Stack',
    summary: 'A full-stack web tool using a server-side AI API to turn dense textbook paragraphs into 5th-grade-clear bullet notes and quiz questions.',
    skillsPracticed: ['Express API routes', 'React forms & loading states', 'AI error & retry handling'],
    requirements: [
      'Server endpoint keeping API key off the browser',
      'Friendly loading, empty-input, and retry error states',
      'Option to toggle between Summary and Practice Quiz',
    ],
    milestones: [
      'Build the React text input and result panel',
      'Create the server endpoint calling Gemini safely',
      'Add timeout and friendly error retry UI',
      'Test with 5 different school subjects',
    ],
    githubSummaryTemplate:
      'Developed a full-stack study companion that translates complex textbook paragraphs into clear summaries and self-check questions with resilient server-side error handling.',
  },
  {
    id: 'proj-weather-pipeline',
    title: 'Local Weather & Air Quality Data Pipeline',
    level: 'Intermediate',
    domain: 'Data Engineering',
    summary: 'Write a Python script that pulls daily public weather data, checks for missing numbers, stores it in SQLite, and plots weekly trends.',
    skillsPracticed: ['Python APIs', 'SQLite databases', 'Data validation checks'],
    requirements: [
      'Fetch real public open-meteo weather data cleanly',
      'Validate missing or weird numbers before saving',
      'Save daily rows into SQLite and export a weekly summary chart',
    ],
    milestones: [
      'Test fetching open weather JSON in Python',
      'Design a clean SQLite table schema',
      'Add validation and duplicate-row checks',
      'Generate a clean 7-day temperature chart',
    ],
    githubSummaryTemplate:
      'Built an automated Python ETL pipeline collecting public weather observations, validating schema integrity, and storing historical trends in SQLite.',
  },
  {
    id: 'proj-smart-plant',
    title: 'Solar Soil-Moisture Alert Prototype',
    level: 'Intermediate',
    domain: 'IoT & Sustainability',
    summary: 'Simulate or build a tiny microcontroller monitor that measures potted plant soil moisture and logs watering reminders.',
    skillsPracticed: ['Arduino / ESP32 basics', 'Sensor reading calibration', 'Water conservation math'],
    requirements: [
      'Read analog moisture values and convert to simple Dry/Okay/Wet states',
      'Prevent false alerts by averaging 5 readings',
      'Document circuit wiring cleanly with a diagram',
    ],
    milestones: [
      'Wire sensor in Tinkercad Circuits or breadboard',
      'Write clean averaging code in C++',
      'Log readings and test Dry threshold',
      'Write clear assembly & safety instructions',
    ],
    githubSummaryTemplate:
      'Prototyped a low-power soil moisture monitor that averages sensor readings to recommend efficient watering schedules.',
  },
  {
    id: 'proj-ml-classifier',
    title: 'Waste Sorting Image Classifier',
    level: 'Advanced',
    domain: 'Machine Learning & Vision',
    summary: 'Train a compact image classification model to sort recyclable paper, glass, metal, and compost items with honest accuracy testing.',
    skillsPracticed: ['PyTorch / Kaggle', 'Train/validation splits', 'Confusion matrix error analysis'],
    requirements: [
      'Split dataset cleanly without data leakage',
      'Show accuracy AND examples where the model got confused',
      'Write a simple model card explaining limitations',
    ],
    milestones: [
      'Prepare and inspect a public recycling image dataset',
      'Train a baseline transfer-learning model',
      'Inspect top 10 mistakes and improve lighting/augmentation',
      'Publish notebook with clear Model Card notes',
    ],
    githubSummaryTemplate:
      'Trained and evaluated an image classifier for common recyclables, including confusion-matrix diagnostics and transparent limitation notes.',
  },
  {
    id: 'proj-digital-twin-room',
    title: 'Interactive Classroom Energy Twin',
    level: 'Advanced',
    domain: 'Emerging Tech & 3D',
    summary: 'Build a 3D web scene showing how turning off lights, opening blinds, and adjusting AC changes estimated daily energy use.',
    skillsPracticed: ['Three.js / WebGL', 'Energy kWh math', 'Interactive UI sliders'],
    requirements: [
      '3D room visualization with interactive light/AC toggles',
      'Live kWh and cost savings calculation',
      'Clear comparison chart of baseline vs optimized day',
    ],
    milestones: [
      'Set up clean 3D room blocks in Three.js or Canvas',
      'Implement realistic wattage math formulas',
      'Connect interactive toggles and live kWh readouts',
      'Optimize performance for smooth 60fps rendering',
    ],
    githubSummaryTemplate:
      'Created an interactive classroom energy simulation pairing 3D visual feedback with real-time kilowatt-hour savings calculations.',
  },
];
