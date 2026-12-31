import React from 'react';

interface MarkdownRendererProps {
  markdown: string;
  onInternalLinkClick?: (slug: string) => void;
}

function renderInline(
  text: string,
  onInternalLinkClick?: (slug: string) => void,
  keyPrefix = 'inline'
): React.ReactNode[] {
  const nodes: React.ReactNode[] = [];
  // Matches markdown links [label](url), bold **text**, inline code `code`, and italic *text*
  const pattern = /(\[([^\]]+)\]\(([^)]+)\)|\*\*([^*]+)\*\*|`([^`]+)`|\*([^*]+)\*)/g;
  let lastIndex = 0;
  let match: RegExpExecArray | null;
  let idx = 0;

  while ((match = pattern.exec(text)) !== null) {
    if (match.index > lastIndex) {
      nodes.push(text.slice(lastIndex, match.index));
    }

    if (match[2] !== undefined && match[3] !== undefined) {
      const label = match[2];
      const href = match[3].trim();
      const isInternal = href.startsWith('/blog/') || href.startsWith('/');
      if (isInternal && onInternalLinkClick) {
        nodes.push(
          <button
            key={`${keyPrefix}-link-${idx}`}
            type="button"
            onClick={() => onInternalLinkClick(href)}
            className="text-[#1D4ED8] underline decoration-[#93C5FD] underline-offset-2 hover:text-[#1E40AF] hover:decoration-[#1D4ED8] transition-colors font-medium text-left cursor-pointer"
            title={`Jump to cluster article: ${href}`}
          >
            {label}
          </button>
        );
      } else {
        nodes.push(
          <span
            key={`${keyPrefix}-ext-${idx}`}
            className="text-[#1D4ED8] underline decoration-[#93C5FD] underline-offset-2"
          >
            {label}
          </span>
        );
      }
    } else if (match[4] !== undefined) {
      nodes.push(
        <strong key={`${keyPrefix}-b-${idx}`} className="font-semibold text-[#111827]">
          {match[4]}
        </strong>
      );
    } else if (match[5] !== undefined) {
      nodes.push(
        <code
          key={`${keyPrefix}-c-${idx}`}
          className="font-mono text-[13px] bg-[#F2F4F7] text-[#111827] px-1.5 py-0.5 rounded"
        >
          {match[5]}
        </code>
      );
    } else if (match[6] !== undefined) {
      nodes.push(
        <em key={`${keyPrefix}-i-${idx}`} className="italic">
          {match[6]}
        </em>
      );
    }

    lastIndex = pattern.lastIndex;
    idx += 1;
  }

  if (lastIndex < text.length) {
    nodes.push(text.slice(lastIndex));
  }

  return nodes;
}

function isTableSeparator(line: string): boolean {
  const trimmed = line.trim();
  return /^\|?\s*:?-{2,}:?\s*(\|\s*:?-{2,}:?\s*)+\|?$/.test(trimmed);
}

function splitTableRow(line: string): string[] {
  let clean = line.trim();
  if (clean.startsWith('|')) clean = clean.slice(1);
  if (clean.endsWith('|')) clean = clean.slice(0, -1);
  return clean.split('|').map((cell) => cell.trim());
}

export default function MarkdownRenderer({ markdown, onInternalLinkClick }: MarkdownRendererProps) {
  const lines = markdown.replace(/\r\n/g, '\n').split('\n');
  const blocks: React.ReactNode[] = [];
  let i = 0;

  while (i < lines.length) {
    const line = lines[i];
    const trimmed = line.trim();

    if (!trimmed) {
      i += 1;
      continue;
    }

    // Horizontal rule
    if (/^(-{3,}|\*{3,})$/.test(trimmed)) {
      blocks.push(<hr key={`hr-${i}`} className="my-7 border-t border-[#E4E7EC]" />);
      i += 1;
      continue;
    }

    // Headings
    if (trimmed.startsWith('### ')) {
      blocks.push(
        <h3
          key={`h3-${i}`}
          className="font-display text-[19px] font-semibold tracking-tight text-[#111827] mt-7 mb-2.5 leading-snug"
        >
          {renderInline(trimmed.slice(4), onInternalLinkClick, `h3-${i}`)}
        </h3>
      );
      i += 1;
      continue;
    }

    if (trimmed.startsWith('## ')) {
      blocks.push(
        <h2
          key={`h2-${i}`}
          className="font-display text-[23px] font-semibold tracking-tight text-[#111827] mt-9 mb-3 pb-2 border-b border-[#E4E7EC] leading-snug"
        >
          {renderInline(trimmed.slice(3), onInternalLinkClick, `h2-${i}`)}
        </h2>
      );
      i += 1;
      continue;
    }

    if (trimmed.startsWith('# ')) {
      blocks.push(
        <h2
          key={`h1-${i}`}
          className="font-display text-[25px] font-semibold tracking-tight text-[#111827] mt-8 mb-3 leading-tight"
        >
          {renderInline(trimmed.slice(2), onInternalLinkClick, `h1-${i}`)}
        </h2>
      );
      i += 1;
      continue;
    }

    // Table block
    if (trimmed.includes('|') && i + 1 < lines.length && isTableSeparator(lines[i + 1])) {
      const headers = splitTableRow(trimmed);
      const rows: string[][] = [];
      let j = i + 2;
      while (j < lines.length && lines[j].trim().includes('|') && lines[j].trim().length > 0) {
        rows.push(splitTableRow(lines[j]));
        j += 1;
      }

      blocks.push(
        <div key={`table-${i}`} className="my-6 overflow-x-auto border border-[#E4E7EC] rounded-lg">
          <table className="w-full text-left border-collapse text-[14px]">
            <thead>
              <tr className="bg-[#F7F8FA] border-b border-[#E4E7EC]">
                {headers.map((header, colIdx) => (
                  <th
                    key={`th-${i}-${colIdx}`}
                    className="px-4 py-2.5 font-semibold text-[#111827] whitespace-nowrap"
                  >
                    {header}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {rows.map((row, rowIdx) => (
                <tr
                  key={`tr-${i}-${rowIdx}`}
                  className="border-b border-[#E4E7EC] last:border-b-0 hover:bg-[#F9FAFB] transition-colors"
                >
                  {headers.map((_, colIdx) => (
                    <td
                      key={`td-${i}-${rowIdx}-${colIdx}`}
                      className="px-4 py-2.5 text-[#344054] align-top tabular-nums"
                    >
                      {renderInline(row[colIdx] ?? '', onInternalLinkClick, `td-${i}-${rowIdx}-${colIdx}`)}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      );
      i = j;
      continue;
    }

    // Unordered list
    if (/^[-*]\s+/.test(trimmed)) {
      const items: string[] = [];
      let j = i;
      while (j < lines.length && /^[-*]\s+/.test(lines[j].trim())) {
        items.push(lines[j].trim().replace(/^[-*]\s+/, ''));
        j += 1;
      }
      blocks.push(
        <ul key={`ul-${i}`} className="my-4 space-y-2.5 pl-5 list-disc marker:text-[#667085] text-[15.5px] leading-[1.7] text-[#344054]">
          {items.map((item, idx) => (
            <li key={`li-${i}-${idx}`} className="pl-1">
              {renderInline(item, onInternalLinkClick, `li-${i}-${idx}`)}
            </li>
          ))}
        </ul>
      );
      i = j;
      continue;
    }

    // Ordered list
    if (/^\d+\.\s+/.test(trimmed)) {
      const items: string[] = [];
      let j = i;
      while (j < lines.length && /^\d+\.\s+/.test(lines[j].trim())) {
        items.push(lines[j].trim().replace(/^\d+\.\s+/, ''));
        j += 1;
      }
      blocks.push(
        <ol key={`ol-${i}`} className="my-4 space-y-2.5 pl-5 list-decimal marker:text-[#1D4ED8] marker:font-medium text-[15.5px] leading-[1.7] text-[#344054]">
          {items.map((item, idx) => (
            <li key={`oli-${i}-${idx}`} className="pl-1">
              {renderInline(item, onInternalLinkClick, `oli-${i}-${idx}`)}
            </li>
          ))}
        </ol>
      );
      i = j;
      continue;
    }

    // Paragraph (collect consecutive plain lines)
    const paraLines: string[] = [];
    let j = i;
    while (
      j < lines.length &&
      lines[j].trim().length > 0 &&
      !lines[j].trim().startsWith('#') &&
      !/^[-*]\s+/.test(lines[j].trim()) &&
      !/^\d+\.\s+/.test(lines[j].trim()) &&
      !lines[j].trim().startsWith('|')
    ) {
      paraLines.push(lines[j].trim());
      j += 1;
    }

    blocks.push(
      <p key={`p-${i}`} className="my-4 text-[15.5px] leading-[1.72] text-[#344054]">
        {renderInline(paraLines.join(' '), onInternalLinkClick, `p-${i}`)}
      </p>
    );
    i = j;
  }

  return <div className="max-w-[74ch]">{blocks}</div>;
}
