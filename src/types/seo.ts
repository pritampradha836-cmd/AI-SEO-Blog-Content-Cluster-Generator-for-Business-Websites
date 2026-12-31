export type SearchIntent =
  | 'Commercial Investigation'
  | 'Informational'
  | 'Transactional'
  | 'Local Navigation';

export type FunnelStage = 'TOFU' | 'MOFU' | 'BOFU';

export interface HeadingNode {
  level: 'H1' | 'H2' | 'H3';
  text: string;
  notes?: string;
}

export interface InternalLinkSuggestion {
  anchorText: string;
  targetSlug: string;
  targetTitle: string;
  direction: 'pillar-to-support' | 'support-to-pillar' | 'support-to-support';
  placementHint: string;
}

export interface FaqItem {
  question: string;
  answer: string;
}

export interface BlogArticle {
  id: string;
  role: 'pillar' | 'supporting';
  title: string;
  slug: string;
  metaTitle: string;
  metaDescription: string;
  primaryKeyword: string;
  secondaryKeywords: string[];
  localModifier: string;
  searchIntent: SearchIntent;
  intentRationale: string;
  funnelStage: FunnelStage;
  targetWordCount: number;
  categoryLabel: string;
  outline: HeadingNode[];
  bodyMarkdown: string;
  faqs: FaqItem[];
  internalLinks: InternalLinkSuggestion[];
  ctaText: string;
  coverImage?: string;
  coverAlt?: string;
}

export interface BusinessProfile {
  businessName: string;
  businessType: string;
  city: string;
  neighborhoods: string;
  coreServices: string;
  targetAudience: string;
  brandTone: string;
  primaryGoal: string;
  websiteDomain: string;
}

export interface ContentClusterPack {
  id: string;
  createdAt: string;
  updatedAt: string;
  clusterTopic: string;
  strategySummary: string;
  localSeoStrategy: string;
  bannerImage?: string;
  business: BusinessProfile;
  articles: BlogArticle[];
}

export interface GenerateClusterInput {
  business: BusinessProfile;
  clusterTopic: string;
  supportingCount: number;
}

export interface PromptTemplate {
  id: string;
  stage: string;
  title: string;
  purpose: string;
  bestFor: string;
  template: string;
}
