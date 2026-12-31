import { useState } from 'react';
import { ArrowUpRight } from 'lucide-react';
import type { ContentClusterPack, SearchIntent } from '../types/seo';
import { countWords } from '../utils/exportPack';

interface KeywordMatrixViewProps {
  pack: ContentClusterPack;
  onSelectArticle: (articleId: string) => void;
}

const INTENT_FILTERS: Array<'All' | SearchIntent> = [
  'All',
  'Commercial Investigation',
  'Informational',
  'Transactional',
  'Local Navigation',
];

export default function KeywordMatrixView({ pack, onSelectArticle }: KeywordMatrixViewProps) {
  const [intentFilter, setIntentFilter] = useState<'All' | SearchIntent>('All');

  const filtered = pack.articles.filter((a) =>
    intentFilter === 'All' ? true : a.searchIntent === intentFilter
  );

  const totalDraftWords = pack.articles.reduce((sum, a) => sum + countWords(a.bodyMarkdown), 0);
  const totalTargetWords = pack.articles.reduce((sum, a) => sum + a.targetWordCount, 0);

  return (
    <div className="space-y-6">
      {/* Header + Segmented Intent Filter */}
      <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
        <div>
          <h2 className="font-display text-[20px] font-semibold text-[#111827] tracking-tight">
            Keyword & Search Intent Matrix
          </h2>
          <p className="text-[13.5px] text-[#475467] mt-0.5 tabular-nums">
            {pack.articles.length} planned articles · {totalDraftWords.toLocaleString()} words drafted / {totalTargetWords.toLocaleString()} target
          </p>
        </div>

        <div className="flex items-center gap-1 p-1 bg-[#F2F4F7] rounded-lg overflow-x-auto max-w-full">
          {INTENT_FILTERS.map((filter) => {
            const active = intentFilter === filter;
            return (
              <button
                key={filter}
                type="button"
                onClick={() => setIntentFilter(filter)}
                className={`px-3 py-1.5 text-[12px] font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  active
                    ? 'bg-white text-[#111827] shadow-xs'
                    : 'text-[#475467] hover:text-[#111827]'
                }`}
              >
                {filter === 'Commercial Investigation' ? 'Commercial' : filter}
              </button>
            );
          })}
        </div>
      </div>

      {/* High-density SEO Keyword Table */}
      <div className="border border-[#E4E7EC] rounded-xl overflow-hidden bg-white">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-[13.5px]">
            <thead>
              <tr className="bg-[#F7F8FA] border-b border-[#E4E7EC] text-[#475467]">
                <th className="px-4 py-3 font-medium whitespace-nowrap">Article & Role</th>
                <th className="px-4 py-3 font-medium whitespace-nowrap">Primary Keyword</th>
                <th className="px-4 py-3 font-medium whitespace-nowrap">Local Modifier</th>
                <th className="px-4 py-3 font-medium whitespace-nowrap">Intent & Funnel</th>
                <th className="px-4 py-3 font-medium whitespace-nowrap text-right">Words</th>
                <th className="px-4 py-3 font-medium whitespace-nowrap text-right">Open</th>
              </tr>
            </thead>
            <tbody>
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-6 py-10 text-center text-[#667085] text-[14px]">
                    No articles match the selected search intent filter.
                  </td>
                </tr>
              ) : (
                filtered.map((art) => {
                  const actualWords = countWords(art.bodyMarkdown);
                  return (
                    <tr
                      key={art.id}
                      onClick={() => onSelectArticle(art.id)}
                      className="border-b border-[#E4E7EC] last:border-b-0 hover:bg-[#F9FAFB] transition-colors cursor-pointer"
                    >
                      <td className="px-4 py-3.5 max-w-[300px]">
                        <div className="text-[11.5px] text-[#667085] mb-0.5">
                          {art.role === 'pillar' ? 'Pillar Guide' : 'Supporting'} · {art.categoryLabel}
                        </div>
                        <div className="font-medium text-[#111827] leading-snug">
                          {art.title}
                        </div>
                        <div className="font-mono text-[11.5px] text-[#667085] mt-1 truncate">
                          {art.slug}
                        </div>
                      </td>
                      <td className="px-4 py-3.5 align-top">
                        <div className="font-mono text-[12.5px] text-[#1D4ED8] font-medium">
                          {art.primaryKeyword}
                        </div>
                        <div className="text-[12px] text-[#667085] mt-1 leading-relaxed">
                          {art.secondaryKeywords.slice(0, 3).join(' · ')}
                        </div>
                      </td>
                      <td className="px-4 py-3.5 align-top text-[#344054] whitespace-nowrap">
                        {art.localModifier}
                      </td>
                      <td className="px-4 py-3.5 align-top">
                        <div className="text-[#111827] font-medium whitespace-nowrap">
                          {art.searchIntent}
                        </div>
                        <div className="text-[12px] text-[#667085] mt-0.5">
                          {art.funnelStage}
                        </div>
                      </td>
                      <td className="px-4 py-3.5 align-top text-right tabular-nums whitespace-nowrap">
                        <span className="font-medium text-[#111827]">{actualWords.toLocaleString()}</span>
                        <span className="text-[#667085]"> / {art.targetWordCount.toLocaleString()}</span>
                      </td>
                      <td className="px-4 py-3.5 align-top text-right">
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            onSelectArticle(art.id);
                          }}
                          className="inline-flex items-center gap-1 text-[12.5px] font-medium text-[#1D4ED8] hover:text-[#1E40AF] whitespace-nowrap cursor-pointer"
                        >
                          Read
                          <ArrowUpRight className="w-3.5 h-3.5" />
                        </button>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Intent Rationale Breakdown */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        {filtered.map((art) => (
          <div key={`rat-${art.id}`} className="border border-[#E4E7EC] rounded-xl p-5 bg-white">
            <div className="flex items-center justify-between gap-2 text-[12px] text-[#667085] mb-1.5">
              <span>{art.primaryKeyword}</span>
              <span>{art.funnelStage}</span>
            </div>
            <h3 className="font-display text-[15.5px] font-semibold text-[#111827] mb-1.5 leading-snug">
              {art.title}
            </h3>
            <p className="text-[13.5px] leading-[1.6] text-[#475467]">
              {art.intentRationale}
            </p>
          </div>
        ))}
      </div>
    </div>
  );
}
