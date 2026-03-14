const dotenv = require('dotenv');
dotenv.config();

const API_KEY = process.env.GEMINI_API_KEY;
const MODEL = process.env.GEMINI_MODEL || 'gemini-2.5';

// Gemini has had multiple endpoint formats over time. Allow configuration + a few fallbacks.
const BASE_URLS = [
  process.env.GEMINI_URL, // custom override
  'https://gemini.googleapis.com/v1',
  'https://api.generativeai.googleapis.com/v1',
  'https://api.generativeai.googleapis.com/v1beta2',
  'https://api.generativeai.googleapis.com/v1alpha2',
  'https://api.generativeai.googleapis.com/v1alpha1',
].filter(Boolean);

function makeRequestUrl(baseUrl) {
  return `${baseUrl.replace(/\/+$/, '')}/models/${MODEL}:generateText`;
}

async function requestGemini(url, body) {
  const res = await fetch(url, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${API_KEY}`,
    },
    body: JSON.stringify(body),
  });

  if (!res.ok) {
    const text = await res.text();
    const error = new Error(`Gemini API error: ${res.status} ${res.statusText} - ${text}`);
    error.status = res.status;
    error.responseText = text;
    throw error;
  }

  return res.json();
}

function extractTextFromResponse(json) {
  return (
    json?.candidates?.[0]?.output ||
    json?.choices?.[0]?.message?.content ||
    json?.choices?.[0]?.text ||
    (Array.isArray(json?.output) ? json.output[0]?.content : null)
  );
}

async function generateText(prompt) {
  if (!API_KEY) {
    console.warn('GEMINI_API_KEY is not set; skipping Gemini request.');
    return null;
  }

  const body = {
    prompt: {
      text: prompt,
    },
    temperature: 0.7,
    maxOutputTokens: 256,
  };

  for (const baseUrl of BASE_URLS) {
    const url = makeRequestUrl(baseUrl);
    try {
      const json = await requestGemini(url, body);
      const candidateText = extractTextFromResponse(json);

      if (!candidateText) {
        console.warn(`Gemini response did not include text output (url=${url}):`, JSON.stringify(json));
        continue;
      }

      return String(candidateText).trim();
    } catch (err) {
      // Try next endpoint for any error; this makes it robust if one URL is obsolete.
      if (err.status === 404) {
        console.warn(`Gemini endpoint not found at ${url} (404); trying next configured endpoint.`);
      } else {
        console.warn(`Gemini request failed (url=${url}):`, err.message || err);
      }
      continue;
    }
  }

  console.warn('All Gemini endpoints failed; falling back to OpenAI if available.');

  // Fallback to OpenAI if available (useful for development / testing).
  if (process.env.OPENAI_API_KEY) {
    console.log('Using OpenAI fallback (OPENAI_API_KEY detected).');
    return openaiGenerateText(prompt);
  }

  return null;
}

async function openaiGenerateText(prompt) {
  const OPENAI_KEY = process.env.OPENAI_API_KEY;
  if (!OPENAI_KEY) return null;

  try {
    const res = await fetch('https://api.openai.com/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${OPENAI_KEY}`,
      },
      body: JSON.stringify({
        model: process.env.OPENAI_MODEL || 'gpt-4o-mini',
        messages: [{ role: 'user', content: prompt }],
        temperature: 0.7,
        max_tokens: 256,
      }),
    });

    if (!res.ok) {
      const text = await res.text();
      throw new Error(`OpenAI API error: ${res.status} ${res.statusText} - ${text}`);
    }

    const json = await res.json();
    const message = json?.choices?.[0]?.message?.content || json?.choices?.[0]?.text;
    return message ? String(message).trim() : null;
  } catch (err) {
    console.warn('OpenAI fallback request failed:', err.message || err);
    return null;
  }
}

module.exports = {
  generateText,
};
