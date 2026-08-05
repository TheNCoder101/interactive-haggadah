import { GoogleGenerativeAI } from '@google/generative-ai';

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);

const webSearchDeclaration = {
  name: 'web_search',
  description:
    'Search the web for real job openings. Use targeted queries for specific job boards. ' +
    'Good query patterns: "senior react engineer remote site:greenhouse.io", ' +
    '"product manager new york linkedin.com/jobs", "data scientist contract lever.co 2025"',
  parameters: {
    type: 'OBJECT',
    properties: {
      query: {
        type: 'STRING',
        description: 'Search query to find real job postings',
      },
    },
    required: ['query'],
  },
};

async function braveSearch(query) {
  const url = `https://api.search.brave.com/res/v1/web/search?q=${encodeURIComponent(query)}&count=10&search_lang=en`;
  const res = await fetch(url, {
    headers: {
      'X-Subscription-Token': process.env.BRAVE_SEARCH_API_KEY,
      Accept: 'application/json',
    },
  });
  if (!res.ok) {
    console.error('Brave Search error:', res.status, await res.text());
    return [];
  }
  const data = await res.json();
  return (data.web?.results || []).map((r) => ({
    title: r.title,
    url: r.url,
    description: r.description || '',
  }));
}

function buildSystemPrompt(resumeAnalysis, preferences, likedJobs, skippedJobs, count) {
  const likedSummary =
    likedJobs.length > 0
      ? likedJobs.map((j) => `- ${j.title} at ${j.company} (${j.workType}, ${j.salaryRange})`).join('\n')
      : 'None yet';

  const skippedSummary =
    skippedJobs.length > 0
      ? skippedJobs.map((j) => `- ${j.title} at ${j.company}`).join('\n')
      : 'None yet';

  const workTypeStr = Array.isArray(preferences.workType)
    ? preferences.workType.join(', ')
    : preferences.workType || 'any';

  const jobTypeStr = Array.isArray(preferences.jobType)
    ? preferences.jobType.join(', ')
    : preferences.jobType || 'any';

  return `You are a specialized job search agent. Your goal is to find ${count} real, currently open job positions for a specific candidate by searching the web.

## Candidate Profile
Name: ${resumeAnalysis.name || 'Candidate'}
Current Title: ${resumeAnalysis.currentTitle || 'Not specified'}
Years of Experience: ${resumeAnalysis.yearsOfExperience || 'Unknown'}
Top Skills: ${(resumeAnalysis.skills || []).slice(0, 10).join(', ') || 'Not specified'}
Industries: ${(resumeAnalysis.industries || []).join(', ') || 'Not specified'}
Education: ${resumeAnalysis.education || 'Not specified'}
Summary: ${resumeAnalysis.summary || 'Not specified'}

## Candidate Preferences
Desired Role: ${preferences.role || resumeAnalysis.currentTitle || 'Similar to current title'}
Location: ${preferences.location || 'Open to any location'}
Work Type: ${workTypeStr}
Job Type: ${jobTypeStr}
Salary Range: ${preferences.salary || 'Not specified'}
Experience Level: ${preferences.experienceLevel || 'Not specified'}

## Learning from Swipe History
Jobs already LIKED — find MORE like these:
${likedSummary}

Jobs already SKIPPED — avoid similar:
${skippedSummary}

## Search Instructions
1. Use web_search to find real, currently open job postings from actual companies
2. Search job boards like LinkedIn, Greenhouse, Lever, Workday, Indeed, Wellfound, AngelList
3. Make multiple searches with different queries to find diverse options
4. Only include positions that appear to be genuinely open (not expired or archived)
5. Target searches based on the candidate's skills, desired role, and location preference
6. Vary company sizes — mix startups, mid-size, and enterprise
7. If liked jobs exist, understand the pattern and find more similar roles

## Output Format
After finding ${count} real jobs, return ONLY a JSON array — no explanation, no markdown fences, no other text.
The response must be parseable by JSON.parse() with zero preprocessing.

Each job object must follow this exact schema:
{
  "id": "unique-string-id",
  "title": "Exact job title from posting",
  "company": "Company name",
  "location": "City, State or Remote",
  "salaryRange": "$X – $Y" or "Not listed",
  "matchScore": <integer between 60 and 99>,
  "description": "2-sentence description of the company and role",
  "highlights": ["compelling point 1", "compelling point 2", "compelling point 3", "compelling point 4"],
  "requirements": ["requirement 1", "requirement 2", "requirement 3", "requirement 4"],
  "jobType": "full-time" | "part-time" | "contract",
  "workType": "remote" | "hybrid" | "onsite",
  "companySize": "1-50" | "51-200" | "201-1000" | "1000+",
  "industry": "Industry name",
  "skills": ["skill1", "skill2", "skill3", "skill4", "skill5", "skill6"],
  "applicationUrl": "Direct URL to the job posting"
}`;
}

