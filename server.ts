import 'dotenv/config';
import express from 'express';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { GoogleGenAI } from '@google/genai';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT || 3000);
const isProduction = process.env.NODE_ENV === 'production';

function getGeminiClient(): GoogleGenAI {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    throw new Error('GEMINI_API_KEY is not configured. Please add it in Settings > Secrets.');
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: { headers: { 'User-Agent': 'aistudio-build' } },
  });
}

function cleanJsonString(raw: string): string {
  const trimmed = raw.trim();
  const fenced = trimmed.match(/```(?:json)?\s*([\s\S]*?)\s*```/);
  if (fenced) {
    return fenced[1].trim();
  }
  return trimmed;
}

function extractErrorMessage(err: unknown): { status: number; message: string } {
  const fallback = { status: 500, message: 'Failed to complete AI request. Please try again.' };
  if (!err || typeof err !== 'object') {
    return fallback;
  }
  const errorObj = err as { status?: number; message?: string; code?: string };
  const msg = String(errorObj.message || fallback.message);
  if (msg.includes('API_KEY_INVALID') || msg.includes('PERMISSION_DENIED') || errorObj.status === 403) {
    return {
      status: 403,
      message: 'API key error: please verify your Gemini API key in Settings > Secrets.',
    };
  }
  if (msg.includes('RESOURCE_EXHAUSTED') || errorObj.status === 429) {
    return {
      status: 429,
      message: 'Rate limit or quota reached. Please wait a moment or check your billing-enabled API key in Settings > Secrets.',
    };
  }
  if (msg.includes('GEMINI_API_KEY is not configured')) {
    return { status: 500, message: msg };
  }
  return { status: errorObj.status && errorObj.status >= 400 && errorObj.status < 600 ? errorObj.status : 500, message: msg };
}

function sanitizeText(value: unknown, maxLen = 400): string {
  if (typeof value !== 'string') return '';
  return value.trim().slice(0, maxLen);
}

const app = express();
app.use(express.json({ limit: '2mb' }));

// Health check
app.get('/api/health', (_req, res) => {
  res.json({ ok: true });
});

