const dotenv = require('dotenv');
dotenv.config();

const API_KEY = process.env.GROQ_API_KEY;
// Default model is llama-3.1-8b-instant (via Groq OpenAI-compatible endpoint)
const MODEL = process.env.GROQ_MODEL || 'llama-3.1-8b-instant';
const BASE_URL = process.env.GROQ_URL || 'https://api.groq.com/openai/v1';

function makeUrl() {
  // Use OpenAI-compatible chat completion endpoint, since Groq supports it.
  return `${BASE_URL.replace(/\/+$/, '')}/chat/completions`;
}

async function generateText(prompt) {
  if (!API_KEY) {
    console.warn('GROQ_API_KEY is not set; skipping Groq request.');
    return null;
  }

  const url = makeUrl();
  const body = {
    model: MODEL,
    messages: [{ role: 'user', content: prompt }],
    temperature: 0.7,
    max_tokens: 256,
  };

  try {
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
      throw new Error(`Groq API error: ${res.status} ${res.statusText} - ${text}`);
    }

    const json = await res.json();

    // Groq output is usually in json.output[0] or json.output
    const candidateText =
      (Array.isArray(json?.output) ? json.output[0] : json?.output) ||
      json?.choices?.[0]?.text ||
      json?.result;

    if (!candidateText) {
      console.warn('Groq response did not include text output:', JSON.stringify(json));
      return null;
    }

    return String(candidateText).trim();
  } catch (err) {
    console.warn('Groq request failed:', err.message || err);
    return null;
  }
}

module.exports = {
  generateText,
  MODEL,
};
