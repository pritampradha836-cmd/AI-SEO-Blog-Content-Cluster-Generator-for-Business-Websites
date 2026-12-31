import { useEffect, useState } from 'react';
import { Check, Copy, Download } from 'lucide-react';
import { PROMPT_TEMPLATES, hydratePrompt } from '../data/promptSystem';
import type { ContentClusterPack } from '../types/seo';
import { buildPromptsMarkdown, downloadTextFile } from '../utils/exportPack';

interface PromptLibraryViewProps {
  pack: ContentClusterPack;
}

export default function PromptLibraryView({ pack }: PromptLibraryViewProps) {
  const [mode, setMode] = useState<'hydrated' | 'template'>('hydrated');
  const [copiedId, setCopiedId] = useState<string | null>(null);

  // Local editable variables so users can test re-hydrating prompts for any client instantly
  const [overrideName, setOverrideName] = useState(pack.business.businessName);
  const [overrideType, setOverrideType] = useState(pack.business.businessType);
  const [overrideCity, setOverrideCity] = useState(pack.business.city);
  const [overrideServices, setOverrideServices] = useState(pack.business.coreServices);

  useEffect(() => {
    setOverrideName(pack.business.businessName);
    setOverrideType(pack.business.businessType);
    setOverrideCity(pack.business.city);
    setOverrideServices(pack.business.coreServices);
  }, [pack.id, pack.business.businessName, pack.business.businessType, pack.business.city, pack.business.coreServices]);

  const pillar = pack.articles.find((a) => a.role === 'pillar') || pack.articles[0];

  const activeBusiness = {
    ...pack.business,
    businessName: overrideName,
    businessType: overrideType,
    city: overrideCity,
    coreServices: overrideServices,
  };

  const handleCopy = async (id: string, text: string) => {
    await navigator.clipboard.writeText(text);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 1800);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
        <div>
          <h2 className="font-display text-[20px] font-semibold text-[#111827] tracking-tight">
            Reusable 5-Stage SEO Prompt System
          </h2>
          <p className="text-[13.5px] text-[#475467] mt-0.5">
            Copy ready-to-run prompts for ChatGPT, Claude, or Gemini—or switch to variable templates for new clients.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <div className="flex items-center gap-1 p-1 bg-[#F2F4F7] rounded-lg">
            <button
              type="button"
              onClick={() => setMode('hydrated')}
              className={`px-3 py-1.5 text-[12px] font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                mode === 'hydrated'
                  ? 'bg-white text-[#111827] shadow-xs'
                  : 'text-[#475467] hover:text-[#111827]'
              }`}
            >
              Filled for Client
            </button>
            <button
              type="button"
              onClick={() => setMode('template')}
              className={`px-3 py-1.5 text-[12px] font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                mode === 'template'
                  ? 'bg-white text-[#111827] shadow-xs'
                  : 'text-[#475467] hover:text-[#111827]'
              }`}
            >
              Reusable Template
            </button>
          </div>

          <button
            type="button"
            onClick={() =>
              downloadTextFile(
                `prompts-${pack.business.businessName.toLowerCase().replace(/[^a-z0-9]+/g, '-')}.md`,
                buildPromptsMarkdown({ ...pack, business: activeBusiness })
              )
            }
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-[12.5px] font-medium text-[#111827] bg-white border border-[#D0D5DD] rounded-lg hover:bg-[#F9FAFB] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Download className="w-3.5 h-3.5" />
            Download prompts.md
          </button>
        </div>
      </div>

      {/* Live Variable Customizer */}
      {mode === 'hydrated' && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 p-4 border border-[#E4E7EC] rounded-xl bg-[#F7F8FA]">
          <label className="block space-y-1">
            <span className="text-[11.5px] font-medium text-[#475467]">Business Name</span>
            <input
              type="text"
              value={overrideName}
              onChange={(e) => setOverrideName(e.target.value)}
              className="w-full px-3 py-1.5 text-[13px] bg-white border border-[#D0D5DD] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#1D4ED8]/20 focus:border-[#1D4ED8]"
            />
          </label>
          <label className="block space-y-1">
            <span className="text-[11.5px] font-medium text-[#475467]">Business Type</span>
            <input
              type="text"
              value={overrideType}
              onChange={(e) => setOverrideType(e.target.value)}
              className="w-full px-3 py-1.5 text-[13px] bg-white border border-[#D0D5DD] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#1D4ED8]/20 focus:border-[#1D4ED8]"
            />
          </label>
          <label className="block space-y-1">
            <span className="text-[11.5px] font-medium text-[#475467]">Target City</span>
            <input
              type="text"
              value={overrideCity}
              onChange={(e) => setOverrideCity(e.target.value)}
              className="w-full px-3 py-1.5 text-[13px] bg-white border border-[#D0D5DD] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#1D4ED8]/20 focus:border-[#1D4ED8]"
            />
          </label>
          <label className="block space-y-1">
            <span className="text-[11.5px] font-medium text-[#475467]">Core Services</span>
            <input
              type="text"
              value={overrideServices}
              onChange={(e) => setOverrideServices(e.target.value)}
              className="w-full px-3 py-1.5 text-[13px] bg-white border border-[#D0D5DD] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#1D4ED8]/20 focus:border-[#1D4ED8]"
            />
          </label>
        </div>
      )}

      {/* 5 Prompt Cards */}
      <div className="space-y-5">
        {PROMPT_TEMPLATES.map((item) => {
          const textToShow =
            mode === 'template'
              ? item.template
              : hydratePrompt(item.template, activeBusiness, pack.clusterTopic, {
                  pillarTitle: pillar?.title,
                  pillarSlug: pillar?.slug,
                  primaryKeyword: pillar?.primaryKeyword,
                  secondaryKeywords: pillar?.secondaryKeywords.join(', '),
                  searchIntent: pillar?.searchIntent,
                  funnelStage: pillar?.funnelStage,
                });

          const isCopied = copiedId === item.id;

          return (
            <div
              key={item.id}
              className="border border-[#E4E7EC] rounded-xl bg-white overflow-hidden"
            >
              <div className="px-5 py-4 border-b border-[#E4E7EC] flex flex-wrap items-start justify-between gap-4">
                <div className="min-w-0">
                  <div className="text-[12px] text-[#1D4ED8] font-medium mb-0.5">
                    {item.stage} · {item.bestFor}
                  </div>
                  <h3 className="font-display text-[17.5px] font-semibold text-[#111827]">
                    {item.title}
                  </h3>
                  <p className="text-[13.5px] text-[#475467] mt-0.5">{item.purpose}</p>
                </div>

                <button
                  type="button"
                  onClick={() => handleCopy(item.id, textToShow)}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 text-[12.5px] font-medium text-[#111827] bg-white border border-[#D0D5DD] rounded-lg hover:bg-[#F9FAFB] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  {isCopied ? (
                    <>
                      <Check className="w-3.5 h-3.5 text-[#15803D]" />
                      Copied
                    </>
                  ) : (
                    <>
                      <Copy className="w-3.5 h-3.5" />
                      Copy Prompt
                    </>
                  )}
                </button>
              </div>

              <pre className="p-5 font-mono text-[12.5px] leading-[1.68] text-[#1F2937] bg-[#F9FAFB] overflow-x-auto whitespace-pre-wrap">
                {textToShow}
              </pre>
            </div>
          );
        })}
      </div>
    </div>
  );
}
