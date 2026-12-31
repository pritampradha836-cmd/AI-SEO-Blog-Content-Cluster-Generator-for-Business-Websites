import type { BusinessProfile, PromptTemplate } from '../types/seo';

export const PROMPT_TEMPLATES: PromptTemplate[] = [
  {
    id: 'prompt-cluster-strategy',
    stage: 'Stage 1',
    title: 'Content Cluster & Keyword Intent Map',
    purpose: 'Turns a business profile into a pillar-and-spoke SEO roadmap with intent classification and internal link targets.',
    bestFor: 'ChatGPT, Claude, or Gemini — planning a new client or niche',
    template: `Act as a principal SEO strategist at a high-performing content agency.

Build a complete SEO Content Cluster for the following business:
- Business Name: {{business_name}}
- Business Type: {{business_type}}
- City / Region: {{city}}
- Key Neighborhoods / Service Areas: {{neighborhoods}}
- Core Services: {{core_services}}
- Target Audience: {{target_audience}}
- Primary Business Goal: {{primary_goal}}
- Website Domain: {{website_domain}}
- Main Cluster Topic: {{cluster_topic}}

Deliver:
1. One Pillar Page targeting a broad commercial-local keyword (1,800–2,400 words target).
2. Four to five Supporting Cluster Blogs covering:
   - Service pricing & cost expectations in {{city}}
   - Safety, myth-busting, or common patient/buyer FAQ
   - Buyer's checklist ("how to choose the right {{business_type}} in {{city}}")
   - Specific problem or treatment comparison
3. For every piece, return a table with:
   - Title, URL slug (/blog/...), Primary Keyword, Secondary Keywords (3–4), Local Modifier, Search Intent (Informational / Commercial Investigation / Transactional / Local Navigation), Intent Rationale, Funnel Stage (TOFU / MOFU / BOFU), and Target Word Count.
4. Map bidirectional internal links:
   - Pillar -> every Supporting Blog (with exact anchor text)
   - Every Supporting Blog -> Pillar
   - At least 2 relevant Supporting -> Supporting cross-links.`
  },
  {
    id: 'prompt-outline-builder',
    stage: 'Stage 2',
    title: 'SEO Blog Outline Generator (H1–H3)',
    purpose: 'Produces a search-intent-matched heading hierarchy, snippet hook, table concept, and People Also Ask FAQ list.',
    bestFor: 'Editorial approval before writing long-form drafts',
    template: `Act as an SEO editor trained on the clarity and structure of Backlinko and Ahrefs.

Create a publication-ready H1–H3 blog outline for {{business_name}} ({{business_type}} in {{city}}).
- Target Keyword: {{primary_keyword}}
- Secondary Keywords: {{secondary_keywords}}
- Search Intent: {{search_intent}}
- Audience: {{target_audience}}
- Funnel Stage: {{funnel_stage}}
- Tone: {{brand_tone}}

Output:
1. SEO Meta Title (<= 60 characters, primary keyword near front)
2. Meta Description (145–155 characters with clear benefit + {{city}})
3. Direct 2-sentence answer hook for the opening paragraph (optimized for Google featured snippets)
4. Full H1 -> H2 -> H3 outline (4–6 H2s, nested H3s where helpful). For each H2, include a 1-line editorial note explaining what question it resolves for the reader.
5. One data/comparison table idea that makes the post genuinely more useful than competitors.
6. Internal link placements pointing back to {{business_name}}'s pillar guide and relevant supporting posts.
7. Four FAQ questions mirroring Google "People Also Ask" queries in {{city}}.`
  },
  {
    id: 'prompt-pillar-writer',
    stage: 'Stage 3',
    title: 'Long-Form Pillar Blog Writer',
    purpose: 'Writes an authoritative, scannable, conversion-focused guide that anchors the entire topic cluster.',
    bestFor: 'Flagship local service guides and money-page support articles',
    template: `Write a comprehensive, human-readable pillar blog article for {{business_name}} ({{website_domain}}).

Context:
- Business Type: {{business_type}}
- City & Neighborhoods: {{city}} ({{neighborhoods}})
- Core Services: {{core_services}}
- Primary Keyword: {{primary_keyword}}
- Brand Tone: {{brand_tone}}
- Conversion Goal: {{primary_goal}}

Structure & Quality Rules:
1. Start with a direct, reassuring 2-sentence answer hook that proves {{business_name}} understands what {{city}} residents actually compare before booking.
2. Follow a clear H2/H3 structure covering:
   - What sets a great {{business_type}} apart
   - Core services explained simply (with a clean Markdown comparison/cost table)
   - What to expect step-by-step during your first visit or consultation
   - How to evaluate credentials, hygiene/quality, and pricing transparency
   - Serving {{neighborhoods}} and local accessibility
3. Keep paragraphs to 2–3 sentences. Use scannable bullets and concrete examples. Avoid robotic filler phrases ("In today's fast-paced world...", "Look no further...").
4. Insert natural internal link anchors to all supporting cluster blogs using exact [anchor text](/blog/slug) syntax.
5. Close with 4 realistic FAQs and a helpful, zero-pressure call-to-action aligned with {{primary_goal}}.`
  },
  {
    id: 'prompt-supporting-writer',
    stage: 'Stage 4',
    title: 'Supporting Cluster Article Writer',
    purpose: 'Drafts focused 1,000–1,300 word spoke articles that win long-tail queries and funnel authority to the pillar.',
    bestFor: 'Pricing breakdowns, FAQs, safety explainers, and comparisons',
    template: `Write a focused, helpful supporting SEO blog post (1,000–1,300 words) for {{business_name}} in {{city}}.

- Topic / Working Title: {{article_title}}
- Primary Keyword: {{primary_keyword}}
- Search Intent: {{search_intent}}
- Audience: {{target_audience}}
- Pillar Guide to Link Back To: {{pillar_title}} ({{pillar_slug}})
- Brand Tone: {{brand_tone}}

Writing Rules:
1. Answer the searcher's main question within the first 40 words so the article satisfies intent immediately.
2. Include real decision-making nuance: cost drivers, trade-offs, who is a good fit, and when to ask follow-up questions.
3. Add one clean Markdown table (cost factors, side-by-side comparison, or checklist).
4. Mention {{city}} and nearby areas ({{neighborhoods}}) naturally—only where local context genuinely helps the reader.
5. Include a natural internal link back to the pillar guide using [descriptive anchor text]({{pillar_slug}}) in the first half AND a relevant cross-link to another supporting article near the conclusion.
6. End with 3–4 concise FAQs and a clear next-step CTA for {{business_name}}.`
  },
  {
    id: 'prompt-local-adapter',
    stage: 'Stage 5',
    title: 'Local SEO Adaptation & Multi-City Scaler',
    purpose: 'Adapts a winning blog post for a new city, neighborhood cluster, and local price range without clunky find-and-replace.',
    bestFor: 'Multi-location businesses and agencies selling SEO retainers across cities',
    template: `Adapt the SEO article below for a new target city while keeping the structure, helpfulness, and brand voice of {{business_name}}.

- Original City: {{city}}
- New Target City: [INSERT NEW CITY]
- New Neighborhoods / Landmarks: [INSERT 3–5 NEIGHBORHOODS]
- Currency / Local Pricing Context: [INSERT LOCAL RANGE]

Source Article:
[PASTE EXISTING BLOG MARKDOWN]

Instructions:
1. Rewrite the Title, URL slug, Meta Title, Meta Description, and Primary Keyword to naturally target the new city + service phrase.
2. Replace geographic references, travel/parking tips, and neighborhood examples so a local resident would recognize the article as genuinely written for their city.
3. Adjust any pricing or scheduling notes to match typical expectations in the new market.
4. Keep every internal link structure intact (updating slugs cleanly for the new location cluster).
5. Suggest 3 LocalBusiness / FAQPage schema points worth adding on the live website.`
  },
];

