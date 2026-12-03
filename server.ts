import 'dotenv/config';
import express, { type NextFunction, type Request, type Response } from 'express';
import { GoogleGenAI, Type } from '@google/genai';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;
const MODEL_NAME = 'gemini-4-hydrogen';
const REQUEST_TIMEOUT_MS = 22000;

interface ClassifiedError {
  status: number;
  code: 'RATE_LIMIT' | 'UNAVAILABLE' | 'TIMEOUT' | 'MISSING_KEY' | 'AUTH_ERROR' | 'INVALID_INPUT' | 'INVALID_RESPONSE' | 'SERVER_ERROR';
  message: string;
  retryable: boolean;
}

function getAiClient(): GoogleGenAI | null {
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey || apiKey === 'MY_GEMINI_API_KEY') {
    return null;
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
}

function classifyGeminiError(err: unknown): ClassifiedError {
  const raw = err instanceof Error ? err.message : String(err ?? '');
  const lower = raw.toLowerCase();

  if (lower.includes('timeout') || lower.includes('timed out') || lower.includes('aborted')) {
    return {
      status: 504,
      code: 'TIMEOUT',
      message: 'The AI guide took a little too long to reply. Please try again in a moment.',
      retryable: true,
    };
  }
  if (lower.includes('429') || lower.includes('resource_exhausted') || lower.includes('rate limit') || lower.includes('quota')) {
    return {
      status: 429,
      code: 'RATE_LIMIT',
      message: 'Many students are asking questions right now, so our AI helper hit a brief pause. Please wait a few seconds and try again.',
      retryable: true,
    };
  }
  if (lower.includes('503') || lower.includes('unavailable') || lower.includes('overloaded') || lower.includes('econnreset') || lower.includes('fetch failed')) {
    return {
      status: 503,
      code: 'UNAVAILABLE',
      message: 'The AI service is temporarily busy right now. You can retry in a few seconds, or use our built-in career matching guide below.',
      retryable: true,
    };
  }
  if (lower.includes('401') || lower.includes('403') || lower.includes('permission_denied') || lower.includes('api_key_invalid') || lower.includes('api key')) {
    return {
      status: 503,
      code: 'AUTH_ERROR',
      message: 'The AI service connection needs attention in the app settings. Non-AI career tools remain ready for you to explore.',
      retryable: false,
    };
  }
  if (lower.includes('json') || lower.includes('parse') || lower.includes('empty response')) {
    return {
      status: 502,
      code: 'INVALID_RESPONSE',
      message: 'The AI reply came back incomplete. Please click Retry for a fresh answer.',
      retryable: true,
    };
  }
  return {
    status: 500,
    code: 'SERVER_ERROR',
    message: 'Something unexpected interrupted the AI reply. Your work is saved—please try again.',
    retryable: true,
  };
}

function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

async function withTimeout<T>(promise: Promise<T>, timeoutMs: number): Promise<T> {
  let timer: ReturnType<typeof setTimeout> | undefined;
  try {
    return await Promise.race([
      promise,
      new Promise<never>((_, reject) => {
        timer = setTimeout(() => reject(new Error('Request timed out')), timeoutMs);
      }),
    ]);
  } finally {
    if (timer) clearTimeout(timer);
  }
}

async function callWithRetry<T>(fn: () => Promise<T>, maxRetries = 2): Promise<T> {
  let lastError: unknown;
  for (let attempt = 0; attempt <= maxRetries; attempt++) {
    try {
      return await withTimeout(fn(), REQUEST_TIMEOUT_MS);
    } catch (err) {
      lastError = err;
      const classified = classifyGeminiError(err);
      if (!classified.retryable || attempt === maxRetries) {
        throw err;
      }
      const backoffMs = 600 * Math.pow(2, attempt) + Math.floor(Math.random() * 250);
      await sleep(backoffMs);
    }
  }
  throw lastError;
}

