import Anthropic from '@anthropic-ai/sdk';

const client = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY });

const webSearchTool = {
  name: 'web_search',
  description:
    'Search the web for real job openings. Use targeted queries for specific job boards. ' +
    'Good query patterns: "senior react engineer remote site:greenhouse.io", ' +
    '"product manager new york linkedin.com/jobs", "data scientist contract lever.co 2024"',
  input_schema: {
    type: 'object',
    properties: {
      query: {
        type: 'string',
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

  const messages = [
    {
      role: 'user',
      content: `Find ${count} real, currently open job positions for this candidate. Search thoroughly across multiple job boards.`,
    },
  ];

  const MAX_TURNS = 12;
  let turns = 0;

  try {
    while (turns < MAX_TURNS) {
      turns++;

      const response = await client.messages.create({
        model: 'claude-sonnet-4-6',
        max_tokens: 4096,
        system: systemPrompt,
        tools: [webSearchTool],
        messages,
      });

      if (response.stop_reason === 'end_turn') {
        const textBlock = response.content.find((b) => b.type === 'text');
        if (!textBlock) {
          return res.status(500).json({ error: 'Agent returned no text output' });
        }

        const jsonStr = stripFences(textBlock.text);
        let jobs;
        try {
          jobs = JSON.parse(jsonStr);
        } catch {
          // Sometimes the agent returns a JSON object with a jobs property
          try {
            const wrapper = JSON.parse(jsonStr);
            jobs = wrapper.jobs || wrapper.results || Object.values(wrapper)[0];
          } catch {
            return res.status(500).json({ error: 'Failed to parse job results. Please try again.' });
          }
        }

        if (!Array.isArray(jobs)) {
          return res.status(500).json({ error: 'Unexpected response format from agent' });
        }

        // Stamp IDs for any jobs missing them
        jobs.forEach((job, i) => {
          if (!job.id) job.id = `job-${Date.now()}-${i}`;
        });

        return res.status(200).json(jobs);
      }

      if (response.stop_reason === 'tool_use') {
        messages.push({ role: 'assistant', content: response.content });

        const toolUseBlocks = response.content.filter((b) => b.type === 'tool_use');
        const toolResults = await Promise.all(
          toolUseBlocks.map(async (tu) => {
            let searchResults = [];
            try {
              searchResults = await braveSearch(tu.input.query);
            } catch (err) {
              console.error('Search error for query:', tu.input.query, err);
            }
            return {
              type: 'tool_result',
              tool_use_id: tu.id,
              content: JSON.stringify(searchResults),
            };
          })
        );

        messages.push({ role: 'user', content: toolResults });
        continue;
      }

      // Unexpected stop reason (max_tokens, etc.)
      break;
    }

    return res.status(500).json({ error: 'Agent did not complete within expected turns' });
  } catch (err) {
    console.error('search-jobs error:', err);
    return res.status(500).json({ error: 'Job search failed. Please try again.' });
  }
}
