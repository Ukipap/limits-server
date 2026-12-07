const express = require('express');
const cors = require('cors');
const app = express();
app.use(cors());

require('dotenv').config();

const KEYS = {
  cerebras: process.env.CEREBRAS_API_KEY,
  groq: process.env.GROQ_API_KEY,
  cfAccount: process.env.CF_ACCOUNT_ID,
  cfToken: process.env.CF_API_TOKEN,
};

// Groq — делаем тестовый запрос на 1 токен, читаем хедеры
app.get('/groq', async (req, res) => {
  try {
    const r = await fetch('https://api.groq.com/openai/v1/chat/completions', {
      method: 'POST',
      headers: { 'Authorization': `Bearer ${KEYS.groq}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({ model: 'llama-3.3-70b-versatile', messages: [{ role: 'user', content: 'hi' }], max_tokens: 1 })
    });
    res.json({
      limitRequests: parseInt(r.headers.get('x-ratelimit-limit-requests') || 14400),
      remainRequests: parseInt(r.headers.get('x-ratelimit-remaining-requests') || 0),
      limitTokens: parseInt(r.headers.get('x-ratelimit-limit-tokens') || 12000),
      remainTokens: parseInt(r.headers.get('x-ratelimit-remaining-tokens') || 0),
    });
  } catch(e) { res.status(500).json({ error: e.message }); }
});

// Cerebras — проверяем модели (бесплатный запрос)
app.get('/cerebras', async (req, res) => {
  try {
    const r = await fetch('https://api.cerebras.ai/v1/models', {
      headers: { 'Authorization': `Bearer ${KEYS.cerebras}` }
    });
    if (!r.ok) throw new Error(`HTTP ${r.status}`);
    // Cerebras не даёт usage в API, считаем запросы локально
    res.json({ ok: true, remaining: 1000000 });
  } catch(e) { res.status(500).json({ error: e.message }); }
});

// Cloudflare
app.get('/cloudflare', async (req, res) => {
  try {
    const r = await fetch(
      `https://api.cloudflare.com/client/v4/accounts/${KEYS.cfAccount}/ai/usage`,
      { headers: { 'Authorization': `Bearer ${KEYS.cfToken}` } }
    );
    const data = await r.json();
    if (!data.success) throw new Error(JSON.stringify(data.errors));
    res.json({ neurons_used: data.result?.neurons_used || 0 });
  } catch(e) { res.status(500).json({ error: e.message }); }
});

const path = require('path');
const publicPath = path.join(__dirname, 'public');
app.use(express.static(publicPath));
app.get('/', (req, res) => {
  res.sendFile(path.join(publicPath, 'index.html'));
});
app.listen(3131, () => console.log('Limits server running on http://localhost:3131'));
