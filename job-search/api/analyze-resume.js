import Anthropic from '@anthropic-ai/sdk';

const client = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY });

const ANALYSIS_PROMPT = `You are an expert resume parser. Extract structured information from the resume provided.

Return ONLY valid JSON with no explanation, no markdown fences, no extra text — just the raw JSON object.

Required output schema:
{
  "name": "Full Name",
  "currentTitle": "Most recent or target job title",
  "yearsOfExperience": <integer>,
  "skills": ["skill1", "skill2", ...],
  "industries": ["industry1", "industry2"],
  "education": "Highest degree and institution",
  "summary": "2-3 sentence professional summary in third person"
}

Rules:
- skills: list up to 15 most relevant technical and soft skills
- yearsOfExperience: estimate from dates if not stated explicitly; use 0 if unknown
- If a field cannot be determined, use an empty string or empty array
- Do not add any fields beyond those listed above`;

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

  const { resumeText, resumeBase64, mimeType } = req.body || {};

  if (!resumeText && !resumeBase64) {
    return res.status(400).json({ error: 'Resume content is required' });
  }

  let messageContent;
  if (resumeBase64) {
    messageContent = [
      {
        type: 'document',
        source: {
          type: 'base64',
          media_type: mimeType || 'application/pdf',
          data: resumeBase64,
        },
      },
      { type: 'text', text: ANALYSIS_PROMPT },
    ];
  } else {
    messageContent = `${ANALYSIS_PROMPT}\n\n<resume>\n${resumeText.slice(0, 40000)}\n</resume>`;
  }

  try {
    const message = await client.messages.create({
      model: 'claude-sonnet-4-6',
      max_tokens: 1024,
      messages: [{ role: 'user', content: messageContent }],
    });

    const rawText = message.content[0].text;
    const jsonStr = rawText
      .replace(/^```json\s*/m, '')
      .replace(/^```\s*/m, '')
      .replace(/```\s*$/m, '')
      .trim();

    const analysis = JSON.parse(jsonStr);
    return res.status(200).json(analysis);
  } catch (err) {
    console.error('analyze-resume error:', err);
    if (err instanceof SyntaxError) {
      return res.status(500).json({ error: 'Failed to parse resume analysis. Please try again.' });
    }
    return res.status(500).json({ error: 'Failed to analyze resume. Please try again.' });
  }
}
