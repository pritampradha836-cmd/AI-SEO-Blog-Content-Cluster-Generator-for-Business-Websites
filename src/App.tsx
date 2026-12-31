import { useEffect, useState } from 'react';
import {
  BookOpen,
  Download,
  FileText,
  Menu,
  Network,
  Plus,
  Table2,
  TerminalSquare,
  Trash2,
  X,
} from 'lucide-react';
import ArticleView from './components/ArticleView';
import ClusterMapSvg from './components/ClusterMapSvg';
import EditorialImage from './components/EditorialImage';
import ExportDrawer from './components/ExportDrawer';
import MarkdownRenderer from './components/MarkdownRenderer';
import NewClusterModal from './components/NewClusterModal';
import PromptLibraryView from './components/PromptLibraryView';
import KeywordMatrixView from './components/KeywordMatrixView';
import { SAMPLE_CLUSTER_PACK } from './data/samplePacks';
import type { BlogArticle, ContentClusterPack } from './types/seo';
import { countWords } from './utils/exportPack';

const STORAGE_KEY = 'clusterpress_packs_v1';

type ActiveSection =
  | { view: 'map' }
  | { view: 'keywords' }
  | { view: 'prompts' }
  | { view: 'article'; articleId: string };

function hydrateSampleImages(pack: ContentClusterPack): ContentClusterPack {
  if (pack.id !== SAMPLE_CLUSTER_PACK.id) return pack;
  const sampleById = new Map(SAMPLE_CLUSTER_PACK.articles.map((a) => [a.id, a]));
  return {
    ...pack,
    bannerImage: pack.bannerImage || SAMPLE_CLUSTER_PACK.bannerImage,
    articles: pack.articles.map((art) => {
      const sample = sampleById.get(art.id);
      if (!sample) return art;
      return {
        ...art,
        coverImage: art.coverImage || sample.coverImage,
        coverAlt: art.coverAlt || sample.coverAlt,
      };
    }),
  };
}

function loadInitialPacks(): ContentClusterPack[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed) && parsed.length > 0) {
        return parsed.map((p: ContentClusterPack) => hydrateSampleImages(p));
      }
    }
  } catch {
    // Ignore storage parse issues and fall back to default sample pack
  }
  return [SAMPLE_CLUSTER_PACK];
}