function sanitizeText(val: unknown, maxLen = 500): string {
  if (typeof val !== 'string') return '';
  return val.trim().slice(0, maxLen);
}

function sanitizeArray(val: unknown, maxItems = 15, maxLen = 60): string[] {
  if (!Array.isArray(val)) return [];
  return val
    .filter((item): item is string => typeof item === 'string' && item.trim().length > 0)
    .slice(0, maxItems)
    .map((item) => item.trim().slice(0, maxLen));
}

function buildProfileSummary(profile: Record<string, unknown> | undefined): string {
  if (!profile || typeof profile !== 'object') {
    return 'Student exploring career paths as a beginner.';
  }
  const name = sanitizeText(profile.name, 80) || 'Student';
  const educationLevel = sanitizeText(profile.educationLevel, 80) || 'Not specified';
  const degreeBranch = sanitizeText(profile.degreeBranch, 120) || 'Not specified';
  const yearOfStudy = sanitizeText(profile.yearOfStudy, 40) || 'Not specified';
  const interests = sanitizeArray(profile.interests).join(', ') || 'Exploring';
  const favoriteSubjects = sanitizeArray(profile.favoriteSubjects).join(', ') || 'General';
  const currentSkills = sanitizeArray(profile.currentSkills).join(', ') || 'Beginner level';
  const skillsToLearn = sanitizeArray(profile.skillsToLearn).join(', ') || 'Open to learning';
  const preferredIndustries = sanitizeArray(profile.preferredIndustries).join(', ') || 'Any';
  const careerGoals = sanitizeText(profile.careerGoals, 300) || 'Discovering suitable paths';
  const workStyle = sanitizeText(profile.workStyle, 80) || 'Flexible';
  const locationPref = sanitizeText(profile.locationPreference, 80) || 'Anywhere';

  return [
    `Name: ${name}`,
    `Education level: ${educationLevel}`,
    `Degree/Branch: ${degreeBranch} (${yearOfStudy})`,
    `Interests: ${interests}`,
    `Favorite subjects: ${favoriteSubjects}`,
    `Current skills: ${currentSkills}`,
    `Skills they want to learn: ${skillsToLearn}`,
    `Preferred industries: ${preferredIndustries}`,
    `Career goals: ${careerGoals}`,
    `Preferred work style: ${workStyle}`,
    `Location preference: ${locationPref}`,
  ].join('\n');
}

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '1mb' }));

  app.use((err: unknown, _req: Request, res: Response, next: NextFunction) => {
    if (err instanceof SyntaxError) {
      res.status(400).json({
        code: 'INVALID_INPUT',
        error: 'The request format could not be read. Please refresh and try again.',
        retryable: false,
      });
      return;
    }
    next(err);
  });

  app.get('/api/health', (_req, res) => {
    res.json({
      status: 'ok',
      aiConfigured: Boolean(getAiClient()),
    });
  });

  app.post('/api/ai/recommend', async (req, res) => {
    const ai = getAiClient();
    if (!ai) {
      res.status(503).json({
        code: 'MISSING_KEY',
        error: 'AI recommendations need a configured Gemini API key in Settings > Secrets. Meanwhile, you can use the built-in profile matcher below.',
        retryable: false,
      });
      return;
    }

    const body = req.body as Record<string, unknown> | undefined;
    const profile = body?.profile as Record<string, unknown> | undefined;
    const customQuestion = sanitizeText(body?.customFocus, 300);
    const availableCareers = sanitizeArray(body?.availableCareerTitles, 130, 80);

    if (!profile && !customQuestion) {
      res.status(400).json({
        code: 'INVALID_INPUT',
        error: 'Please share a few interests or fill out your profile so we can suggest matching careers.',
        retryable: false,
      });
      return;
    }

    const profileText = buildProfileSummary(profile);
    const careerListHint = availableCareers.length > 0
      ? `Choose profession titles strictly from this catalog list when possible:\n${availableCareers.join(', ')}`
      : '';

    const systemInstruction = [
      'You are PathBloom Career Discovery Engine helping students discover careers.',
      'Write in simple, warm, clear English that even a bright 5th-grade student can easily understand.',
      'Avoid jargon, buzzwords, and empty hype.',
      'Recommend 5 diverse careers: 3 strong matches based on interests/skills, 1 emerging modern field, and 1 exciting career outside their current degree/branch to show new possibilities.',
      'Be honest about qualifications: never claim every job needs the same degree, and never claim AI can predict the future.',
      'Focus on practical next steps and skills to learn.',
    ].join(' ');

    const prompt = [
      'Student Profile:',
      profileText,
      customQuestion ? `\nExtra student focus/question: ${customQuestion}` : '',
      careerListHint ? `\n${careerListHint}` : '',
      '\nReturn 5 recommended professions with simple explanations.',
    ].join('\n');

    try {
      const response = await callWithRetry(() =>
        ai.models.generateContent({
          model: MODEL_NAME,
          contents: prompt,
          config: {
            systemInstruction,
            responseMimeType: 'application/json',
            responseSchema: {
              type: Type.OBJECT,
              properties: {
                overview: {
                  type: Type.STRING,
                  description: 'A short, friendly 2-sentence summary in simple English explaining the theme across these suggestions.',
                },
                honestNote: {
                  type: Type.STRING,
                  description: 'A gentle reminder that AI suggestions are a starting guide, not a prediction of the future.',
                },
                recommendations: {
                  type: Type.ARRAY,
                  items: {
                    type: Type.OBJECT,
                    properties: {
                      title: { type: Type.STRING, description: 'Career title matching the catalog.' },
                      matchType: { type: Type.STRING, description: 'Strong Fit, Emerging Field, or Outside Your Branch' },
                      whyItFits: { type: Type.STRING, description: '2-3 simple sentences explaining why this fits the student.' },
                      matchedSkills: {
                        type: Type.ARRAY,
                        items: { type: Type.STRING },
                        description: 'Skills the student already has or natural strengths that help.',
                      },
                      skillsToLearn: {
                        type: Type.ARRAY,
                        items: { type: Type.STRING },
                        description: '3-4 beginner skills to learn next.',
                      },
                      firstStep: { type: Type.STRING, description: 'One easy action the student can do this week.' },
                    },
                  },
                },
              },
            },
          },
        }),
      );

      const rawText = response.text?.trim();
      if (!rawText) {
        throw new Error('Empty response from Gemini');
      }
      const parsed = JSON.parse(rawText) as {
        overview?: string;
        honestNote?: string;
        recommendations?: unknown[];
      };

      if (!Array.isArray(parsed.recommendations) || parsed.recommendations.length === 0) {
        throw new Error('Invalid JSON structure');
      }

      res.json(parsed);
    } catch (err) {
      const classified = classifyGeminiError(err);
      res.status(classified.status).json({
        code: classified.code,
        error: classified.message,
        retryable: classified.retryable,
      });
    }
  });

  app.post('/api/ai/mentor', async (req, res) => {
    const ai = getAiClient();
    if (!ai) {
      res.status(503).json({
        code: 'MISSING_KEY',
        error: 'The AI Mentor needs a configured Gemini API key in Settings > Secrets. You can still browse all career roadmaps, skill guides, and project ideas.',
        retryable: false,
      });
      return;
    }

    const body = req.body as Record<string, unknown> | undefined;
    const message = sanitizeText(body?.message, 1500);
    if (!message) {
      res.status(400).json({
        code: 'INVALID_INPUT',
        error: 'Please type a question before sending.',
        retryable: false,
      });
      return;
    }

    const profile = body?.profile as Record<string, unknown> | undefined;
    const activeCareer = sanitizeText(body?.activeCareer, 100);
    const rawHistory = Array.isArray(body?.history) ? body.history : [];
    const safeHistory = rawHistory
      .slice(-8)
      .filter(
        (m): m is { role: string; text: string } =>
          typeof m === 'object' &&
          m !== null &&
          typeof (m as { role?: unknown }).role === 'string' &&
          typeof (m as { text?: unknown }).text === 'string' &&
          (m as { text: string }).text.trim().length > 0,
      )
      .map((m) => ({
        role: m.role === 'model' ? 'model' : 'user',
        parts: [{ text: m.text.trim().slice(0, 1200) }],
      }));

    const profileText = buildProfileSummary(profile);
    const systemInstruction = [
      'You are Bloom, the friendly AI Career Mentor on PathBloom.',
      'Your audience is students, including beginners.',
      'Rules:',
      '1. Always use simple, clear English that a 5th-grade student can understand easily. Explain any technical word in plain words.',
      '2. Give practical, step-by-step answers (short numbered steps or clean bullet points).',
      '3. Personalize your advice using the student profile below.',
      '4. Be honest: never guarantee jobs, internships, or salaries, and never pretend AI can predict the future.',
      '5. Never invent fake course URLs or fake company job openings.',
      '6. Keep replies focused, encouraging, and concise (under 250 words unless asked for more detail).',
      '',
      'Student Profile:',
      profileText,
      activeCareer ? `Currently exploring career: ${activeCareer}` : '',
    ]
      .filter(Boolean)
      .join('\n');

    try {
      const response = await callWithRetry(() =>
        ai.models.generateContent({
          model: MODEL_NAME,
          contents: [...safeHistory, { role: 'user', parts: [{ text: message }] }],
          config: {
            systemInstruction,
          },
        }),
      );

      const reply = response.text?.trim();
      if (!reply) {
        throw new Error('Empty response from Gemini');
      }

      res.json({ reply });
    } catch (err) {
      const classified = classifyGeminiError(err);
      res.status(classified.status).json({
        code: classified.code,
        error: classified.message,
        retryable: classified.retryable,
      });
    }
  });

  app.post('/api/ai/roadmap-tip', async (req, res) => {
    const ai = getAiClient();
    if (!ai) {
      res.status(503).json({
        code: 'MISSING_KEY',
        error: 'AI study tips require a configured Gemini API key.',
        retryable: false,
      });
      return;
    }

    const body = req.body as Record<string, unknown> | undefined;
    const careerTitle = sanitizeText(body?.careerTitle, 100);
    const stageTitle = sanitizeText(body?.stageTitle, 120);
    const profile = body?.profile as Record<string, unknown> | undefined;

    if (!careerTitle || !stageTitle) {
      res.status(400).json({
        code: 'INVALID_INPUT',
        error: 'Please select a career and milestone stage first.',
        retryable: false,
      });
      return;
    }

    try {
      const response = await callWithRetry(() =>
        ai.models.generateContent({
          model: MODEL_NAME,
          contents: `Give 3 small, practical practice tasks a student can finish this week for the "${stageTitle}" stage of becoming a "${careerTitle}".\n\nStudent context:\n${buildProfileSummary(profile)}`,
          config: {
            systemInstruction:
              'You are a friendly career coach. Write in very simple English a 5th-grade student understands. Give 3 short, specific weekly tasks with no fluff and no fake URLs.',
          },
        }),
      );

      const tip = response.text?.trim();
      if (!tip) throw new Error('Empty response from Gemini');
      res.json({ tip });
    } catch (err) {
      const classified = classifyGeminiError(err);
      res.status(classified.status).json({
        code: classified.code,
        error: classified.message,
        retryable: classified.retryable,
      });
    }
  });

  if (process.env.NODE_ENV !== 'production') {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    if (fs.existsSync(distDir)) {
      app.use(express.static(distDir));
      app.get('*', (_req, res) => {
        res.sendFile(path.join(distDir, 'index.html'));
      });
    }
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`PathBloom server listening on http://localhost:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start PathBloom server:', err);
  process.exit(1);
});
