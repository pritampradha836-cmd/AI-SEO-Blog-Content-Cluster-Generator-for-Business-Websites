import { useState } from 'react';
import { ArrowRight } from 'lucide-react';
import type { BlogArticle, ContentClusterPack } from '../types/seo';

interface ClusterMapSvgProps {
  pack: ContentClusterPack;
  onSelectArticle: (articleId: string) => void;
}

export default function ClusterMapSvg({ pack, onSelectArticle }: ClusterMapSvgProps) {
  const [hoveredId, setHoveredId] = useState<string | null>(null);

  const pillar = pack.articles.find((a) => a.role === 'pillar') || pack.articles[0];
  const supporting = pack.articles.filter((a) => a.id !== pillar?.id);

  if (!pillar) return null;

  // Map slug -> id for drawing cross-links accurately
  const slugToId = new Map<string, string>();
  pack.articles.forEach((a) => slugToId.set(a.slug, a.id));

  // Position supporting nodes cleanly around the center pillar hub
  const width = 920;
  const height = 430;
  const cx = width / 2;
  const cy = height / 2;

  const nodeCoords: Record<string, { x: number; y: number }> = {
    [pillar.id]: { x: cx, y: cy },
  };

  const count = supporting.length;
  const presets: Record<number, Array<{ x: number; y: number }>> = {
    1: [{ x: cx, y: 80 }],
    2: [
      { x: 180, y: cy },
      { x: 740, y: cy },
    ],
    3: [
      { x: 185, y: 105 },
      { x: 735, y: 105 },
      { x: cx, y: 350 },
    ],
    4: [
      { x: 185, y: 98 },
      { x: 735, y: 98 },
      { x: 185, y: 332 },
      { x: 735, y: 332 },
    ],
    5: [
      { x: 175, y: 96 },
      { x: cx, y: 66 },
      { x: 745, y: 96 },
      { x: 245, y: 344 },
      { x: 675, y: 344 },
    ],
  };

  const positions = presets[count] || supporting.map((_, idx) => {
    const angle = (idx / Math.max(1, count)) * Math.PI * 2 - Math.PI / 2;
    return {
      x: cx + Math.cos(angle) * 290,
      y: cy + Math.sin(angle) * 145,
    };
  });

  supporting.forEach((art, idx) => {
    nodeCoords[art.id] = positions[idx];
  });

  // Collect cross-links between supporting articles
  const crossLinks: Array<{ fromId: string; toId: string; anchor: string }> = [];
  for (const art of supporting) {
    for (const link of art.internalLinks) {
      if (link.direction === 'support-to-support') {
        const targetId = slugToId.get(link.targetSlug);
        if (targetId && targetId !== art.id && targetId !== pillar.id) {
          crossLinks.push({ fromId: art.id, toId: targetId, anchor: link.anchorText });
        }
      }
    }
  }

  // Gather flat link ledger rows
  const allLinkRows = pack.articles.flatMap((source) =>
    source.internalLinks.map((lnk) => ({
      sourceId: source.id,
      sourceTitle: source.categoryLabel,
      sourceRole: source.role,
      anchorText: lnk.anchorText,
      targetSlug: lnk.targetSlug,
      targetTitle: lnk.targetTitle,
      direction: lnk.direction,
      placementHint: lnk.placementHint,
    }))
  );

  const truncate = (s: string, len = 34) => (s.length > len ? `${s.slice(0, len - 1)}…` : s);

  const renderNodeCard = (art: BlogArticle, isPillar: boolean) => {
    const pos = nodeCoords[art.id];
    const cardW = isPillar ? 268 : 228;
    const cardH = isPillar ? 108 : 88;
    const isActive = hoveredId === art.id;

    return (
      <g
        key={art.id}
        transform={`translate(${pos.x - cardW / 2}, ${pos.y - cardH / 2})`}
        onMouseEnter={() => setHoveredId(art.id)}
        onMouseLeave={() => setHoveredId(null)}
        onClick={() => onSelectArticle(art.id)}
        className="cursor-pointer"
        role="button"
        tabIndex={0}
        aria-label={`Open article ${art.title}`}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            onSelectArticle(art.id);
          }
        }}
      >
        <rect
          width={cardW}
          height={cardH}
          rx={10}
          fill={isPillar ? '#111827' : isActive ? '#F0F5FF' : '#FFFFFF'}
          stroke={isPillar ? '#111827' : isActive ? '#1D4ED8' : '#D0D5DD'}
          strokeWidth={isActive ? 1.75 : 1}
        />
        <text
          x={16}
          y={24}
          fill={isPillar ? '#93C5FD' : '#1D4ED8'}
          fontSize="11"
          fontWeight="600"
          fontFamily="DM Sans, sans-serif"
        >
          {isPillar ? 'PILLAR HUB' : `${art.categoryLabel} · ${art.funnelStage}`}
        </text>
        <text
          x={16}
          y={48}
          fill={isPillar ? '#FFFFFF' : '#111827'}
          fontSize={isPillar ? '13.5' : '12.5'}
          fontWeight="600"
          fontFamily="Bricolage Grotesque, sans-serif"
        >
          {truncate(art.title, isPillar ? 35 : 30)}
        </text>
        <text
          x={16}
          y={isPillar ? 68 : 68}
          fill={isPillar ? '#D0D5DD' : '#667085'}
          fontSize="11"
          fontFamily="JetBrains Mono, monospace"
        >
          {truncate(art.primaryKeyword, isPillar ? 31 : 27)}
        </text>
        {isPillar && (
          <text
            x={16}
            y={90}
            fill="#98A2B3"
            fontSize="11"
            fontFamily="DM Sans, sans-serif"
          >
            {art.searchIntent} · {art.targetWordCount.toLocaleString()} words target
          </text>
        )}
      </g>
    );
  };

  return (
    <div className="space-y-8">
      <div className="border border-[#E4E7EC] rounded-xl bg-[#F7F8FA] p-4 sm:p-6">
        <div className="flex flex-wrap items-baseline justify-between gap-3 mb-4">
          <div>
            <h2 className="font-display text-[19px] font-semibold text-[#111827] tracking-tight">
              Topic Cluster & Internal Link Map
            </h2>
            <p className="text-[13.5px] text-[#475467] mt-0.5">
              Click any article node to open its full draft, outline, and link placements.
            </p>
          </div>
          <div className="flex items-center gap-5 text-[12px] text-[#475467]">
            <span className="flex items-center gap-2 whitespace-nowrap">
              <span className="inline-block w-5 h-[2px] bg-[#1D4ED8]" aria-hidden="true" />
              Pillar ↔ Supporting
            </span>
            <span className="flex items-center gap-2 whitespace-nowrap">
              <span className="inline-block w-5 h-0 border-t-[1.5px] border-dashed border-[#667085]" aria-hidden="true" />
              Supporting cross-link
            </span>
          </div>
        </div>

        <div className="overflow-x-auto bg-white border border-[#E4E7EC] rounded-lg">
          <svg
            viewBox={`0 0 ${width} ${height}`}
            className="w-full min-w-[680px] h-auto block"
            role="img"
            aria-label="Interactive hub and spoke SEO content cluster diagram"
          >
            {/* Cross links between supporting articles */}
            {crossLinks.map((cl, idx) => {
              const from = nodeCoords[cl.fromId];
              const to = nodeCoords[cl.toId];
              if (!from || !to) return null;
              const isHighlighted = hoveredId === cl.fromId || hoveredId === cl.toId;
              return (
                <line
                  key={`cross-${idx}`}
                  x1={from.x}
                  y1={from.y}
                  x2={to.x}
                  y2={to.y}
                  stroke={isHighlighted ? '#1D4ED8' : '#98A2B3'}
                  strokeWidth={isHighlighted ? 2 : 1.25}
                  strokeDasharray="5 5"
                  opacity={hoveredId && !isHighlighted ? 0.25 : 0.75}
                />
              );
            })}

            {/* Spoke lines connecting pillar to supporting articles */}
            {supporting.map((art) => {
              const from = nodeCoords[pillar.id];
              const to = nodeCoords[art.id];
              if (!from || !to) return null;
              const isHighlighted = hoveredId === pillar.id || hoveredId === art.id;
              return (
                <line
                  key={`spoke-${art.id}`}
                  x1={from.x}
                  y1={from.y}
                  x2={to.x}
                  y2={to.y}
                  stroke={isHighlighted ? '#1D4ED8' : '#93C5FD'}
                  strokeWidth={isHighlighted ? 2.25 : 1.5}
                  opacity={hoveredId && !isHighlighted ? 0.3 : 1}
                />
              );
            })}

            {/* Supporting nodes */}
            {supporting.map((art) => renderNodeCard(art, false))}
            {/* Pillar hub rendered on top */}
            {renderNodeCard(pillar, true)}
          </svg>
        </div>
      </div>

      {/* Strategy Summary & Local SEO Plan side-by-side */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="border border-[#E4E7EC] rounded-xl p-6 bg-white">
          <h3 className="font-display text-[17px] font-semibold text-[#111827] mb-2">
            Cluster Strategy Rationale
          </h3>
          <p className="text-[14.5px] leading-[1.68] text-[#475467]">
            {pack.strategySummary}
          </p>
        </div>
        <div className="border border-[#E4E7EC] rounded-xl p-6 bg-white">
          <h3 className="font-display text-[17px] font-semibold text-[#111827] mb-2">
            Local SEO Adaptation ({pack.business.city})
          </h3>
          <p className="text-[14.5px] leading-[1.68] text-[#475467]">
            {pack.localSeoStrategy}
          </p>
        </div>
      </div>

      {/* Exact Internal Linking Ledger */}
      <div className="border border-[#E4E7EC] rounded-xl overflow-hidden bg-white">
        <div className="px-6 py-4 border-b border-[#E4E7EC] flex items-center justify-between gap-4">
          <h3 className="font-display text-[17px] font-semibold text-[#111827]">
            Internal Linking Blueprint
          </h3>
          <span className="text-[12.5px] text-[#667085] tabular-nums whitespace-nowrap">
            {allLinkRows.length} planned contextual links
          </span>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-[13.5px]">
            <thead>
              <tr className="bg-[#F7F8FA] border-b border-[#E4E7EC] text-[#475467]">
                <th className="px-5 py-2.5 font-medium whitespace-nowrap">From Article</th>
                <th className="px-5 py-2.5 font-medium whitespace-nowrap">Anchor Text</th>
                <th className="px-5 py-2.5 font-medium whitespace-nowrap">Target Slug</th>
                <th className="px-5 py-2.5 font-medium whitespace-nowrap">Placement Hint</th>
              </tr>
            </thead>
            <tbody>
              {allLinkRows.map((row, idx) => {
                const targetArticle = pack.articles.find((a) => a.slug === row.targetSlug);
                return (
                  <tr
                    key={`${row.sourceId}-${idx}`}
                    className="border-b border-[#E4E7EC] last:border-b-0 hover:bg-[#F9FAFB] transition-colors"
                  >
                    <td className="px-5 py-3 font-medium text-[#111827] whitespace-nowrap">
                      <button
                        type="button"
                        onClick={() => onSelectArticle(row.sourceId)}
                        className="hover:text-[#1D4ED8] transition-colors text-left cursor-pointer"
                      >
                        {row.sourceRole === 'pillar' ? 'Pillar Hub' : row.sourceTitle}
                      </button>
                    </td>
                    <td className="px-5 py-3 text-[#1D4ED8] font-medium">
                      “{row.anchorText}”
                    </td>
                    <td className="px-5 py-3 font-mono text-[12px] text-[#475467] whitespace-nowrap">
                      {targetArticle ? (
                        <button
                          type="button"
                          onClick={() => onSelectArticle(targetArticle.id)}
                          className="inline-flex items-center gap-1 hover:text-[#1D4ED8] transition-colors cursor-pointer"
                        >
                          <ArrowRight className="w-3.5 h-3.5 shrink-0" />
                          {row.targetSlug}
                        </button>
                      ) : (
                        row.targetSlug
                      )}
                    </td>
                    <td className="px-5 py-3 text-[#475467]">
                      {row.placementHint}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
