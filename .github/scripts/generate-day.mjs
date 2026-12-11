import fs from 'node:fs';
import path from 'node:path';

const apiKey = process.env.GEMINI_API_KEY;
if (!apiKey) {
  console.error('Missing GEMINI_API_KEY secret.');
  process.exit(1);
}

const root = process.cwd();
const prepDataPath = path.join(root, 'data', 'prep-data.js');
const coveredPath = path.join(root, 'covered-topics.md');

const coveredText = fs.existsSync(coveredPath) ? fs.readFileSync(coveredPath, 'utf8') : '';
const prepJs = fs.readFileSync(prepDataPath, 'utf8');

// Extract existing array from `window.PREP_DAYS = [...];`
const match = prepJs.match(/window\.PREP_DAYS\s*=\s*(\[[\s\S]*\])\s*;?\s*$/);
if (!match) {
  throw new Error('Could not parse window.PREP_DAYS in data/prep-data.js');
}

// Safely evaluate the existing JS array literal
const existingDays = new Function(`return (${match[1]});`)();
const nextDayNumber = existingDays.length
  ? Math.max(...existingDays.map((d) => Number(d.dayNumber) || 0)) + 1
  : 1;

// Current date in IST (Asia/Kolkata)
const todayIST = new Intl.DateTimeFormat('en-CA', {
  timeZone: 'Asia/Kolkata',
  year: 'numeric',
  month: '2-digit',
  day: '2-digit',
}).format(new Date());

if (existingDays.some((d) => d.date === todayIST)) {
  console.log(`Day for ${todayIST} already exists. Skipping.`);
  process.exit(0);
}

let rampStage = 'Days 1-7: Foundation & Core Mechanics (Easy -> Medium: Browser vs BrowserContext vs Page, built-in locators, strict mode, auto-waiting, assertions, alerts/frames/windows/dropdowns, JS async/await & Promises, TS types/interfaces)';
if (nextDayNumber >= 8 && nextDayNumber <= 14) {
  rampStage = 'Days 8-14: Intermediate Framework Patterns (Medium: POM in TS, custom fixtures, storageState, APIRequestContext, page.route mocking, uploads/downloads, Shadow DOM, TS generics/utility types, SDET coding problems)';
} else if (nextDayNumber >= 15) {
  rampStage = 'Days 15+: Senior Scale & Architecture (Hard: CI sharding & merge-reports, Trace Viewer debugging, visual regression, GraphQL/WebSockets, Dockerized grids, Selenium-to-Playwright migration, accessibility gates, Senior behavioral/leadership)';
}

const prompt = `
You are a Senior QA Automation / SDET Interview Coach preparing Suraj R H (5+ years experience at Infosys/Vanguard in Selenium/Java/Cucumber BDD, CI/CD, API testing, WCAG 2.1 accessibility, JMeter/k6, and an AI-driven multi-agent testing framework). He has recently learned JS & TS and is completing Playwright with TypeScript this month to truly transition before applying in January 2027. Be 100% honest in positioning—never exaggerate Playwright years; bridge his Selenium/SDET architecture into real Playwright + TS mastery.

Today is ${todayIST} (Day ${nextDayNumber}).
Current Progressive Ramp Stage: ${rampStage}

Already covered topics (DO NOT REPEAT these):
${coveredText}

Use Google Search to check current real-world interview questions asked for Senior QA Automation / SDET (5-6 yrs) in Playwright + TypeScript and SDET coding rounds across Glassdoor, AmbitionBox, InterviewBit, LeetCode, Reddit, Medium, Dev.to, and GitHub.

Return ONLY valid JSON (no markdown fences, no commentary) matching this exact structure:
{
  "date": "${todayIST}",
  "dayNumber": ${nextDayNumber},
  "title": "Concise Day Title",
  "summary": "1-sentence summary of today's focus",
  "coachTip": "15-20 min hands-on Playwright + TS mini-lab + honest interview positioning tip",
  "questions": [
    {
      "id": "${todayIST}-q1",
      "tag": "Short Category Tag",
      "difficulty": "Easy | Medium | Hard",
      "sources": ["Source1", "Source2"],
      "question": "Clear interview question",
      "whyAsked": "Why interviewers ask this at the 5-6 yr level",
      "conceptBrief": "• What: ...\\n• Why: ...\\n• How: ...",
      "technicalAnswer": "Clear technical explanation",
      "code": "Clean TypeScript (or Java/TS) code example",
      "pitfalls": ["Pitfall 1", "Pitfall 2"],
      "howToAnswer": "Spoken interview delivery script tailored to Suraj's Vanguard/Infosys + AI-framework background",
      "followUps": ["Follow-up 1", "Follow-up 2"]
    }
  ]
}

Include 6 to 7 questions ordered from Easy -> Medium -> Hard:
- 4-5 Playwright + TypeScript questions matching today's ramp stage
- 1-2 common programming language / coding-round questions (JS/TS async, types, or SDET DSA)
- 1 Senior SDET behavioral / leadership or cross-cutting question
`;

const attempts = [
  { model: 'gemini-2.5-flash-lite', useSearch: true },
  { model: 'gemini-2.5-flash-lite', useSearch: false },
  { model: 'gemini-3.5-flash-lite', useSearch: false },
];

let data = null;
let lastErr = '';
for (const { model, useSearch } of attempts) {
  const url = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${encodeURIComponent(apiKey)}`;
  const body = {
    contents: [{ parts: [{ text: prompt }] }],
    generationConfig: { temperature: 0.7 },
  };
  if (useSearch) body.tools = [{ google_search: {} }];

  const res = await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  });

  if (res.ok) {
    data = await res.json();
    console.log(`Succeeded with ${model} (search=${useSearch})`);
    break;
  }
  lastErr = `Gemini API error ${res.status} (${model}, search=${useSearch}): ${await res.text()}`;
  console.warn(lastErr);
}

if (!data) {
  throw new Error(lastErr);
}
const rawText = data?.candidates?.[0]?.content?.parts?.map((p) => p.text || '').join('') || '';
const withoutFences = rawText.replace(/```json\s*/gi, '').replace(/```\s*/g, '').trim();
const firstBrace = withoutFences.indexOf('{');
const lastBrace = withoutFences.lastIndexOf('}');
const cleaned = firstBrace !== -1 && lastBrace !== -1
  ? withoutFences.slice(firstBrace, lastBrace + 1)
  : withoutFences;

const newDay = JSON.parse(cleaned);
if (!newDay || !Array.isArray(newDay.questions) || newDay.questions.length === 0) {
  throw new Error('Generated JSON missing questions array');
}

existingDays.push(newDay);
const updatedJs = `window.PREP_DAYS = ${JSON.stringify(existingDays, null, 2)};\n`;
fs.writeFileSync(prepDataPath, updatedJs, 'utf8');

const topicLines = newDay.questions.map((q) => `- [${q.difficulty}] ${q.question}`).join('\n');
const coveredAppend = `\n## ${todayIST} (Day ${nextDayNumber})\n${topicLines}\n`;
fs.appendFileSync(coveredPath, coveredAppend, 'utf8');

console.log(`Successfully generated Day ${nextDayNumber} (${todayIST}) with ${newDay.questions.length} questions.`);