export default function App() {
  const [packs, setPacks] = useState<ContentClusterPack[]>(loadInitialPacks);
  const [activePackId, setActivePackId] = useState<string>(() => {
    const initial = loadInitialPacks();
    return initial[0]?.id ?? SAMPLE_CLUSTER_PACK.id;
  });
  const [section, setSection] = useState<ActiveSection>({ view: 'map' });
  const [showNewModal, setShowNewModal] = useState(false);
  const [showExportDrawer, setShowExportDrawer] = useState(false);
  const [mobileNavOpen, setMobileNavOpen] = useState(false);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(packs));
    } catch {
      // Ignore quota errors gracefully
    }
  }, [packs]);

  const activePack = packs.find((p) => p.id === activePackId) || packs[0] || SAMPLE_CLUSTER_PACK;
  const pillarArticle = activePack.articles.find((a) => a.role === 'pillar') || activePack.articles[0];
  const supportingArticles = activePack.articles.filter((a) => a.id !== pillarArticle?.id);
  const activeArticle =
    section.view === 'article'
      ? activePack.articles.find((a) => a.id === section.articleId) || pillarArticle
      : null;

  const totalWords = activePack.articles.reduce((sum, a) => sum + countWords(a.bodyMarkdown), 0);
  const totalLinks = activePack.articles.reduce((sum, a) => sum + a.internalLinks.length, 0);

  const handlePackCreated = (newPack: ContentClusterPack) => {
    setPacks((prev) => [newPack, ...prev]);
    setActivePackId(newPack.id);
    setSection({ view: 'map' });
    setMobileNavOpen(false);
  };

  const handleDeletePack = (packId: string) => {
    if (packs.length <= 1) return;
    const remaining = packs.filter((p) => p.id !== packId);
    setPacks(remaining);
    if (activePackId === packId && remaining[0]) {
      setActivePackId(remaining[0].id);
      setSection({ view: 'map' });
    }
  };

  const handleSelectPack = (packId: string) => {
    setActivePackId(packId);
    setSection({ view: 'map' });
    setMobileNavOpen(false);
  };

  const handleSelectArticle = (articleId: string) => {
    setSection({ view: 'article', articleId });
    setMobileNavOpen(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSelectArticleBySlug = (slug: string) => {
    const match = activePack.articles.find((a) => a.slug === slug);
    if (match) {
      handleSelectArticle(match.id);
    }
  };

  const handleUpdateArticle = (updatedArticle: BlogArticle) => {
    setPacks((prev) =>
      prev.map((pack) => {
        if (pack.id !== activePack.id) return pack;
        return {
          ...pack,
          updatedAt: new Date().toISOString(),
          articles: pack.articles.map((art) =>
            art.id === updatedArticle.id ? updatedArticle : art
          ),
        };
      })
    );
  };

  const breadcrumbLabel =
    section.view === 'map'
      ? 'Cluster Map'
      : section.view === 'keywords'
      ? 'Keyword Matrix'
      : section.view === 'prompts'
      ? 'Prompt System'
      : activeArticle?.role === 'pillar'
      ? 'Pillar Blog'
      : activeArticle?.categoryLabel || 'Article';

  const sidebarContent = (
    <div className="flex flex-col h-full">
      {/* Brand Wordmark (single clean element) */}
      <div className="h-14 px-5 border-b border-[#E4E7EC] flex items-center justify-between shrink-0">
        <button
          type="button"
          onClick={() => {
            setSection({ view: 'map' });
            setMobileNavOpen(false);
          }}
          className="font-display text-[18px] font-bold tracking-tight text-[#111827] whitespace-nowrap shrink-0 cursor-pointer"
        >
          ClusterPress
        </button>
        <button
          type="button"
          onClick={() => setMobileNavOpen(false)}
          className="lg:hidden p-1.5 text-[#667085] hover:text-[#111827] cursor-pointer"
          aria-label="Close navigation"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      {/* Scrollable Navigation Body */}
      <div className="flex-1 overflow-y-auto px-3 py-4 space-y-6">
        {/* Saved Client Packs */}
        <div className="space-y-1.5">
          <div className="px-2.5 text-[11.5px] font-medium text-[#667085]">
            Client Content Packs
          </div>
          <div className="space-y-0.5">
            {packs.map((pack) => {
              const isSelected = pack.id === activePack.id;
              return (
                <div
                  key={pack.id}
                  className={`group flex items-center justify-between rounded-lg transition-colors ${
                    isSelected ? 'bg-[#EAECEF] text-[#111827]' : 'text-[#475467] hover:bg-[#F0F1F4]'
                  }`}
                >
                  <button
                    type="button"
                    onClick={() => handleSelectPack(pack.id)}
                    className="flex-1 min-w-0 text-left px-2.5 py-2 cursor-pointer"
                  >
                    <div className="text-[13px] font-medium truncate">
                      {pack.business.businessName}
                    </div>
                    <div className="text-[11.5px] text-[#667085] truncate">
                      {pack.business.businessType} · {pack.business.city}
                    </div>
                  </button>
                  {packs.length > 1 && (
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        handleDeletePack(pack.id);
                      }}
                      className="p-1.5 mr-1 text-[#98A2B3] hover:text-[#DC2626] opacity-0 group-hover:opacity-100 transition-opacity cursor-pointer"
                      aria-label={`Delete ${pack.business.businessName}`}
                      title="Delete pack"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>
              );
            })}
          </div>
        </div>

        {/* Strategy & System Navigation */}
        <div className="space-y-1">
          <div className="px-2.5 text-[11.5px] font-medium text-[#667085] mb-1.5">
            Strategy & Workflow
          </div>
          {(
            [
              { id: 'map', label: 'Cluster Map', icon: Network },
              { id: 'keywords', label: 'Keyword Matrix', icon: Table2 },
              { id: 'prompts', label: 'Prompt System', icon: TerminalSquare },
            ] as const
          ).map((item) => {
            const Icon = item.icon;
            const active = section.view === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  setSection({ view: item.id });
                  setMobileNavOpen(false);
                }}
                className={`w-full flex items-center gap-2.5 px-2.5 py-2 text-[13.5px] rounded-lg transition-colors whitespace-nowrap cursor-pointer ${
                  active
                    ? 'bg-white text-[#1D4ED8] font-medium border border-[#E4E7EC]'
                    : 'text-[#344054] hover:bg-[#EFEFF2] border border-transparent'
                }`}
              >
                <Icon className="w-4 h-4 shrink-0" />
                <span>{item.label}</span>
              </button>
            );
          })}
        </div>

        {/* Content Cluster Articles */}
        <div className="space-y-1">
          <div className="px-2.5 text-[11.5px] font-medium text-[#667085] mb-1.5">
            Cluster Articles ({activePack.articles.length})
          </div>

          {pillarArticle && (
            <button
              type="button"
              onClick={() => handleSelectArticle(pillarArticle.id)}
              className={`w-full text-left flex items-start gap-2.5 px-2.5 py-2 rounded-lg transition-colors cursor-pointer ${
                section.view === 'article' && section.articleId === pillarArticle.id
                  ? 'bg-white text-[#1D4ED8] border border-[#E4E7EC]'
                  : 'text-[#111827] hover:bg-[#EFEFF2] border border-transparent'
              }`}
            >
              <BookOpen className="w-4 h-4 shrink-0 mt-0.5 text-[#1D4ED8]" />
              <div className="min-w-0">
                <div className="text-[11px] font-medium text-[#1D4ED8]">Pillar Blog</div>
                <div className="text-[13px] font-medium leading-snug line-clamp-2">
                  {pillarArticle.title}
                </div>
              </div>
            </button>
          )}

          <div className="pt-1 space-y-0.5">
            {supportingArticles.map((art) => {
              const active = section.view === 'article' && section.articleId === art.id;
              return (
                <button
                  key={art.id}
                  type="button"
                  onClick={() => handleSelectArticle(art.id)}
                  className={`w-full text-left flex items-start gap-2.5 px-2.5 py-2 rounded-lg transition-colors cursor-pointer ${
                    active
                      ? 'bg-white text-[#1D4ED8] border border-[#E4E7EC]'
                      : 'text-[#344054] hover:bg-[#EFEFF2] border border-transparent'
                  }`}
                >
                  <FileText className="w-3.5 h-3.5 shrink-0 mt-0.5 text-[#667085]" />
                  <div className="min-w-0">
                    <div className="text-[11px] text-[#667085]">{art.categoryLabel}</div>
                    <div className="text-[12.5px] font-medium leading-snug line-clamp-2">
                      {art.title}
                    </div>
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Quiet Footer */}
      <div className="px-4 py-3 border-t border-[#E4E7EC] text-[12px] text-[#667085]">
        Local saves persist in browser
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-white text-[#111827] flex">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:block w-[268px] shrink-0 bg-[#F7F8FA] border-r border-[#E4E7EC] sticky top-0 h-screen no-print">
        {sidebarContent}
      </aside>

      {/* Mobile Sidebar Overlay */}
      {mobileNavOpen && (
        <div className="fixed inset-0 z-40 lg:hidden flex no-print">
          <div
            className="fixed inset-0 bg-[#111827]/40"
            onClick={() => setMobileNavOpen(false)}
          />
          <aside className="relative z-10 w-[280px] max-w-[85vw] h-full bg-[#F7F8FA] border-r border-[#E4E7EC] shadow-xl">
            {sidebarContent}
          </aside>
        </div>
      )}

      {/* Main Content Area */}
      <div className="flex-1 min-w-0 flex flex-col">
        {/* Top Bar Contract (single row, breadcrumbs on left, concise actions on right) */}
        <header className="h-14 px-4 sm:px-8 border-b border-[#E4E7EC] bg-white sticky top-0 z-20 flex items-center justify-between gap-4 no-print">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setMobileNavOpen(true)}
              className="lg:hidden p-1.5 -ml-1.5 text-[#475467] hover:text-[#111827] rounded-lg cursor-pointer"
              aria-label="Open menu"
            >
              <Menu className="w-5 h-5" />
            </button>
            <div className="flex items-center gap-2 text-[13.5px] min-w-0">
              <span className="font-medium text-[#475467] truncate max-w-[180px] sm:max-w-[260px]">
                {activePack.business.businessName}
              </span>
              <span className="text-[#98A2B3]" aria-hidden="true">/</span>
              <span className="font-medium text-[#111827] whitespace-nowrap truncate">
                {breadcrumbLabel}
              </span>
            </div>
          </div>

          <div className="flex items-center gap-2.5 shrink-0">
            <button
              type="button"
              onClick={() => setShowExportDrawer(true)}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-[12.5px] font-medium text-[#111827] bg-white border border-[#D0D5DD] rounded-lg hover:bg-[#F9FAFB] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Download className="w-3.5 h-3.5" />
              Export Pack
            </button>
            <button
              type="button"
              onClick={() => setShowNewModal(true)}
              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 text-[12.5px] font-medium text-white bg-[#1D4ED8] rounded-lg hover:bg-[#1E40AF] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" />
              New Cluster
            </button>
          </div>
        </header>

        {/* Main Scrollable Viewport */}
        <main className="flex-1 w-full max-w-[1160px] mx-auto px-4 sm:px-8 py-8 no-print">
          {section.view === 'map' && (
            <div className="space-y-8">
              {/* Calm Editorial Split Hero with Studio Banner */}
              <div className={activePack.bannerImage ? 'grid grid-cols-1 lg:grid-cols-2 gap-6 lg:gap-8 items-stretch' : 'space-y-2'}>
                <div className="flex flex-col justify-center space-y-3">
                  <div className="text-[12.5px] text-[#667085]">
                    {activePack.business.businessType} · {activePack.business.city} · {activePack.business.websiteDomain}
                  </div>
                  <h1 className="font-display text-[28px] sm:text-[34px] font-semibold tracking-tight text-[#111827] leading-[1.16] text-balance">
                    {activePack.clusterTopic}
                  </h1>
                  <p className="text-[14.5px] leading-[1.65] text-[#475467] max-w-xl">
                    {activePack.strategySummary}
                  </p>
                  {pillarArticle && (
                    <div className="pt-1">
                      <button
                        type="button"
                        onClick={() => handleSelectArticle(pillarArticle.id)}
                        className="inline-flex items-center gap-2 px-4 py-2 text-[13px] font-medium text-white bg-[#111827] rounded-lg hover:bg-[#1F2937] transition-colors whitespace-nowrap cursor-pointer"
                      >
                        Read Pillar Guide
                      </button>
                    </div>
                  )}
                </div>

                {activePack.bannerImage && (
                  <div className="border border-[#E4E7EC] rounded-xl overflow-hidden bg-[#F7F8FA]">
                    <EditorialImage
                      src={activePack.bannerImage}
                      alt={`${activePack.business.businessName} editorial showcase in ${activePack.business.city}`}
                      aspectClass="aspect-[16/9] lg:aspect-auto lg:h-full"
                      fallbackTitle={activePack.business.businessName}
                    />
                  </div>
                )}
              </div>

              {/* Clean Single-Row Quantitative Strip (tabular numerals, hairline divided) */}
              <div className="grid grid-cols-2 lg:grid-cols-4 border border-[#E4E7EC] rounded-xl divide-y lg:divide-y-0 lg:divide-x divide-[#E4E7EC] bg-white">
                <div className="p-4 sm:px-5">
                  <div className="text-[12px] text-[#667085]">Cluster Size</div>
                  <div className="font-display text-[22px] font-semibold text-[#111827] mt-0.5 tabular-nums">
                    1 Pillar + {supportingArticles.length} Spokes
                  </div>
                </div>
                <div className="p-4 sm:px-5">
                  <div className="text-[12px] text-[#667085]">Total Words Drafted</div>
                  <div className="font-display text-[22px] font-semibold text-[#111827] mt-0.5 tabular-nums">
                    {totalWords.toLocaleString()}
                  </div>
                </div>
                <div className="p-4 sm:px-5">
                  <div className="text-[12px] text-[#667085]">Internal Links Mapped</div>
                  <div className="font-display text-[22px] font-semibold text-[#111827] mt-0.5 tabular-nums">
                    {totalLinks}
                  </div>
                </div>
                <div className="p-4 sm:px-5">
                  <div className="text-[12px] text-[#667085]">Local SEO Market</div>
                  <div className="font-display text-[22px] font-semibold text-[#111827] mt-0.5 truncate">
                    {activePack.business.city}
                  </div>
                </div>
              </div>

              {/* Interactive Hub-and-Spoke Map + Blueprint */}
              <ClusterMapSvg pack={activePack} onSelectArticle={handleSelectArticle} />

              {/* Quick Article Launch Grid */}
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <h2 className="font-display text-[19px] font-semibold text-[#111827]">
                    Included Blog Articles
                  </h2>
                  <button
                    type="button"
                    onClick={() => setSection({ view: 'keywords' })}
                    className="text-[13px] font-medium text-[#1D4ED8] hover:text-[#1E40AF] cursor-pointer"
                  >
                    View keyword matrix
                  </button>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
                  {activePack.articles.map((art) => (
                    <button
                      key={art.id}
                      type="button"
                      onClick={() => handleSelectArticle(art.id)}
                      className={`group text-left border border-[#E4E7EC] rounded-xl bg-white hover:border-[#1D4ED8] transition-colors overflow-hidden flex flex-col cursor-pointer ${
                        art.role === 'pillar' ? 'md:col-span-2 lg:col-span-2' : ''
                      }`}
                    >
                      {art.coverImage && (
                        <div className="border-b border-[#E4E7EC] overflow-hidden">
                          <EditorialImage
                            src={art.coverImage}
                            alt={art.coverAlt || art.title}
                            aspectClass={art.role === 'pillar' ? 'aspect-[16/9] lg:aspect-[21/9]' : 'aspect-[4/3]'}
                            className="group-hover:[&_img]:scale-[1.03]"
                            fallbackTitle={art.title}
                          />
                        </div>
                      )}
                      <div className="p-5 flex-1 flex flex-col justify-between gap-2.5">
                        <div className="space-y-1.5">
                          <div className="text-[12px] text-[#667085] tabular-nums">
                            <span className={art.role === 'pillar' ? 'text-[#1D4ED8] font-medium' : ''}>
                              {art.role === 'pillar' ? 'Pillar Blog' : art.categoryLabel}
                            </span>
                            <span aria-hidden="true"> · </span>
                            <span>{art.searchIntent}</span>
                            <span aria-hidden="true"> · </span>
                            <span>{countWords(art.bodyMarkdown).toLocaleString()} words</span>
                          </div>
                          <h3 className="font-display text-[17px] font-semibold text-[#111827] leading-snug group-hover:text-[#1D4ED8] transition-colors">
                            {art.title}
                          </h3>
                        </div>
                        <div className="font-mono text-[12px] text-[#475467]">
                          {art.primaryKeyword}
                        </div>
                      </div>
                    </button>
                  ))}
                </div>
              </div>
            </div>
          )}

          {section.view === 'keywords' && (
            <KeywordMatrixView pack={activePack} onSelectArticle={handleSelectArticle} />
          )}

          {section.view === 'prompts' && <PromptLibraryView pack={activePack} />}

          {section.view === 'article' && activeArticle && (
            <ArticleView
              pack={activePack}
              article={activeArticle}
              onSelectArticleBySlug={handleSelectArticleBySlug}
              onUpdateArticle={handleUpdateArticle}
            />
          )}
        </main>
      </div>

      {/* Print-Only Complete SEO Content Pack View for PDF Save */}
      <div className="hidden print-only p-10 max-w-4xl mx-auto">
        <div className="border-b border-[#E4E7EC] pb-6 mb-8">
          <div className="text-[13px] text-[#667085]">
            SEO Blog & Content Cluster Deliverable · {activePack.business.businessType} · {activePack.business.city}
          </div>
          <h1 className="font-display text-[32px] font-bold text-[#111827] mt-1">
            {activePack.clusterTopic}
          </h1>
          <p className="text-[14px] text-[#475467] mt-3 leading-relaxed">
            {activePack.strategySummary}
          </p>
          <p className="text-[14px] text-[#475467] mt-2 leading-relaxed">
            <strong>Local SEO Strategy:</strong> {activePack.localSeoStrategy}
          </p>
        </div>

        {activePack.articles.map((art, idx) => (
          <div key={`print-${art.id}`} className={idx > 0 ? 'mt-12 pt-10 border-t border-[#E4E7EC] break-before-page' : ''}>
            <div className="text-[12px] text-[#1D4ED8] font-medium mb-1">
              {art.role === 'pillar' ? 'Pillar Blog' : `Supporting Blog ${idx}`} · {art.primaryKeyword} · {art.searchIntent}
            </div>
            <h2 className="font-display text-[26px] font-bold text-[#111827] mb-3">
              {art.title}
            </h2>
            {art.coverImage && (
              <div className="mb-5 rounded-lg overflow-hidden border border-[#E4E7EC]">
                <img
                  src={art.coverImage}
                  alt={art.coverAlt || art.title}
                  referrerPolicy="no-referrer"
                  className="w-full max-h-[320px] object-cover"
                />
              </div>
            )}
            <MarkdownRenderer markdown={art.bodyMarkdown} />
          </div>
        ))}
      </div>

      {/* Modals & Drawers */}
      <NewClusterModal
        isOpen={showNewModal}
        onClose={() => setShowNewModal(false)}
        onPackCreated={handlePackCreated}
      />

      <ExportDrawer
        pack={activePack}
        isOpen={showExportDrawer}
        onClose={() => setShowExportDrawer(false)}
      />
    </div>
  );
}