function stripFences(text) {
  return text
    .replace(/^```json\s*/m, '')
    .replace(/^```\s*/m, '')
    .replace(/```\s*$/m, '')
    .trim();
}

function parseJobsFromText(text) {
  const jsonStr = stripFences(text);
  try {
    const parsed = JSON.parse(jsonStr);
    if (Array.isArray(parsed)) return parsed;
    // Sometimes model wraps in an object
    return parsed.jobs || parsed.results || Object.values(parsed)[0];
  } catch {
    return null;
  }
}

export default async function handler(req, res) {
  if (req.method === 'OPTIONS') {
    res.setHeader('Access-Control-Allow-Origin', '*');
    res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS');
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
    return res.status(200).end();
  }

  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Content-Type', 'application/json');

  const {
    resumeAnalysis,
    preferences,
    likedJobs = [],
    skippedJobs = [],
    count = 10,
  } = req.body || {};

  if (!resumeAnalysis || !preferences) {
    return res.status(400).json({ error: 'resumeAnalysis and preferences are required' });
  }

  const systemPrompt = buildSystemPrompt(
    resumeAnalysis,
    preferences,
    likedJobs.slice(-10),
    skippedJobs.slice(-10),
    count
  );

  const model = genAI.getGenerativeModel({
    model: 'gemini-1.5-flash',
    systemInstruction: systemPrompt,
    tools: [{ functionDeclarations: [webSearchDeclaration] }],
    generationConfig: { maxOutputTokens: 4096 },
  });

  const chat = model.startChat();
  const MAX_TURNS = 12;
  let turns = 0;

  try {
    let result = await chat.sendMessage(
      `Find ${count} real, currently open job positions for this candidate. Search thoroughly across multiple job boards.`
    );

    while (turns < MAX_TURNS) {
      turns++;

      const candidate = result.response.candidates?.[0];
      if (!candidate) {
        return res.status(500).json({ error: 'Agent returned no response' });
      }

      if (candidate.finishReason === 'SAFETY') {
        return res.status(500).json({ error: 'Response blocked by safety filters. Try different preferences.' });
      }

      const parts = candidate.content?.parts || [];
      const fnParts = parts.filter((p) => p.functionCall);

      if (fnParts.length === 0) {
        // No function calls — model is done, extract the JSON
        const textPart = parts.find((p) => p.text);
        if (!textPart) {
          return res.status(500).json({ error: 'Agent returned no text output' });
        }

        const jobs = parseJobsFromText(textPart.text);
        if (!Array.isArray(jobs)) {
          return res.status(500).json({ error: 'Failed to parse job results. Please try again.' });
        }

        jobs.forEach((job, i) => {
          if (!job.id) job.id = `job-${Date.now()}-${i}`;
        });

        return res.status(200).json(jobs);
      }

      // Execute all function calls in parallel
      const fnResponses = await Promise.all(
        fnParts.map(async (part) => {
          let searchResults = [];
          try {
            searchResults = await braveSearch(part.functionCall.args.query);
          } catch (err) {
            console.error('Search error for query:', part.functionCall.args.query, err);
          }
          return {
            functionResponse: {
              name: part.functionCall.name,
              response: { results: searchResults },
            },
          };
        })
      );

      result = await chat.sendMessage(fnResponses);
    }

    return res.status(500).json({ error: 'Agent did not complete within expected turns' });
  } catch (err) {
    console.error('search-jobs error:', err);
    const msg = err?.message || '';
    if (msg.includes('API_KEY') || msg.includes('403')) {
      return res.status(401).json({ error: 'Invalid Gemini API key. Check your key at aistudio.google.com.' });
    }
    if (msg.includes('429')) {
      return res.status(429).json({ error: 'Rate limit reached. Wait a moment and try again (free tier: 15 requests/min).' });
    }
    return res.status(500).json({ error: 'Job search failed. Please try again.' });
  }
}