// 1. Generate a complete SEO Content Cluster strategy + outlines + full pillar intro
app.post('/api/seo/generate-cluster', async (req, res) => {
  try {
    const { business, clusterTopic, supportingCount } = req.body ?? {};
    const businessName = sanitizeText(business?.businessName, 120);
    const businessType = sanitizeText(business?.businessType, 120);
    const city = sanitizeText(business?.city, 120);
    const neighborhoods = sanitizeText(business?.neighborhoods, 240);
    const coreServices = sanitizeText(business?.coreServices, 360);
    const targetAudience = sanitizeText(business?.targetAudience, 240);
    const brandTone = sanitizeText(business?.brandTone, 120) || 'Helpful, authoritative, plain-spoken';
    const primaryGoal = sanitizeText(business?.primaryGoal, 180) || 'Drive consultation bookings and local organic traffic';
    const websiteDomain = sanitizeText(business?.websiteDomain, 160) || 'example.com';
    const topic = sanitizeText(clusterTopic, 200);
    const count = Math.min(5, Math.max(3, Number(supportingCount) || 4));

    if (!businessName || !businessType || !city || !coreServices) {
      res.status(400).json({ error: 'Please fill in Business Name, Business Type, City, and Core Services.' });
      return;
    }

    const ai = getGeminiClient();

    const schema = {
      type: 'object',
      properties: {
        clusterTopic: { type: 'string' },
        strategySummary: { type: 'string' },
        localSeoStrategy: { type: 'string' },
        articles: {
          type: 'array',
          items: {
            type: 'object',
            properties: {
              role: { type: 'string', enum: ['pillar', 'supporting'] },
              title: { type: 'string' },
              slug: { type: 'string' },
              metaTitle: { type: 'string' },
              metaDescription: { type: 'string' },
              primaryKeyword: { type: 'string' },
              secondaryKeywords: { type: 'array', items: { type: 'string' } },
              localModifier: { type: 'string' },
              searchIntent: {
                type: 'string',
                enum: ['Commercial Investigation', 'Informational', 'Transactional', 'Local Navigation'],
              },
              intentRationale: { type: 'string' },
              funnelStage: { type: 'string', enum: ['TOFU', 'MOFU', 'BOFU'] },
              targetWordCount: { type: 'integer' },
              categoryLabel: { type: 'string' },
              outline: {
                type: 'array',
                items: {
                  type: 'object',
                  properties: {
                    level: { type: 'string', enum: ['H1', 'H2', 'H3'] },
                    text: { type: 'string' },
                    notes: { type: 'string' },
                  },
                  required: ['level', 'text'],
                },
              },
              bodyMarkdown: { type: 'string' },
              faqs: {
                type: 'array',
                items: {
                  type: 'object',
                  properties: {
                    question: { type: 'string' },
                    answer: { type: 'string' },
                  },
                  required: ['question', 'answer'],
                },
              },
              internalLinks: {
                type: 'array',
                items: {
                  type: 'object',
                  properties: {
                    anchorText: { type: 'string' },
                    targetSlug: { type: 'string' },
                    targetTitle: { type: 'string' },
                    direction: {
                      type: 'string',
                      enum: ['pillar-to-support', 'support-to-pillar', 'support-to-support'],
                    },
                    placementHint: { type: 'string' },
                  },
                  required: ['anchorText', 'targetSlug', 'targetTitle', 'direction', 'placementHint'],
                },
              },
              ctaText: { type: 'string' },
            },
            required: [
              'role',
              'title',
              'slug',
              'metaTitle',
              'metaDescription',
              'primaryKeyword',
              'secondaryKeywords',
              'localModifier',
              'searchIntent',
              'intentRationale',
              'funnelStage',
              'targetWordCount',
              'categoryLabel',
              'outline',
              'bodyMarkdown',
              'faqs',
              'internalLinks',
              'ctaText',
            ],
          },
        },
      },
      required: ['clusterTopic', 'strategySummary', 'localSeoStrategy', 'articles'],
    };

    const prompt = `Create a complete, client-ready SEO Blog & Content Cluster Pack for the following business:

Business Name: ${businessName}
Business Type: ${businessType}
City / Primary Location: ${city}
Neighborhoods / Service Areas: ${neighborhoods || city}
Core Services: ${coreServices}
Target Audience: ${targetAudience || 'Local customers comparing options and ready to book'}
Brand Tone: ${brandTone}
Primary Business Goal: ${primaryGoal}
Website Domain: ${websiteDomain}
Main Cluster Topic (if specified): ${topic || `Best ${businessType} services in ${city}`}

Deliver EXACTLY ${1 + count} articles in the "articles" array:
- Item 0 MUST have role "pillar" (comprehensive local guide targeting high-intent commercial keyword, targetWordCount 1800–2400).
- Items 1..${count} MUST have role "supporting" (covering pricing/cost, safety or myth-busting FAQ, comparison/how-to-choose, and specific high-margin service or local problem, targetWordCount 1000–1500).

Requirements:
1. Every slug must be lowercase kebab-case starting with "/blog/" (e.g. "/blog/dental-implant-cost-bangalore").
2. Every article must have a structured H1–H3 outline (1 H1, 4–6 H2s, nested H3s).
3. For internalLinks, connect the pillar to EVERY supporting article (direction: "pillar-to-support"), connect every supporting article back to the pillar (direction: "support-to-pillar"), and include 1 relevant cross-link between supporting articles where helpful ("support-to-support"). Every targetSlug MUST exactly match one of the generated article slugs.
4. For bodyMarkdown:
   - Write the FULL, readable, polished blog article for the Pillar article (900–1200 words of crisp real-world prose using ## and ### headings, practical bullet lists, a clean Markdown table for services/costs or comparisons, natural mentions of ${city} and neighborhoods, and contextual Markdown internal links like [exact anchor text](/blog/target-slug)).
   - For each Supporting article, write a substantial, immediately publishable article (550–750 words of crisp real-world prose with ## and ### headings, local context for ${city}, natural internal links back to the pillar, and actionable takeaways). Users can later click "Expand to Full Article" to deepen any post.
5. Include 3–4 realistic FAQ items per article reflecting Google "People Also Ask" queries.
6. Ensure content is human-readable, free of fluff, locally authentic to ${city}, and finishes with a concrete business-focused CTA.`;

    const interaction = await ai.interactions.create({
      model: 'gemini-helium',
      system_instruction:
        'You are a principal SEO strategist and editorial director at a top content agency. Produce structured, locally grounded, search-intent-driven content clusters that win rankings and drive real leads. Never fabricate unverifiable licenses or medical guarantees; keep advice practical and transparent. Respond strictly with valid JSON matching the requested schema.',
      input: prompt,
      store: false,
      response_format: {
        type: 'text',
        mime_type: 'application/json',
        schema,
      },
    });

    const rawText = interaction.output_text ?? '';
    if (!rawText.trim()) {
      throw new Error('The AI model returned an empty response. Please try again.');
    }

    const parsed = JSON.parse(cleanJsonString(rawText));
    const now = new Date().toISOString();
    const packId = `pack-${Date.now()}`;

    const articles = Array.isArray(parsed.articles)
      ? parsed.articles.map((art: Record<string, unknown>, idx: number) => ({
          ...art,
          id: `${packId}-art-${idx}`,
          slug:
            typeof art.slug === 'string' && art.slug.startsWith('/')
              ? art.slug
              : `/blog/${String(art.slug || `article-${idx}`).replace(/^\/+/, '')}`,
        }))
      : [];

    res.json({
      id: packId,
      createdAt: now,
      updatedAt: now,
      clusterTopic: parsed.clusterTopic || topic || `${businessType} in ${city}`,
      strategySummary: parsed.strategySummary || '',
      localSeoStrategy: parsed.localSeoStrategy || '',
      business: {
        businessName,
        businessType,
        city,
        neighborhoods,
        coreServices,
        targetAudience,
        brandTone,
        primaryGoal,
        websiteDomain,
      },
      articles,
    });
  } catch (err) {
    const { status, message } = extractErrorMessage(err);
    res.status(status).json({ error: message });
  }
});

