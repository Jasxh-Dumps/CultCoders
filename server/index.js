import express from 'express';
import fetch from 'node-fetch';
import dotenv from 'dotenv';

dotenv.config();

const app = express();
const port = process.env.PORT || 8787;

app.use(express.json());

// Minimal CORS to allow frontend calling from other ports (e.g., Vite preview)
app.use((req, res, next) => {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET,POST,OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization');
  if (req.method === 'OPTIONS') {
    return res.sendStatus(204);
  }
  next();
});

// Health check
app.get('/api/health', (_req, res) => {
  res.json({ ok: true });
});

// Simple in-memory cache for stability across repeated queries
const analysisCache = new Map(); // key -> { value, expiresAt }
const CACHE_TTL_MS = 1000 * 60 * 60 * 12; // 12 hours

function getCached(key) {
  const entry = analysisCache.get(key);
  if (!entry) return undefined;
  if (Date.now() > entry.expiresAt) {
    analysisCache.delete(key);
    return undefined;
  }
  return entry.value;
}

function setCached(key, value) {
  analysisCache.set(key, { value, expiresAt: Date.now() + CACHE_TTL_MS });
}

const delay = (ms) => new Promise((r) => setTimeout(r, ms));

// Shared prompt builder to enforce strict JSON output
function buildPrompt(compound) {
  return `You are a medical safety assistant. Given a medical compound, output ONLY a strict JSON object with these fields (and nothing else):\n\n{\n  "compound": string,\n  "riskScore": integer 1-10 (higher is more risky),\n  "harmfulChemicals": string[],\n  "expectedDiseases": string[],\n  "description": string (1-2 sentences),\n  "category": string,\n  "commonNames": string[],\n  "interactions": string[] (omit if unknown)\n}\n\nUse conservative, safety-first estimates. Keep arrays concise (3-6 items). Use plain strings. If uncertain, infer thoughtfully but avoid hallucinations.\n\nCompound: ${compound}\nJSON:`;
}

async function analyzeViaRouter({ compound, hfApiKey }) {
  const routerModel = process.env.HF_ROUTER_MODEL || 'openai/gpt-oss-120b:fireworks-ai';
  // up to 2 attempts on primary model, then try a known public backup model once
  const modelsToTry = [routerModel, 'Qwen/Qwen2.5-7B-Instruct'];
  let lastErr;
  for (let i = 0; i < modelsToTry.length; i++) {
    const modelToUse = modelsToTry[i];
    for (let attempt = 1; attempt <= 2; attempt++) {
      const response = await fetch('https://router.huggingface.co/v1/chat/completions', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${hfApiKey}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          model: modelToUse,
          messages: [
            {
              role: 'user',
              content: buildPrompt(compound)
            }
          ],
          temperature: 0.2,
          max_tokens: 700,
          stream: false
        })
      });

      if (!response.ok) {
        lastErr = new Error(`Router error: ${await response.text().catch(() => response.statusText)}`);
      } else {
        try {
          const data = await response.json();
          const content = data?.choices?.[0]?.message?.content || '';
          const jsonMatch = content.match(/\{[\s\S]*\}/);
          const parsed = JSON.parse(jsonMatch ? jsonMatch[0] : content);
          return parsed;
        } catch (e) {
          lastErr = new Error('Router parse error');
        }
      }

      if (attempt < 2) await delay(400);
    }
  }
  throw lastErr || new Error('Router failed');
}

async function analyzeViaInference({ compound, hfApiKey }) {
  const model = process.env.HF_MODEL || 'HuggingFaceH4/zephyr-7b-beta';

  const response = await fetch(`https://api-inference.huggingface.co/models/${encodeURIComponent(model)}`, {
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${hfApiKey}`,
      'Content-Type': 'application/json'
    },
    body: JSON.stringify({
      inputs: buildPrompt(compound),
      parameters: {
        max_new_tokens: 500,
        temperature: 0.2,
        return_full_text: false
      }
    })
  });

  if (!response.ok) {
    const text = await response.text().catch(() => '');
    throw new Error(text || 'HF API error');
  }

  const data = await response.json();
  const generated = Array.isArray(data)
    ? (data[0]?.generated_text || '')
    : (data?.generated_text || data?.[0]?.generated_text || '');

  let parsed;
  try {
    const jsonMatch = generated.match(/\{[\s\S]*\}/);
    parsed = JSON.parse(jsonMatch ? jsonMatch[0] : generated);
  } catch {
    throw new Error('Failed to parse model response');
  }

  return parsed;
}

// Analyze compound via HF Router first, falling back to Inference API
app.post('/api/analyze', async (req, res) => {
  try {
    const { compound } = req.body || {};
    if (!compound || typeof compound !== 'string' || !compound.trim()) {
      return res.status(400).json({ error: 'Invalid compound' });
    }

    const hfApiKey = process.env.HF_API_KEY;
    if (!hfApiKey) {
      return res.status(500).json({ error: 'HF_API_KEY not configured on server' });
    }

    const cacheKey = compound.trim().toLowerCase();
    const cached = getCached(cacheKey);
    if (cached) {
      return res.json(cached);
    }

    let parsed;
    try {
      // Try Router first (works with your provided example/token)
      parsed = await analyzeViaRouter({ compound, hfApiKey });
    } catch (routerErr) {
      try {
        // Fallback to Inference API
        parsed = await analyzeViaInference({ compound, hfApiKey });
      } catch (inferenceErr) {
        const details = String(routerErr?.message || inferenceErr?.message || 'Unknown error');
        return res.status(502).json({ error: 'HF API error', details });
      }
    }

    const result = {
      compound: String(parsed.compound || compound),
      riskScore: Math.max(1, Math.min(10, Number.isFinite(parsed.riskScore) ? Math.round(parsed.riskScore) : 5)),
      harmfulChemicals: Array.isArray(parsed.harmfulChemicals) ? parsed.harmfulChemicals.map(String).slice(0, 8) : [],
      expectedDiseases: Array.isArray(parsed.expectedDiseases) ? parsed.expectedDiseases.map(String).slice(0, 8) : [],
      description: String(parsed.description || `Risk assessment for ${compound}.`),
      category: String(parsed.category || 'Unknown'),
      commonNames: Array.isArray(parsed.commonNames) ? parsed.commonNames.map(String).slice(0, 8) : [compound.toLowerCase()],
      interactions: Array.isArray(parsed.interactions) ? parsed.interactions.map(String).slice(0, 8) : undefined
    };

    setCached(cacheKey, result);
    res.json(result);
  } catch (err) {
    res.status(500).json({ error: 'Unexpected server error' });
  }
});

app.listen(port, () => {
  // eslint-disable-next-line no-console
  console.log(`HF proxy server running on http://localhost:${port}`);
});


