import React from 'react';
import { ArrowLeftRight, Check, Network, Plus, X } from 'lucide-react';
import { CATEGORY_META } from '../data/mockData';
import { ProjectTemplate, StepCategory, WorkflowTargetItem } from '../types/workflow';
import { HelpTip } from './HelpTip';

interface PaletteSidebarProps {
  selectedTemplate: ProjectTemplate | null;
  onOpenTemplatePicker: () => void;
  onClearTemplate: () => void;
  appliesTo: WorkflowTargetItem[];
  onToggleAppliesTo: (item: WorkflowTargetItem) => void;
  onAddStep: (category: StepCategory) => void;
  onLoadQuickTemplate: (templateKey: 'universal' | 'hvac' | 'hospital') => void;
  onClearBoard: () => void;
}

const STEP_CATEGORIES: StepCategory[] = ['Initial', 'Active', 'Paused', 'Done', 'Cancelled'];
const TARGET_ITEMS: WorkflowTargetItem[] = ['Projects', 'Tasks', 'Layouts', 'Pages'];

export const PaletteSidebar: React.FC<PaletteSidebarProps> = ({
  selectedTemplate,
  onOpenTemplatePicker,
  onClearTemplate,
  appliesTo,
  onToggleAppliesTo,
  onAddStep,
  onLoadQuickTemplate,
  onClearBoard,
}) => {
  const handleDragStart = (e: React.DragEvent, category: StepCategory) => {
    e.dataTransfer.setData('application/workflow-step-category', category);
    e.dataTransfer.effectAllowed = 'copy';
  };

  return (
    <aside className="flex w-[212px] shrink-0 flex-col border-r border-[#E5E7EB] bg-white px-4 py-4 select-none overflow-y-auto z-10">
      {/* ADD STEP */}
      <div>
        <div className="flex items-center gap-1.5 text-[10.5px] font-semibold uppercase tracking-[0.04em] text-[#4B5563]">
          <span>ADD STEP</span>
          <HelpTip
            title="Workflow Steps"
            description="Drag or click a step type to add a new state node onto the workflow canvas."
            docPath="builder#steps"
          />
        </div>
        <p className="mt-1 text-[11px] text-[#9CA3AF]">
          Drag nodes onto canvas or click to add
        </p>

        <div className="mt-3 flex flex-col gap-2">
          {STEP_CATEGORIES.map((category) => {
            const meta = CATEGORY_META[category];
            return (
              <button
                key={category}
                type="button"
                draggable
                onDragStart={(e) => handleDragStart(e, category)}
                onClick={() => onAddStep(category)}
                className="flex w-full items-center gap-2.5 rounded-md border border-[#E5E7EB] bg-[#F9FAFB] px-3 py-2 text-left text-[12.5px] font-medium text-[#111827] hover:border-[#D1D5DB] hover:bg-[#F3F4F6] active:scale-[0.99] transition-all cursor-grab active:cursor-grabbing"
              >
                <span
                  className="h-2.5 w-2.5 rounded-full shrink-0"
                  style={{ backgroundColor: meta.dotColor }}
                />
                <span>{meta.paletteLabel}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Divider */}
      <div className="my-5 border-t border-[#F3F4F6]" />

      {/* APPLIES TO */}
      <div>
        <div className="flex items-center gap-1.5 text-[10.5px] font-semibold uppercase tracking-[0.04em] text-[#4B5563]">
          <span>APPLIES TO</span>
          <HelpTip
            title="Workflow Scope"
            description="Choose which PrimeAgile item types (Projects, Tasks, Layouts, or Pages) can use this workflow."
            docPath="builder#applies-to"
          />
        </div>
        <div className="mt-2.5 grid grid-cols-2 gap-1.5">
          {TARGET_ITEMS.map((item) => {
            const checked = appliesTo.includes(item);
            return (
              <button
                key={item}
                type="button"
                onClick={() => onToggleAppliesTo(item)}
                className={`flex items-center gap-2 rounded-md border px-2 py-1.5 text-left text-[11.5px] font-medium transition-colors ${
                  checked
                    ? 'border-[#7DD3FC] bg-[#F0F9FF] text-[#0369A1]'
                    : 'border-[#E5E7EB] bg-[#F9FAFB] text-[#4B5563] hover:border-[#D1D5DB] hover:bg-[#F3F4F6]'
                }`}
              >
                <span
                  className={`flex h-3.5 w-3.5 shrink-0 items-center justify-center rounded border transition-colors ${
                    checked
                      ? 'border-[#0284C7] bg-[#0284C7] text-white'
                      : 'border-[#CBD5E1] bg-white'
                  }`}
                >
                  {checked && <Check className="h-2.5 w-2.5" strokeWidth={3} />}
                </span>
                <span className="truncate">{item}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Divider */}
      <div className="my-5 border-t border-[#F3F4F6]" />

      {/* PROJECT TEMPLATE */}
      <div>
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-1.5 text-[10.5px] font-semibold uppercase tracking-[0.04em] text-[#4B5563]">
            <span>PROJECT TEMPLATE</span>
            <HelpTip
              title="Project Template"
              description="Links this workflow to a PrimeAgile project template so states can dynamically pull mandatory template tasks."
              docPath="project-templates"
            />
          </div>
          {selectedTemplate && (
            <span className="text-[10px] font-medium text-[#9CA3AF]">
              {selectedTemplate.tasks.length} tasks
            </span>
          )}
        </div>

        {selectedTemplate ? (
          <div className="group relative mt-2.5">
            <button
              type="button"
              onClick={onOpenTemplatePicker}
              title={`Active project template: ${selectedTemplate.name}. Click to change.`}
              className="flex w-full items-center gap-2 rounded-md border border-[#E5E7EB] bg-[#F9FAFB] px-2.5 py-2 text-left text-[12px] font-medium text-[#111827] transition-all group-hover:border-[#7DD3FC] group-hover:bg-[#F0F9FF]"
            >
              <Network className="h-4 w-4 shrink-0 text-[#4B5563] group-hover:text-[#0284C7] transition-colors" />
              <span className="truncate pr-1">{selectedTemplate.shortName}</span>
            </button>

            {/* Hover overlay action bar to change or clear template */}
            <div className="pointer-events-none absolute inset-0 flex items-center justify-between rounded-md bg-[#0F172A]/82 px-2.5 opacity-0 transition-opacity duration-150 group-hover:pointer-events-auto group-hover:opacity-100">
              <button
                type="button"
                onClick={onOpenTemplatePicker}
                className="inline-flex items-center gap-1.5 text-[11.5px] font-semibold text-white hover:text-[#7DD3FC] transition-colors"
              >
                <ArrowLeftRight className="h-3.5 w-3.5" />
                <span>Change template</span>
              </button>
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  onClearTemplate();
                }}
                title="Remove project template"
                className="flex h-5 w-5 items-center justify-center rounded bg-white/15 text-white hover:bg-red-500 transition-colors"
              >
                <X className="h-3 w-3" />
              </button>
            </div>
          </div>
        ) : (
          <button
            type="button"
            onClick={onOpenTemplatePicker}
            className="mt-2.5 flex w-full items-center justify-center gap-1.5 rounded-md border border-dashed border-[#93C5FD] bg-[#F0F9FF]/60 px-2.5 py-2.5 text-[12px] font-medium text-[#0284C7] hover:border-[#0284C7] hover:bg-[#E0F2FE]/70 transition-colors"
          >
            <Plus className="h-3.5 w-3.5 shrink-0" />
            <span>Click to select template</span>
          </button>
        )}
      </div>

      {/* Divider */}
      <div className="my-5 border-t border-[#F3F4F6]" />

      {/* QUICK TEMPLATES */}
      <div>
        <div className="flex items-center gap-1.5 text-[10.5px] font-semibold uppercase tracking-[0.04em] text-[#4B5563]">
          <span>QUICK TEMPLATES</span>
          <HelpTip
            title="Quick Workflow Presets"
            description="Load a starter graph of workflow states and transitions to customize for your team."
            docPath="builder#quick-templates"
          />
        </div>
        <div className="mt-2.5 flex flex-col gap-2 text-[12px]">
          <button
            type="button"
            onClick={() => onLoadQuickTemplate('universal')}
            className="text-left font-medium text-[#4F46E5] hover:underline"
          >
            Universal Workflow (7 states)
          </button>
          <button
            type="button"
            onClick={() => onLoadQuickTemplate('hvac')}
            className="text-left text-[#374151] hover:text-[#111827] hover:underline"
          >
            HVAC Service Order (7 states)
          </button>
          <button
            type="button"
            onClick={() => onLoadQuickTemplate('hospital')}
            className="text-left text-[#374151] hover:text-[#111827] hover:underline"
          >
            Hospital Pathway (6 states)
          </button>
        </div>

        <button
          type="button"
          onClick={onClearBoard}
          className="mt-4 text-left text-[12px] font-medium text-[#DC2626] hover:text-[#B91C1C] hover:underline"
        >
          Clear entire board
        </button>
      </div>
    </aside>
  );
};
