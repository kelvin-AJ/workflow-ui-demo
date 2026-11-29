import React, { useMemo, useState } from 'react';
import { Check, CheckSquare, Search, Trash2, X } from 'lucide-react';
import { ProjectTemplate } from '../types/workflow';

interface ProjectTemplateModalProps {
  templates: ProjectTemplate[];
  selectedTemplateId: string | null;
  onSelectTemplate: (template: ProjectTemplate) => void;
  onClearTemplate: () => void;
  onClose: () => void;
}

export const ProjectTemplateModal: React.FC<ProjectTemplateModalProps> = ({
  templates,
  selectedTemplateId,
  onSelectTemplate,
  onClearTemplate,
  onClose,
}) => {
  const [search, setSearch] = useState('');
  const [hoveredOrFocusedId, setHoveredOrFocusedId] = useState<string>(
    selectedTemplateId ?? templates[0]?.id ?? ''
  );

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return templates;
    return templates.filter(
      (t) =>
        t.name.toLowerCase().includes(q) ||
        t.shortName.toLowerCase().includes(q) ||
        t.category.toLowerCase().includes(q)
    );
  }, [templates, search]);

  const previewTemplate =
    templates.find((t) => t.id === hoveredOrFocusedId) ?? filtered[0] ?? templates[0];

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/30 backdrop-blur-[1px] p-4"
      onClick={onClose}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="flex h-[560px] max-h-[88vh] w-[860px] max-w-[96vw] flex-col overflow-hidden rounded-xl border border-[#E5E7EB] bg-white shadow-2xl"
      >
        {/* Top Header */}
        <div className="flex items-start justify-between border-b border-[#E5E7EB] px-6 py-4">
          <div>
            <h2 className="text-[17px] font-bold text-[#111827]">
              Select Project Template
            </h2>
            <p className="mt-0.5 text-[12px] text-[#6B7280]">
              Link a project template to this workflow so each state can pull mandatory tasks
              dynamically and auto-transition on completion.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-md p-1.5 text-[#6B7280] hover:bg-[#F3F4F6] hover:text-[#111827] transition-colors"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Search Bar */}
        <div className="border-b border-[#E5E7EB] bg-[#F9FAFB] px-6 py-3 flex items-center justify-between gap-3">
          <div className="relative flex-1 max-w-md">
            <Search className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-[#9CA3AF]" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search all available templates..."
              className="w-full rounded-md border border-[#E5E7EB] bg-white py-1.5 pl-8 pr-3 text-[12.5px] text-[#111827] placeholder-[#9CA3AF] focus:border-[#0284C7] focus:outline-none"
            />
          </div>
          <span className="text-[11.5px] text-[#6B7280]">
            {filtered.length} available templates
          </span>
        </div>

        {/* Main Body: Table on left, Task Preview on right */}
        <div className="flex flex-1 min-h-0">
          {/* Left: All Available Templates table */}
          <div className="flex flex-1 flex-col min-w-0 border-r border-[#E5E7EB]">
            <div className="bg-[#0B84C6] px-4 py-2 text-[11px] font-bold uppercase tracking-[0.04em] text-white">
              TEMPLATE NAME
            </div>
            <div className="flex-1 overflow-y-auto divide-y divide-[#F3F4F6]">
              {filtered.map((tpl) => {
                const isSelected = tpl.id === selectedTemplateId;
                const isPreviewed = previewTemplate?.id === tpl.id;
                return (
                  <button
                    key={tpl.id}
                    type="button"
                    onMouseEnter={() => setHoveredOrFocusedId(tpl.id)}
                    onFocus={() => setHoveredOrFocusedId(tpl.id)}
                    onClick={() => onSelectTemplate(tpl)}
                    className={`flex w-full items-center justify-between gap-3 px-4 py-2.5 text-left transition-colors ${
                      isSelected
                        ? 'bg-[#E0F2FE]/70'
                        : isPreviewed
                        ? 'bg-[#F8FAFC]'
                        : 'hover:bg-[#F9FAFB]'
                    }`}
                  >
                    <div className="min-w-0">
                      <div className="truncate text-[12.5px] font-medium text-[#0284C7] hover:underline">
                        {tpl.name}
                      </div>
                      <div className="mt-0.5 text-[10.5px] text-[#6B7280]">
                        {tpl.category} · {tpl.tasks.length} tasks
                      </div>
                    </div>
                    {isSelected && (
                      <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-[#0284C7] px-2 py-0.5 text-[10px] font-semibold text-white">
                        <Check className="h-3 w-3" />
                        Active
                      </span>
                    )}
                  </button>
                );
              })}

              {filtered.length === 0 && (
                <div className="px-4 py-10 text-center text-[12px] text-[#9CA3AF]">
                  No project templates match "{search}"
                </div>
              )}
            </div>
          </div>

          {/* Right: Preview of template tasks */}
          <div className="hidden sm:flex w-[310px] shrink-0 flex-col bg-[#F9FAFB]/70">
            <div className="border-b border-[#E5E7EB] px-4 py-3">
              <div className="text-[10px] font-semibold uppercase tracking-[0.05em] text-[#6B7280]">
                TEMPLATE TASKS PREVIEW
              </div>
              <div className="mt-1 text-[13px] font-bold text-[#111827] leading-snug">
                {previewTemplate?.shortName ?? 'Select a template'}
              </div>
              <p className="mt-0.5 text-[11px] text-[#6B7280]">
                Available to assign as mandatory tasks on workflow states.
              </p>
            </div>

            <div className="flex-1 overflow-y-auto px-4 py-3 space-y-2">
              {previewTemplate?.tasks.map((task) => (
                <div
                  key={task.id}
                  className="flex items-start gap-2 rounded-md border border-[#E5E7EB] bg-white px-2.5 py-2"
                >
                  <CheckSquare className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#0284C7]" />
                  <div className="min-w-0">
                    <div className="text-[11.5px] font-medium text-[#1F2937] leading-snug">
                      {task.title}
                    </div>
                    {task.phase && (
                      <div className="mt-0.5 text-[10px] text-[#9CA3AF]">{task.phase}</div>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="flex items-center justify-between border-t border-[#E5E7EB] bg-white px-6 py-3">
          <div>
            {selectedTemplateId && (
              <button
                type="button"
                onClick={onClearTemplate}
                className="inline-flex items-center gap-1.5 rounded-md border border-[#FCA5A5] bg-white px-3 py-1.5 text-[12px] font-medium text-[#DC2626] hover:bg-[#FEF2F2] transition-colors"
              >
                <Trash2 className="h-3.5 w-3.5" />
                <span>Unlink template</span>
              </button>
            )}
          </div>
          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={onClose}
              className="rounded-md border border-[#E5E7EB] bg-white px-4 py-1.5 text-[12px] font-medium text-[#374151] hover:bg-[#F9FAFB] transition-colors"
            >
              Cancel
            </button>
            {previewTemplate && (
              <button
                type="button"
                onClick={() => onSelectTemplate(previewTemplate)}
                className="rounded-md bg-[#0EA5E9] px-4 py-1.5 text-[12px] font-semibold text-white hover:bg-[#0284C7] transition-colors shadow-xs"
              >
                Use "{previewTemplate.shortName}"
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