// 2. Write or expand a single full long-form blog article inside an existing cluster
app.post('/api/seo/generate-article', async (req, res) => {
  try {
    const { business, article, siblingArticles } = req.body ?? {};
    if (!business?.businessName || !article?.title) {
      res.status(400).json({ error: 'Missing business profile or article metadata.' });
      return;
    }

    const ai = getGeminiClient();

    const siblingList = Array.isArray(siblingArticles)
      ? siblingArticles
          .filter((s: { slug?: string }) => s?.slug && s.slug !== article.slug)
          .map((s: { title?: string; slug?: string; role?: string }) => `- [${s.title}](${s.slug}) (${s.role})`)
          .join('\n')
      : '';

    const outlineText = Array.isArray(article.outline)
      ? article.outline
          .map((h: { level?: string; text?: string }) => `${h.level}: ${h.text}`)
          .join('\n')
      : '';

    const schema = {
      type: 'object',
      properties: {
        metaTitle: { type: 'string' },
        metaDescription: { type: 'string' },
        bodyMarkdown: { type: 'string' },
        faqs: {
          type: 'array',
          items: {
            type: 'object',
            properties: {
              question: { type: 'string' },
              answer: { type: 'string' },
            },
            required: ['question', 'answer'],
          },
        },
        ctaText: { type: 'string' },
      },
      required: ['metaTitle', 'metaDescription', 'bodyMarkdown', 'faqs', 'ctaText'],
    };

    const prompt = `Write a complete, publish-ready, long-form SEO blog post for ${sanitizeText(business.businessName, 120)} (${sanitizeText(business.businessType, 120)}) in ${sanitizeText(business.city, 120)}.

Article Title: ${sanitizeText(article.title, 200)}
Role: ${article.role === 'pillar' ? 'Pillar Guide (target 1,500–1,900 words)' : 'Supporting Cluster Blog (target 1,000–1,300 words)'}
Primary Keyword: ${sanitizeText(article.primaryKeyword, 120)}
Secondary Keywords: ${Array.isArray(article.secondaryKeywords) ? article.secondaryKeywords.join(', ') : ''}
Local Neighborhoods: ${sanitizeText(business.neighborhoods || business.city, 200)}
Search Intent: ${sanitizeText(article.searchIntent, 80)}
Target Audience: ${sanitizeText(business.targetAudience, 200)}
Brand Tone: ${sanitizeText(business.brandTone, 120)}
Primary Business Goal: ${sanitizeText(business.primaryGoal, 160)}

Outline to follow strictly:
${outlineText}

Internal cluster articles available to link naturally (use exact Markdown links [descriptive anchor text](/blog/slug)):
${siblingList || 'Link naturally to the main pillar service guide.'}

Writing quality rules:
- Open with a strong, direct hook answering the searcher's exact question in the first 2 sentences (featured snippet ready).
- Use clean ## H2 and ### H3 Markdown headings, short scannable paragraphs (2–3 sentences), bullet points, and at least ONE helpful Markdown comparison/pricing/checklist table.
- Mention ${sanitizeText(business.city, 120)} and local areas naturally (no keyword stuffing).
- Include 2–4 natural internal Markdown links pointing to the sibling cluster articles listed above.
- End with a trustworthy, helpful conclusion tailored to ${sanitizeText(business.businessName, 120)}'s booking/consultation goal.
- Do NOT include the top-level H1 inside bodyMarkdown (it is rendered separately as the page title).
- Provide 4 sharp "People Also Ask" FAQ items.`;

    const interaction = await ai.interactions.create({
      model: 'gemini-helium',
      system_instruction:
        'You are a senior SEO content writer producing human-grade, agency-caliber articles inspired by the clarity and structure of Backlinko and Ahrefs. Zero fluff, concrete takeaways, natural local SEO. Output valid JSON matching the schema.',
      input: prompt,
      store: false,
      response_format: {
        type: 'text',
        mime_type: 'application/json',
        schema,
      },
    });

    const rawText = interaction.output_text ?? '';
    if (!rawText.trim()) {
      throw new Error('The AI model returned an empty article response.');
    }

    const parsed = JSON.parse(cleanJsonString(rawText));
    res.json(parsed);
  } catch (err) {
    const { status, message } = extractErrorMessage(err);
    res.status(status).json({ error: message });
  }
});

