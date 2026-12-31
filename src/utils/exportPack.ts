import { PROMPT_TEMPLATES, hydratePrompt } from '../data/promptSystem';
import type { BlogArticle, ContentClusterPack } from '../types/seo';

export function countWords(text: string): number {
  const cleaned = text.replace(/[#>*_`|[\]()]/g, ' ').trim();
  if (!cleaned) return 0;
  return cleaned.split(/\s+/).length;
}

export function estimateReadMinutes(words: number): number {
  return Math.max(1, Math.round(words / 220));
}

export function buildArticleMarkdown(article: BlogArticle, pack: ContentClusterPack): string {
  const outlineLines = article.outline
    .map((h) => {
      const indent = h.level === 'H1' ? '' : h.level === 'H2' ? '  ' : '    ';
      return `${indent}- **${h.level}**: ${h.text}${h.notes ? ` — *${h.notes}*` : ''}`;
    })
    .join('\n');

  const faqLines = article.faqs
    .map((f) => `### ${f.question}\n\n${f.answer}`)
    .join('\n\n');

  const linkLines = article.internalLinks
    .map(
      (l) =>
        `- **${l.direction}** · Anchor: \`"${l.anchorText}"\` -> \`${l.targetSlug}\` (${l.placementHint})`
    )
    .join('\n');

  return `# ${article.title}

- **Role:** ${article.role === 'pillar' ? 'Pillar Blog' : 'Supporting Cluster Blog'}
- **URL Slug:** \`${article.slug}\`
- **Meta Title:** ${article.metaTitle}
- **Meta Description:** ${article.metaDescription}
- **Primary Keyword:** ${article.primaryKeyword}
- **Secondary Keywords:** ${article.secondaryKeywords.join(', ')}
- **Local SEO Modifier:** ${article.localModifier}
- **Search Intent:** ${article.searchIntent} (${article.funnelStage})
- **Business:** ${pack.business.businessName} (${pack.business.city})

## Intent Strategy
${article.intentRationale}

## H1–H3 Outline
${outlineLines}

## Full Article Draft

${article.bodyMarkdown}

## Frequently Asked Questions

${faqLines}

## Internal Linking Map
${linkLines}

## Conversion CTA
${article.ctaText}
`;
}

export function buildFullPackMarkdown(pack: ContentClusterPack): string {
  const tableRows = pack.articles
    .map(
      (a) =>
        `| ${a.role === 'pillar' ? 'Pillar' : 'Supporting'} | ${a.title} | \`${a.primaryKeyword}\` | ${a.searchIntent} | ${a.funnelStage} | \`${a.slug}\` |`
    )
    .join('\n');

  const articleSections = pack.articles
    .map((a, idx) => `\n---\n\n<!-- Article ${idx + 1} -->\n\n${buildArticleMarkdown(a, pack)}`)
    .join('\n');

  return `# SEO Content Pack: ${pack.clusterTopic}

**Client / Business:** ${pack.business.businessName} (${pack.business.businessType})
**Location:** ${pack.business.city} — ${pack.business.neighborhoods}
**Website:** ${pack.business.websiteDomain}
**Target Audience:** ${pack.business.targetAudience}
**Primary Goal:** ${pack.business.primaryGoal}

## Cluster Strategy Summary
${pack.strategySummary}

## Local SEO Strategy
${pack.localSeoStrategy}

## Keyword & Search Intent Matrix

| Role | Article Title | Primary Keyword | Search Intent | Funnel | Slug |
| --- | --- | --- | --- | --- | --- |
${tableRows}
${articleSections}
`;
}

export function buildGitHubReadme(pack: ContentClusterPack): string {
  const pillar = pack.articles.find((a) => a.role === 'pillar') || pack.articles[0];
  const supporting = pack.articles.filter((a) => a.id !== pillar?.id);

  return `# ${pack.business.businessName} — SEO Blog & Content Cluster Pack

> A structured, agency-ready AI SEO Content System for **${pack.business.businessType}** in **${pack.business.city}**.

## Business Overview
- **Business:** ${pack.business.businessName}
- **Industry / Niche:** ${pack.business.businessType}
- **Primary Location:** ${pack.business.city} (${pack.business.neighborhoods})
- **Core Services:** ${pack.business.coreServices}
- **Goal:** ${pack.business.primaryGoal}

## Content Cluster Architecture
**Cluster Topic:** ${pack.clusterTopic}

- **Pillar Article:** [${pillar?.title ?? ''}](.${pillar?.slug ?? ''}.md) — \`${pillar?.primaryKeyword ?? ''}\`
${supporting.map((s) => `- **Supporting Article:** [${s.title}](.${s.slug}.md) — \`${s.primaryKeyword}\` (${s.searchIntent})`).join('\n')}

## Repository Structure
\`\`\`text
.
├── README.md                  # Project overview & cluster map
├── prompts.md                 # Reusable 5-stage prompt system (ChatGPT / Claude / Gemini)
├── seo-content-pack.md        # Complete pillar + supporting articles + keyword matrix
└── blog-pack.json             # Structured JSON export for CMS import
\`\`\`

## Local SEO Strategy
${pack.localSeoStrategy}

## How to Reuse This Prompt System for Another Client
1. Open \`prompts.md\`.
2. Replace variables such as \`{{business_name}}\`, \`{{business_type}}\`, \`{{city}}\`, and \`{{core_services}}\`.
3. Run Stages 1 → 5 sequentially in ChatGPT, Claude, or Google Gemini.
4. Review local pricing, neighborhood references, and internal link slugs before publishing.

---
Created with a structured 5-stage SEO prompt workflow (Task 3 · 2026).
`;
}

