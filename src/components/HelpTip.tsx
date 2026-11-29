import React from 'react';
import { ExternalLink, HelpCircle } from 'lucide-react';

interface HelpTipProps {
  title: string;
  description: string;
  docPath?: string;
  align?: 'left' | 'right' | 'center';
}

const DOCS_BASE_URL = 'https://docs.primeagile.com/workflows';

export const HelpTip: React.FC<HelpTipProps> = ({
  title,
  description,
  docPath = '',
  align = 'left',
}) => {
  const href = docPath ? `${DOCS_BASE_URL}/${docPath}` : DOCS_BASE_URL;

  const positionClass =
    align === 'right'
      ? 'right-0'
      : align === 'center'
      ? 'left-1/2 -translate-x-1/2'
      : 'left-0';

  return (
    <span className="group/tip relative inline-flex items-center align-middle">
      <a
        href={href}
        target="_blank"
        rel="noopener noreferrer"
        onClick={(e) => e.stopPropagation()}
        aria-label={`Learn more about ${title}`}
        className="inline-flex h-3.5 w-3.5 items-center justify-center rounded-full text-[#9CA3AF] hover:text-[#0284C7] focus:text-[#0284C7] focus:outline-none transition-colors"
      >
        <HelpCircle className="h-3.5 w-3.5" strokeWidth={2} />
      </a>

      {/* Hover Tooltip */}
      <span
        role="tooltip"
        className={`pointer-events-none absolute bottom-full mb-2 ${positionClass} z-50 w-56 rounded-lg border border-[#1E293B] bg-[#0F172A] px-3 py-2 text-left text-[11px] font-normal normal-case tracking-normal text-[#E2E8F0] opacity-0 shadow-xl transition-opacity duration-150 group-hover/tip:opacity-100`}
      >
        <span className="block font-semibold text-white">{title}</span>
        <span className="mt-0.5 block leading-relaxed text-[#CBD5E1]">{description}</span>
        <span className="mt-1.5 inline-flex items-center gap-1 text-[10px] font-medium text-[#38BDF8]">
          <span>Click to view documentation</span>
          <ExternalLink className="h-2.5 w-2.5" />
        </span>
      </span>
    </span>
  );
};