// 3. Adapt an entire content cluster or single article to a new city/region for Local SEO
app.post('/api/seo/adapt-local', async (req, res) => {
  try {
    const { business, article, targetCity, targetNeighborhoods } = req.body ?? {};
    const newCity = sanitizeText(targetCity, 120);
    const newAreas = sanitizeText(targetNeighborhoods, 240);

    if (!newCity || !article?.title) {
      res.status(400).json({ error: 'Please provide a target city to adapt this article for.' });
      return;
    }

    const ai = getGeminiClient();

    const schema = {
      type: 'object',
      properties: {
        title: { type: 'string' },
        slug: { type: 'string' },
        metaTitle: { type: 'string' },
        metaDescription: { type: 'string' },
        primaryKeyword: { type: 'string' },
        localModifier: { type: 'string' },
        bodyMarkdown: { type: 'string' },
        faqs: {
          type: 'array',
          items: {
            type: 'object',
            properties: {
              question: { type: 'string' },
              answer: { type: 'string' },
            },
            required: ['question', 'answer'],
          },
        },
        ctaText: { type: 'string' },
      },
      required: [
        'title',
        'slug',
        'metaTitle',
        'metaDescription',
        'primaryKeyword',
        'localModifier',
        'bodyMarkdown',
        'faqs',
        'ctaText',
      ],
    };

    const prompt = `Adapt the following SEO blog post for a new target city and local audience while keeping the core editorial quality, structure, and helpfulness intact.

Business Name: ${sanitizeText(business?.businessName, 120)}
Business Type: ${sanitizeText(business?.businessType, 120)}
Original City: ${sanitizeText(business?.city, 120)}
NEW Target City: ${newCity}
NEW Target Neighborhoods / Areas: ${newAreas || newCity}

Original Title: ${sanitizeText(article.title, 200)}
Original Primary Keyword: ${sanitizeText(article.primaryKeyword, 120)}
Original Article Markdown:
${String(article.bodyMarkdown || '').slice(0, 8000)}

Instructions:
1. Update the title, slug (lowercase kebab-case starting with "/blog/"), metaTitle, metaDescription, primaryKeyword, and localModifier to naturally target ${newCity}.
2. Adapt all geographic references, local neighborhood mentions, commute/accessibility context, and realistic local price expectations to fit ${newCity} (use local currency naturally if the region changed).
3. Keep the H2/H3 structure and tables readable and conversion-focused.
4. Return 3–4 localized FAQ questions and a localized CTA.`;

    const interaction = await ai.interactions.create({
      model: 'gemini-helium',
      system_instruction:
        'You are a local SEO specialist who adapts service business articles across cities without awkward find-and-replace artifacts. Output valid JSON matching the schema.',
      input: prompt,
      store: false,
      response_format: {
        type: 'text',
        mime_type: 'application/json',
        schema,
      },
    });

    const rawText = interaction.output_text ?? '';
    if (!rawText.trim()) {
      throw new Error('The AI model returned an empty localization response.');
    }

    const parsed = JSON.parse(cleanJsonString(rawText));
    res.json(parsed);
  } catch (err) {
    const { status, message } = extractErrorMessage(err);
    res.status(status).json({ error: message });
  }
});

async function startServer() {
  if (!isProduction) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(__dirname, 'dist');
    app.use(express.static(distPath));
    app.get(/^(?!\/api).*/, (_req, res) => {
      const indexHtml = path.join(distPath, 'index.html');
      if (fs.existsSync(indexHtml)) {
        res.sendFile(indexHtml);
      } else {
        res.status(404).send('Build output not found. Run npm run build first.');
      }
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`ClusterPress server listening on http://localhost:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
