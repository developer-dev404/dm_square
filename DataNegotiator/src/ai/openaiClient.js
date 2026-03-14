const dotenv = require('dotenv');
dotenv.config();

const API_KEY = process.env.OPENAI_API_KEY;
const MODEL = process.env.OPENAI_MODEL || 'gpt-oss-20b';
const BASE_URL = process.env.OPENAI_URL || 'https://api.openai.com/v1';

async function generateText(prompt) {
  if (!API_KEY) {
    console.warn('OPENAI_API_KEY is not set; skipping OpenAI request.');
    return null;
  }

  const url = `${BASE_URL}/chat/completions`;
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
      throw new Error(`OpenAI API error: ${res.status} ${res.statusText} - ${text}`);
    }

    const json = await res.json();
    const message = json?.choices?.[0]?.message?.content || json?.choices?.[0]?.text;
    return message ? String(message).trim() : null;
  } catch (err) {
    console.warn('OpenAI request failed:', err.message || err);
    return null;
  }
}

module.exports = {
  generateText,
};