export function hydratePrompt(
  template: string,
  business: BusinessProfile,
  clusterTopic: string,
  articleOverrides?: {
    title?: string;
    primaryKeyword?: string;
    secondaryKeywords?: string;
    searchIntent?: string;
    funnelStage?: string;
    pillarTitle?: string;
    pillarSlug?: string;
  }
): string {
  const map: Record<string, string> = {
    '{{business_name}}': business.businessName || '[Business Name]',
    '{{business_type}}': business.businessType || '[Business Type]',
    '{{city}}': business.city || '[City]',
    '{{neighborhoods}}': business.neighborhoods || business.city || '[Neighborhoods]',
    '{{core_services}}': business.coreServices || '[Core Services]',
    '{{target_audience}}': business.targetAudience || '[Target Audience]',
    '{{brand_tone}}': business.brandTone || 'Helpful, clear, and trustworthy',
    '{{primary_goal}}': business.primaryGoal || '[Primary Business Goal]',
    '{{website_domain}}': business.websiteDomain || 'yourbusiness.com',
    '{{cluster_topic}}': clusterTopic || `${business.businessType} in ${business.city}`,
    '{{primary_keyword}}': articleOverrides?.primaryKeyword || `${business.businessType.toLowerCase()} in ${business.city.toLowerCase()}`,
    '{{secondary_keywords}}': articleOverrides?.secondaryKeywords || `${business.coreServices}`,
    '{{search_intent}}': articleOverrides?.searchIntent || 'Commercial Investigation',
    '{{funnel_stage}}': articleOverrides?.funnelStage || 'MOFU',
    '{{article_title}}': articleOverrides?.title || `[Supporting Blog Title for ${business.city}]`,
    '{{pillar_title}}': articleOverrides?.pillarTitle || `Best ${business.businessType} in ${business.city}`,
    '{{pillar_slug}}': articleOverrides?.pillarSlug || `/blog/best-${business.businessType.toLowerCase().replace(/[^a-z0-9]+/g, '-')}-${business.city.toLowerCase().replace(/[^a-z0-9]+/g, '-')}`,
  };

  let output = template;
  for (const [token, value] of Object.entries(map)) {
    output = output.split(token).join(value);
  }
  return output;
}