export function buildPromptsMarkdown(pack: ContentClusterPack): string {
  const pillar = pack.articles.find((a) => a.role === 'pillar');
  const sections = PROMPT_TEMPLATES.map((p) => {
    const hydrated = hydratePrompt(p.template, pack.business, pack.clusterTopic, {
      pillarTitle: pillar?.title,
      pillarSlug: pillar?.slug,
    });
    return `## ${p.stage}: ${p.title}

**Purpose:** ${p.purpose}
**Best for:** ${p.bestFor}

### Reusable Template
\`\`\`text
${p.template}
\`\`\`

### Hydrated Example (${pack.business.businessName})
\`\`\`text
${hydrated}
\`\`\`
`;
  }).join('\n---\n\n');

  return `# Reusable AI SEO Prompt System (${pack.business.businessName})

Replace bracketed variables to deploy this workflow for any local service, clinic, agency, coaching institute, or SaaS business.

---

${sections}`;
}

export function buildLinkedInPost(pack: ContentClusterPack): string {
  const pillar = pack.articles.find((a) => a.role === 'pillar');
  const supporting = pack.articles.filter((a) => a.role === 'supporting');
  const totalWords = pack.articles.reduce((sum, a) => sum + countWords(a.bodyMarkdown), 0);

  return `Most business websites do not lose search traffic because their service is weak.
They lose it because they publish random blog posts with zero keyword intent or internal linking strategy.

For Task 3, I designed a reusable AI SEO Blog & Content Cluster System applied to a real-world business niche:

Business: ${pack.business.businessName} (${pack.business.businessType} in ${pack.business.city})
Cluster Topic: ${pack.clusterTopic}

What went into the complete SEO Content Pack:
1. One authoritative Pillar Guide: "${pillar?.title ?? ''}"
2. ${supporting.length} intent-mapped Supporting Blogs covering pricing, safety/FAQs, checklists, and service comparisons
3. Bidirectional internal linking so every spoke feeds topical authority back to the main pillar
4. Local SEO adaptation across ${pack.business.neighborhoods || pack.business.city}
5. ~${totalWords.toLocaleString()} words of structured, human-readable drafts + a 5-stage reusable prompt library

The key takeaway:
AI becomes truly valuable in SEO when you engineer a repeatable agency workflow—not when you ask it to "write a blog post."

If you are building content systems for local businesses or agencies, happy to share the prompt structure!

#SEO #ContentMarketing #PromptEngineering #LocalSEO #DigitalMarketing #FutureInterns`;
}

export function downloadTextFile(filename: string, content: string, mimeType = 'text/markdown;charset=utf-8'): void {
  const blob = new Blob([content], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = filename;
  document.body.appendChild(anchor);
  anchor.click();
  document.body.removeChild(anchor);
  URL.revokeObjectURL(url);
}
