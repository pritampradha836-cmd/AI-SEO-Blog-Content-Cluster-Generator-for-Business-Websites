import { useState } from 'react';
import { Check, Copy, Download, Printer, X } from 'lucide-react';
import type { ContentClusterPack } from '../types/seo';
import {
  buildFullPackMarkdown,
  buildGitHubReadme,
  buildLinkedInPost,
  buildPromptsMarkdown,
  downloadTextFile,
} from '../utils/exportPack';

interface ExportDrawerProps {
  pack: ContentClusterPack;
  isOpen: boolean;
  onClose: () => void;
}

type ExportTab = 'pack' | 'readme' | 'prompts' | 'linkedin';

export default function ExportDrawer({ pack, isOpen, onClose }: ExportDrawerProps) {
  const [tab, setTab] = useState<ExportTab>('pack');
  const [copied, setCopied] = useState(false);

  if (!isOpen) return null;

  const slugBase = pack.business.businessName.toLowerCase().replace(/[^a-z0-9]+/g, '-');

  const contentMap: Record<ExportTab, { filename: string; text: string; note: string }> = {
    pack: {
      filename: `${slugBase}-seo-content-pack.md`,
      text: buildFullPackMarkdown(pack),
      note: 'Complete deliverable containing cluster strategy, keyword matrix, all H1–H3 outlines, full blog drafts, FAQs, and internal links. Paste cleanly into Google Docs or MS Word.',
    },
    readme: {
      filename: 'README.md',
      text: buildGitHubReadme(pack),
      note: 'Repository documentation ready to upload to a public GitHub portfolio repo for Task 3 submission or client handoff.',
    },
    prompts: {
      filename: 'prompts.md',
      text: buildPromptsMarkdown(pack),
      note: 'All 5 reusable prompt templates with variable definitions plus hydrated examples for this business.',
    },
    linkedin: {
      filename: `${slugBase}-linkedin-post.txt`,
      text: buildLinkedInPost(pack),
      note: 'Ready-to-share LinkedIn showcase post highlighting the business niche, keyword strategy, cluster architecture, and tagging Future Interns.',
    },
  };

  const active = contentMap[tab];

  const handleCopy = async () => {
    await navigator.clipboard.writeText(active.text);
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  };

  const handleDownloadJson = () => {
    downloadTextFile(
      `${slugBase}-blog-pack.json`,
      JSON.stringify(pack, null, 2),
      'application/json;charset=utf-8'
    );
  };

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-[#111827]/40 no-print"
      role="dialog"
      aria-modal="true"
      aria-label="Export SEO Content Pack"
    >
      <div className="w-full max-w-3xl bg-white h-full border-l border-[#E4E7EC] flex flex-col shadow-2xl">
        {/* Header */}
        <div className="px-6 py-4 border-b border-[#E4E7EC] flex items-center justify-between gap-4">
          <div>
            <h2 className="font-display text-[19px] font-semibold text-[#111827]">
              Export Client Deliverable
            </h2>
            <p className="text-[12.5px] text-[#475467] mt-0.5 truncate">
              {pack.business.businessName} · {pack.business.city}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-2 text-[#667085] hover:text-[#111827] hover:bg-[#F2F4F7] rounded-lg transition-colors cursor-pointer"
            aria-label="Close export drawer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Tabs + Quick Actions */}
        <div className="px-6 py-3 border-b border-[#E4E7EC] flex flex-wrap items-center justify-between gap-3 bg-[#F7F8FA]">
          <div className="flex items-center gap-1 p-1 bg-[#E4E7EC]/60 rounded-lg overflow-x-auto">
            {(
              [
                { id: 'pack', label: 'SEO Pack (.md)' },
                { id: 'readme', label: 'GitHub README' },
                { id: 'prompts', label: 'Prompts (.md)' },
                { id: 'linkedin', label: 'LinkedIn Post' },
              ] as const
            ).map((t) => (
              <button
                key={t.id}
                type="button"
                onClick={() => setTab(t.id)}
                className={`px-3 py-1.5 text-[12px] font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  tab === t.id
                    ? 'bg-white text-[#111827] shadow-xs'
                    : 'text-[#475467] hover:text-[#111827]'
                }`}
              >
                {t.label}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleDownloadJson}
              className="px-3 py-1.5 text-[12px] font-medium text-[#344054] bg-white border border-[#D0D5DD] rounded-lg hover:bg-[#F9FAFB] transition-colors whitespace-nowrap cursor-pointer"
            >
              JSON
            </button>
            <button
              type="button"
              onClick={() => {
                onClose();
                setTimeout(() => window.print(), 150);
              }}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-[12px] font-medium text-[#344054] bg-white border border-[#D0D5DD] rounded-lg hover:bg-[#F9FAFB] transition-colors whitespace-nowrap cursor-pointer"
            >
              <Printer className="w-3.5 h-3.5" />
              Print / PDF
            </button>
          </div>
        </div>

        {/* Helper Note */}
        <div className="px-6 py-3 text-[13px] text-[#475467] border-b border-[#E4E7EC] flex flex-wrap items-center justify-between gap-3">
          <p className="max-w-lg leading-relaxed">{active.note}</p>
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={handleCopy}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-[12.5px] font-medium text-[#111827] bg-white border border-[#D0D5DD] rounded-lg hover:bg-[#F9FAFB] transition-colors whitespace-nowrap cursor-pointer"
            >
              {copied ? <Check className="w-3.5 h-3.5 text-[#15803D]" /> : <Copy className="w-3.5 h-3.5" />}
              {copied ? 'Copied' : 'Copy'}
            </button>
            <button
              type="button"
              onClick={() => downloadTextFile(active.filename, active.text)}
              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 text-[12.5px] font-medium text-white bg-[#1D4ED8] rounded-lg hover:bg-[#1E40AF] transition-colors whitespace-nowrap cursor-pointer"
            >
              <Download className="w-3.5 h-3.5" />
              Download
            </button>
          </div>
        </div>

        {/* Preview Body */}
        <div className="flex-1 overflow-y-auto p-6 bg-[#F9FAFB]">
          <pre className="font-mono text-[12px] leading-[1.68] text-[#1F2937] whitespace-pre-wrap break-words bg-white border border-[#E4E7EC] rounded-xl p-5">
            {active.text}
          </pre>
        </div>
      </div>
    </div>
  );
}
