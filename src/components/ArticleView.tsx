import { useState } from 'react';
import {
  ArrowRight,
  Check,
  Copy,
  Download,
  Globe,
  Loader2,
  RefreshCw,
} from 'lucide-react';
import type { BlogArticle, ContentClusterPack } from '../types/seo';
import { buildArticleMarkdown, countWords, downloadTextFile, estimateReadMinutes } from '../utils/exportPack';
import EditorialImage from './EditorialImage';
import MarkdownRenderer from './MarkdownRenderer';

interface ArticleViewProps {
  pack: ContentClusterPack;
  article: BlogArticle;
  onSelectArticleBySlug: (slug: string) => void;
  onUpdateArticle: (updated: BlogArticle) => void;
}

type ArticleTab = 'article' | 'outline' | 'seo';

export default function ArticleView({
  pack,
  article,
  onSelectArticleBySlug,
  onUpdateArticle,
}: ArticleViewProps) {
  const [activeTab, setActiveTab] = useState<ArticleTab>('article');
  const [copied, setCopied] = useState(false);
  const [isExpanding, setIsExpanding] = useState(false);
  const [expandError, setExpandError] = useState<string | null>(null);

  const [showLocalAdapt, setShowLocalAdapt] = useState(false);
  const [targetCity, setTargetCity] = useState('');
  const [targetAreas, setTargetAreas] = useState('');
  const [isAdapting, setIsAdapting] = useState(false);
  const [adaptError, setAdaptError] = useState<string | null>(null);

  const words = countWords(article.bodyMarkdown);
  const readMins = estimateReadMinutes(words);

  const handleCopyMarkdown = async () => {
    await navigator.clipboard.writeText(buildArticleMarkdown(article, pack));
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  };

  const handleDownloadArticle = () => {
    const cleanFile = article.slug.replace(/^\/blog\//, '').replace(/[^a-z0-9-]/gi, '') || 'article';
    downloadTextFile(`${cleanFile}.md`, buildArticleMarkdown(article, pack));
  };

  const handleExpandArticle = async () => {
    setIsExpanding(true);
    setExpandError(null);
    try {
      const response = await fetch('/api/seo/generate-article', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          business: pack.business,
          article,
          siblingArticles: pack.articles.map((a) => ({
            title: a.title,
            slug: a.slug,
            role: a.role,
          })),
        }),
      });
      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.error || 'Could not expand article.');
      }
      onUpdateArticle({
        ...article,
        metaTitle: data.metaTitle || article.metaTitle,
        metaDescription: data.metaDescription || article.metaDescription,
        bodyMarkdown: data.bodyMarkdown || article.bodyMarkdown,
        faqs: Array.isArray(data.faqs) && data.faqs.length > 0 ? data.faqs : article.faqs,
        ctaText: data.ctaText || article.ctaText,
      });
      setActiveTab('article');
    } catch (err) {
      setExpandError(err instanceof Error ? err.message : 'Failed to expand article.');
    } finally {
      setIsExpanding(false);
    }
  };

  const handleAdaptLocal = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!targetCity.trim()) return;
    setIsAdapting(true);
    setAdaptError(null);
    try {
      const response = await fetch('/api/seo/adapt-local', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          business: pack.business,
          article,
          targetCity: targetCity.trim(),
          targetNeighborhoods: targetAreas.trim(),
        }),
      });
      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.error || 'Could not adapt article for the new city.');
      }
      onUpdateArticle({
        ...article,
        title: data.title || article.title,
        slug: data.slug || article.slug,
        metaTitle: data.metaTitle || article.metaTitle,
        metaDescription: data.metaDescription || article.metaDescription,
        primaryKeyword: data.primaryKeyword || article.primaryKeyword,
        localModifier: data.localModifier || targetCity.trim(),
        bodyMarkdown: data.bodyMarkdown || article.bodyMarkdown,
        faqs: Array.isArray(data.faqs) && data.faqs.length > 0 ? data.faqs : article.faqs,
        ctaText: data.ctaText || article.ctaText,
      });
      setShowLocalAdapt(false);
      setTargetCity('');
      setTargetAreas('');
      setActiveTab('article');
    } catch (err) {
      setAdaptError(err instanceof Error ? err.message : 'Local SEO adaptation failed.');
    } finally {
      setIsAdapting(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Clean Editorial Article Header */}
      <div className="border-b border-[#E4E7EC] pb-6">
        <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-[12.5px] text-[#667085] mb-3 tabular-nums">
          <span className="font-medium text-[#1D4ED8]">
            {article.role === 'pillar' ? 'Pillar Blog' : 'Supporting Blog'}
          </span>
          <span aria-hidden="true">·</span>
          <span>{article.categoryLabel}</span>
          <span aria-hidden="true">·</span>
          <span>{article.searchIntent}</span>
          <span aria-hidden="true">·</span>
          <span>{article.funnelStage}</span>
          <span aria-hidden="true">·</span>
          <span>{words.toLocaleString()} words</span>
          <span aria-hidden="true">·</span>
          <span>{readMins} min read</span>
        </div>

        <h1 className="font-display text-[28px] sm:text-[34px] font-semibold tracking-tight text-[#111827] leading-[1.16] text-balance max-w-4xl">
          {article.title}
        </h1>

        <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1 text-[13px] text-[#475467]">
          <span>
            Target keyword:{' '}
            <span className="font-mono text-[#111827] font-medium">{article.primaryKeyword}</span>
          </span>
          <span aria-hidden="true" className="text-[#D0D5DD]">|</span>
          <span>Location: {article.localModifier}</span>
        </div>

        {/* Action & Sub-view Toolbar */}
        <div className="mt-5 flex flex-wrap items-center justify-between gap-4 no-print">
          <div className="flex items-center gap-1 p-1 bg-[#F2F4F7] rounded-lg">
            {(
              [
                { id: 'article', label: 'Article Draft' },
                { id: 'outline', label: 'Outline (H1–H3)' },
                { id: 'seo', label: 'SEO & Links' },
              ] as const
            ).map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`px-3.5 py-1.5 text-[12.5px] font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  activeTab === tab.id
                    ? 'bg-white text-[#111827] shadow-xs'
                    : 'text-[#475467] hover:text-[#111827]'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={handleExpandArticle}
              disabled={isExpanding}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-[12.5px] font-medium text-[#111827] bg-white border border-[#D0D5DD] rounded-lg hover:bg-[#F9FAFB] disabled:opacity-60 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              {isExpanding ? (
                <Loader2 className="w-3.5 h-3.5 animate-spin" />
              ) : (
                <RefreshCw className="w-3.5 h-3.5" />
              )}
              {isExpanding ? 'Writing Full Draft…' : 'Expand with AI'}
            </button>

            <button
              type="button"
              onClick={() => setShowLocalAdapt((v) => !v)}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-[12.5px] font-medium text-[#111827] bg-white border border-[#D0D5DD] rounded-lg hover:bg-[#F9FAFB] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Globe className="w-3.5 h-3.5" />
              Adapt City
            </button>

            <button
              type="button"
              onClick={handleCopyMarkdown}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-[12.5px] font-medium text-[#111827] bg-white border border-[#D0D5DD] rounded-lg hover:bg-[#F9FAFB] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              {copied ? <Check className="w-3.5 h-3.5 text-[#15803D]" /> : <Copy className="w-3.5 h-3.5" />}
              {copied ? 'Copied' : 'Copy'}
            </button>

            <button
              type="button"
              onClick={handleDownloadArticle}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-[12.5px] font-medium text-[#111827] bg-white border border-[#D0D5DD] rounded-lg hover:bg-[#F9FAFB] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Download className="w-3.5 h-3.5" />
              .md
            </button>
          </div>
        </div>

        {/* Inline Error Banner */}
        {expandError && (
          <div className="mt-4 px-4 py-3 border border-[#FECACA] bg-[#FEF2F2] text-[#991B1B] text-[13px] rounded-lg">
            {expandError}
          </div>
        )}

        {/* Inline Local SEO City Adaptation Panel */}
        {showLocalAdapt && (
          <form
            onSubmit={handleAdaptLocal}
            className="mt-4 p-4 border border-[#E4E7EC] bg-[#F7F8FA] rounded-xl space-y-3 no-print"
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="text-[13.5px] font-semibold text-[#111827]">
                Local SEO Adaptation — Rewrite this article for a new city
              </div>
              <button
                type="button"
                onClick={() => setShowLocalAdapt(false)}
                className="text-[12px] text-[#667085] hover:text-[#111827] cursor-pointer"
              >
                Cancel
              </button>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <input
                type="text"
                required
                value={targetCity}
                onChange={(e) => setTargetCity(e.target.value)}
                placeholder="New city (e.g., Hyderabad, Austin)"
                className="px-3 py-2 text-[13.5px] bg-white border border-[#D0D5DD] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#1D4ED8]/20 focus:border-[#1D4ED8]"
              />
              <input
                type="text"
                value={targetAreas}
                onChange={(e) => setTargetAreas(e.target.value)}
                placeholder="Neighborhoods (e.g., Banjara Hills, Gachibowli)"
                className="px-3 py-2 text-[13.5px] bg-white border border-[#D0D5DD] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#1D4ED8]/20 focus:border-[#1D4ED8]"
              />
              <button
                type="submit"
                disabled={isAdapting || !targetCity.trim()}
                className="inline-flex items-center justify-center gap-1.5 px-4 py-2 text-[13px] font-medium text-white bg-[#1D4ED8] rounded-lg hover:bg-[#1E40AF] disabled:opacity-60 transition-colors whitespace-nowrap cursor-pointer"
              >
                {isAdapting ? (
                  <>
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    Adapting…
                  </>
                ) : (
                  'Adapt Article'
                )}
              </button>
            </div>
            {adaptError && (
              <p className="text-[12.5px] text-[#991B1B]">{adaptError}</p>
            )}
          </form>
        )}
      </div>

      {/* Tab Content */}
      {activeTab === 'article' && (
        <div className="grid grid-cols-1 xl:grid-cols-[minmax(0,1fr)_280px] gap-10 items-start">
          {/* Main Readable Manuscript */}
          <article className="min-w-0">
            {article.coverImage && (
              <figure className="mb-8 max-w-[74ch]">
                <div className="border border-[#E4E7EC] rounded-xl overflow-hidden">
                  <EditorialImage
                    src={article.coverImage}
                    alt={article.coverAlt || article.title}
                    aspectClass={article.role === 'pillar' ? 'aspect-[16/9]' : 'aspect-[4/3] sm:aspect-[16/10]'}
                    fallbackTitle={article.title}
                  />
                </div>
                {article.coverAlt && (
                  <figcaption className="mt-2 text-[12px] text-[#667085]">
                    {article.coverAlt}
                  </figcaption>
                )}
              </figure>
            )}

            <MarkdownRenderer
              markdown={article.bodyMarkdown}
              onInternalLinkClick={onSelectArticleBySlug}
            />

            {/* FAQ Section */}
            {article.faqs.length > 0 && (
              <section className="mt-10 pt-8 border-t border-[#E4E7EC] max-w-[74ch]">
                <h2 className="font-display text-[22px] font-semibold text-[#111827] mb-4">
                  Frequently Asked Questions
                </h2>
                <div className="divide-y divide-[#E4E7EC] border border-[#E4E7EC] rounded-xl bg-white">
                  {article.faqs.map((faq, idx) => (
                    <div key={`faq-${idx}`} className="p-5">
                      <h3 className="font-display text-[16px] font-semibold text-[#111827] mb-1.5">
                        {faq.question}
                      </h3>
                      <p className="text-[14.5px] leading-[1.68] text-[#475467]">
                        {faq.answer}
                      </p>
                    </div>
                  ))}
                </div>
              </section>
            )}

            {/* Business Conversion CTA */}
            <section className="mt-8 p-6 border border-[#E4E7EC] bg-[#F7F8FA] rounded-xl max-w-[74ch]">
              <div className="text-[12px] font-medium text-[#1D4ED8] mb-1.5">
                Business-Focused Conclusion & CTA
              </div>
              <p className="text-[15px] leading-[1.6] text-[#111827] font-medium">
                {article.ctaText}
              </p>
              <div className="mt-3 text-[13px] text-[#667085]">
                Goal: {pack.business.primaryGoal}
              </div>
            </section>
          </article>

          {/* Right Quiet Editorial Rail (Desktop) */}
          <aside className="space-y-6 xl:sticky xl:top-20 no-print">
            {/* Search Snippet Preview */}
            <div className="border border-[#E4E7EC] rounded-xl p-4 bg-white">
              <div className="text-[11.5px] font-medium text-[#667085] mb-2">
                Google SERP Preview
              </div>
              <div className="text-[11.5px] text-[#475467] font-mono truncate">
                {pack.business.websiteDomain}{article.slug}
              </div>
              <div className="text-[15px] text-[#1A0DAB] font-medium leading-snug mt-1">
                {article.metaTitle}
              </div>
              <p className="text-[12.5px] text-[#4D5156] leading-relaxed mt-1">
                {article.metaDescription}
              </p>
            </div>

            {/* Quick H2 TOC */}
            <div className="border border-[#E4E7EC] rounded-xl p-4 bg-white">
              <div className="text-[11.5px] font-medium text-[#667085] mb-2.5">
                Heading Structure
              </div>
              <ul className="space-y-1.5 text-[12.5px]">
                {article.outline
                  .filter((h) => h.level === 'H2')
                  .map((h, idx) => (
                    <li key={`toc-${idx}`} className="text-[#344054] leading-snug">
                      {h.text}
                    </li>
                  ))}
              </ul>
            </div>

            {/* Internal Links in this Article */}
            <div className="border border-[#E4E7EC] rounded-xl p-4 bg-white">
              <div className="text-[11.5px] font-medium text-[#667085] mb-2.5">
                Cluster Internal Links ({article.internalLinks.length})
              </div>
              <ul className="space-y-3">
                {article.internalLinks.map((lnk, idx) => (
                  <li key={`rail-link-${idx}`} className="text-[12.5px]">
                    <button
                      type="button"
                      onClick={() => onSelectArticleBySlug(lnk.targetSlug)}
                      className="text-left text-[#1D4ED8] hover:text-[#1E40AF] font-medium leading-snug flex items-start gap-1.5 cursor-pointer"
                    >
                      <ArrowRight className="w-3.5 h-3.5 mt-0.5 shrink-0" />
                      <span>“{lnk.anchorText}”</span>
                    </button>
                    <div className="text-[11.5px] text-[#667085] mt-0.5 pl-5 font-mono truncate">
                      {lnk.targetSlug}
                    </div>
                  </li>
                ))}
              </ul>
            </div>
          </aside>
        </div>
      )}

      {activeTab === 'outline' && (
        <div className="max-w-3xl space-y-6">
          <div className="border border-[#E4E7EC] rounded-xl bg-white overflow-hidden">
            <div className="px-5 py-4 border-b border-[#E4E7EC] flex items-center justify-between">
              <h2 className="font-display text-[18px] font-semibold text-[#111827]">
                SEO Outline Hierarchy (H1–H3)
              </h2>
              <span className="text-[12px] text-[#667085] tabular-nums">
                {article.outline.length} headings
              </span>
            </div>
            <div className="divide-y divide-[#E4E7EC]">
              {article.outline.map((node, idx) => (
                <div
                  key={`out-${idx}`}
                  className={`py-3.5 pr-5 flex items-start gap-4 ${
                    node.level === 'H1'
                      ? 'pl-5 bg-[#F7F8FA]'
                      : node.level === 'H2'
                      ? 'pl-5'
                      : 'pl-12 bg-white'
                  }`}
                >
                  <span
                    className={`font-mono text-[11.5px] font-medium shrink-0 mt-0.5 w-7 ${
                      node.level === 'H1'
                        ? 'text-[#1D4ED8]'
                        : node.level === 'H2'
                        ? 'text-[#111827]'
                        : 'text-[#667085]'
                    }`}
                  >
                    {node.level}
                  </span>
                  <div className="min-w-0">
                    <div
                      className={`${
                        node.level === 'H1'
                          ? 'font-display text-[16.5px] font-semibold text-[#111827]'
                          : node.level === 'H2'
                          ? 'font-medium text-[14.5px] text-[#111827]'
                          : 'text-[14px] text-[#344054]'
                      }`}
                    >
                      {node.text}
                    </div>
                    {node.notes && (
                      <div className="text-[12.5px] text-[#667085] mt-0.5 leading-relaxed">
                        {node.notes}
                      </div>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {activeTab === 'seo' && (
        <div className="max-w-4xl space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="border border-[#E4E7EC] rounded-xl p-5 bg-white space-y-3">
              <h2 className="font-display text-[17px] font-semibold text-[#111827]">
                Metadata & Target Keywords
              </h2>
              <div className="space-y-2.5 text-[13.5px]">
                <div>
                  <div className="text-[11.5px] text-[#667085]">Meta Title</div>
                  <div className="text-[#111827] font-medium mt-0.5">{article.metaTitle}</div>
                  <div className="text-[11.5px] text-[#667085] tabular-nums">
                    {article.metaTitle.length} characters
                  </div>
                </div>
                <div>
                  <div className="text-[11.5px] text-[#667085]">Meta Description</div>
                  <div className="text-[#344054] mt-0.5 leading-relaxed">{article.metaDescription}</div>
                  <div className="text-[11.5px] text-[#667085] tabular-nums">
                    {article.metaDescription.length} characters
                  </div>
                </div>
                <div>
                  <div className="text-[11.5px] text-[#667085]">URL Slug</div>
                  <div className="font-mono text-[12.5px] text-[#1D4ED8] mt-0.5">{article.slug}</div>
                </div>
                <div>
                  <div className="text-[11.5px] text-[#667085]">Secondary Keywords</div>
                  <div className="text-[#344054] mt-0.5 leading-relaxed">
                    {article.secondaryKeywords.join(' · ')}
                  </div>
                </div>
              </div>
            </div>

            <div className="border border-[#E4E7EC] rounded-xl p-5 bg-white space-y-3">
              <h2 className="font-display text-[17px] font-semibold text-[#111827]">
                Search Intent Explanation
              </h2>
              <div className="text-[13px] text-[#667085]">
                {article.searchIntent} · Funnel Stage: {article.funnelStage}
              </div>
              <p className="text-[14px] leading-[1.65] text-[#344054]">
                {article.intentRationale}
              </p>
              <div className="pt-2 border-t border-[#E4E7EC]">
                <div className="text-[11.5px] text-[#667085]">Local SEO Modifier</div>
                <div className="text-[13.5px] text-[#111827] font-medium mt-0.5">
                  {article.localModifier}
                </div>
              </div>
            </div>
          </div>

          <div className="border border-[#E4E7EC] rounded-xl bg-white overflow-hidden">
            <div className="px-5 py-4 border-b border-[#E4E7EC]">
              <h2 className="font-display text-[17px] font-semibold text-[#111827]">
                Internal Linking Recommendations
              </h2>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-[13.5px]">
                <thead>
                  <tr className="bg-[#F7F8FA] border-b border-[#E4E7EC] text-[#475467]">
                    <th className="px-5 py-2.5 font-medium whitespace-nowrap">Direction</th>
                    <th className="px-5 py-2.5 font-medium whitespace-nowrap">Anchor Text</th>
                    <th className="px-5 py-2.5 font-medium whitespace-nowrap">Target Page</th>
                    <th className="px-5 py-2.5 font-medium whitespace-nowrap">Where to Place</th>
                  </tr>
                </thead>
                <tbody>
                  {article.internalLinks.map((lnk, idx) => (
                    <tr
                      key={`lnk-tbl-${idx}`}
                      className="border-b border-[#E4E7EC] last:border-b-0"
                    >
                      <td className="px-5 py-3 text-[#475467] whitespace-nowrap font-mono text-[12px]">
                        {lnk.direction}
                      </td>
                      <td className="px-5 py-3 font-medium text-[#1D4ED8]">
                        “{lnk.anchorText}”
                      </td>
                      <td className="px-5 py-3">
                        <button
                          type="button"
                          onClick={() => onSelectArticleBySlug(lnk.targetSlug)}
                          className="text-[#111827] hover:text-[#1D4ED8] font-medium text-left transition-colors cursor-pointer"
                        >
                          {lnk.targetTitle}
                        </button>
                        <div className="font-mono text-[11.5px] text-[#667085] mt-0.5">
                          {lnk.targetSlug}
                        </div>
                      </td>
                      <td className="px-5 py-3 text-[#475467]">
                        {lnk.placementHint}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
