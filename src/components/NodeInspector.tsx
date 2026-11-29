import React, { useEffect, useRef, useState } from 'react';
import {
  Bell,
  Check,
  ChevronDown,
  Clock,
  Layers,
  Link2,
  Loader2,
  Mail,
  MessageSquare,
  Pencil,
  Plus,
  Save,
  Search,
  Trash2,
  X,
  Zap,
} from 'lucide-react';
import {
  AUTOMATED_ACTIONS,
  AVAILABLE_ROLES,
  AVAILABLE_USERS,
  CATEGORY_META,
} from '../data/mockData';
import { searchTemplateTasksApi } from '../services/taskSearchApi';
import { HelpTip } from './HelpTip';
import {
  NoticeConfig,
  ProjectTemplate,
  ProjectTemplateTask,
  StepCategory,
  WorkflowNode,
} from '../types/workflow';
import { NoticeEditorPanel } from './NoticeEditorPanel';

export type InspectorTab = 'details' | 'notices';

interface NodeInspectorProps {
  node: WorkflowNode;
  allNodes: WorkflowNode[];
  selectedTemplate: ProjectTemplate | null;
  onOpenTemplatePicker: () => void;
  activeTab: InspectorTab;
  onChangeTab: (tab: InspectorTab) => void;
  editingNotice: { mode: 'new' | 'edit'; draft: NoticeConfig } | null;
  onStartNewNotice: () => void;
  onStartEditNotice: (notice: NoticeConfig) => void;
  onChangeNoticeDraft: (draft: NoticeConfig) => void;
  onCancelNoticeEdit: () => void;
  onSaveNoticeEdit: () => void;
  onOpenRecipientPicker: () => void;
  onToggleNoticeEnabled: (noticeId: string) => void;
  onUpdateNode: (updated: WorkflowNode) => void;
  onToggleTaskCompletion: (nodeId: string, taskId: string) => void;
  onDeleteNode: (nodeId: string) => void;
  onSaveChanges: () => void;
  onCancelChanges: () => void;
}

const CATEGORIES: StepCategory[] = ['Initial', 'Active', 'Paused', 'Done', 'Cancelled'];

export const NodeInspector: React.FC<NodeInspectorProps> = ({
  node,
  allNodes,
  selectedTemplate,
  onOpenTemplatePicker,
  activeTab,
  onChangeTab,
  editingNotice,
  onStartNewNotice,
  onStartEditNotice,
  onChangeNoticeDraft,
  onCancelNoticeEdit,
  onSaveNoticeEdit,
  onOpenRecipientPicker,
  onToggleNoticeEnabled,
  onUpdateNode,
  onToggleTaskCompletion,
  onDeleteNode,
  onSaveChanges,
  onCancelChanges,
}) => {
  const [newTaskText, setNewTaskText] = useState('');
  const [categoryMenuOpen, setCategoryMenuOpen] = useState(false);

  // Searchable task combobox state (debounced API search)
  const [taskSearchQuery, setTaskSearchQuery] = useState('');
  const [taskDropdownOpen, setTaskDropdownOpen] = useState(false);
  const [taskSearchResults, setTaskSearchResults] = useState<ProjectTemplateTask[]>([]);
  const [taskSearchLoading, setTaskSearchLoading] = useState(false);
  const [highlightedIdx, setHighlightedIdx] = useState(0);
  const searchReqIdRef = useRef(0);
  const comboboxRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setNewTaskText('');
    setCategoryMenuOpen(false);
    setTaskSearchQuery('');
    setTaskDropdownOpen(false);
    setHighlightedIdx(0);
  }, [node.id]);

  // Close combobox when clicking outside
  useEffect(() => {
    if (!taskDropdownOpen) return;
    const handleOutsideClick = (e: MouseEvent) => {
      if (comboboxRef.current && !comboboxRef.current.contains(e.target as Node)) {
        setTaskDropdownOpen(false);
      }
    };
    document.addEventListener('mousedown', handleOutsideClick);
    return () => document.removeEventListener('mousedown', handleOutsideClick);
  }, [taskDropdownOpen]);

  // Debounced search API call whenever query, dropdown open state, template, or existing tasks change
  useEffect(() => {
    if (!taskDropdownOpen || !selectedTemplate) return;

    const reqId = ++searchReqIdRef.current;
    setTaskSearchLoading(true);

    const timer = window.setTimeout(async () => {
      const excludeIds = node.mandatoryTasks.map((t) => t.id);
      const results = await searchTemplateTasksApi(
        selectedTemplate,
        taskSearchQuery,
        excludeIds
      );
      if (reqId === searchReqIdRef.current) {
        setTaskSearchResults(results);
        setHighlightedIdx(0);
        setTaskSearchLoading(false);
      }
    }, 180);

    return () => window.clearTimeout(timer);
  }, [taskSearchQuery, taskDropdownOpen, selectedTemplate, node.mandatoryTasks]);

  // If currently creating or editing a notice, show Screen 3 ({id}-2.png)
  if (editingNotice) {
    const shortSubtitle = node.transitionSubtitle
      ? node.transitionSubtitle.replace(/\s*\([^)]*\)/g, '')
      : `Page Planning to ${node.label} · Complete`;
    return (
      <aside className="flex w-[364px] shrink-0 flex-col border-l border-[#E5E7EB] bg-white z-20">
        <NoticeEditorPanel
          mode={editingNotice.mode}
          subtitle={shortSubtitle}
          draft={editingNotice.draft}
          onChangeDraft={onChangeNoticeDraft}
          onOpenRecipientPicker={onOpenRecipientPicker}
          onCancel={onCancelNoticeEdit}
          onSave={onSaveNoticeEdit}
        />
      </aside>
    );
  }

  const handleAddCustomTask = () => {
    const trimmed = newTaskText.trim();
    if (!trimmed) return;
    onUpdateNode({
      ...node,
      mandatoryTasks: [
        ...node.mandatoryTasks,
        { id: `custom-${Date.now()}`, title: trimmed, completed: false },
      ],
    });
    setNewTaskText('');
  };

  const handleAddTemplateTask = (tplTask: ProjectTemplateTask) => {
    if (!selectedTemplate) return;
    if (node.mandatoryTasks.some((t) => t.id === tplTask.id || t.title === tplTask.title)) {
      setTaskDropdownOpen(false);
      return;
    }
    onUpdateNode({
      ...node,
      mandatoryTasks: [
        ...node.mandatoryTasks,
        {
          id: tplTask.id,
          title: tplTask.title,
          fromTemplateId: selectedTemplate.id,
          completed: false,
        },
      ],
    });
    setTaskSearchQuery('');
    setTaskDropdownOpen(false);
  };

  const handleAddCustomFromSearch = (title: string) => {
    const trimmed = title.trim();
    if (!trimmed) return;
    onUpdateNode({
      ...node,
      mandatoryTasks: [
        ...node.mandatoryTasks,
        { id: `custom-${Date.now()}`, title: trimmed, completed: false },
      ],
    });
    setTaskSearchQuery('');
    setTaskDropdownOpen(false);
  };

  const handleRemoveTask = (taskId: string) => {
    onUpdateNode({
      ...node,
      mandatoryTasks: node.mandatoryTasks.filter((t) => t.id !== taskId),
    });
  };

  const trimmedQuery = taskSearchQuery.trim();
  const hasExactMatch = taskSearchResults.some(
    (t) => t.title.toLowerCase() === trimmedQuery.toLowerCase()
  );
  const showCustomCreateOption = Boolean(trimmedQuery) && !hasExactMatch && !taskSearchLoading;

  const otherNodes = allNodes.filter((n) => n.id !== node.id);
  const categoryMeta = CATEGORY_META[node.category];

  return (
    <aside className="flex w-[364px] shrink-0 flex-col border-l border-[#E5E7EB] bg-white z-20">
      {/* Header */}
      <div className="px-5 pt-4">
        <h2 className="text-[15px] font-bold text-[#111827] tracking-[-0.01em]">
          Node Configuration - #{node.slotNumber}
        </h2>
        {activeTab === 'notices' && (
          <p className="mt-1 text-[11.5px] leading-snug text-[#6B7280]">
            {node.transitionSubtitle ||
              `Page Planning (Content Writer) to ${node.label} (${node.assignedRole}) · Complete`}
          </p>
        )}

        {/* Tabs */}
        <div className="mt-3 flex items-center gap-5 border-b border-[#E5E7EB]">
          <button
            type="button"
            onClick={() => onChangeTab('details')}
            className={`relative pb-2 text-[12px] font-medium transition-colors ${
              activeTab === 'details'
                ? 'text-[#0284C7]'
                : 'text-[#6B7280] hover:text-[#111827]'
            }`}
          >
            Details
            {activeTab === 'details' && (
              <span className="absolute bottom-0 left-0 right-0 h-[2px] rounded-full bg-[#0284C7]" />
            )}
          </button>

          <button
            type="button"
            onClick={() => onChangeTab('notices')}
            className={`relative flex items-center gap-1.5 pb-2 text-[12px] font-medium transition-colors ${
              activeTab === 'notices'
                ? 'text-[#0284C7]'
                : 'text-[#6B7280] hover:text-[#111827]'
            }`}
          >
            <span>Notices</span>
            <span
              className={`inline-flex h-4 min-w-[16px] items-center justify-center rounded-full px-1 text-[10px] font-semibold ${
                activeTab === 'notices'
                  ? 'bg-[#E0F2FE] text-[#0284C7]'
                  : 'bg-[#F3F4F6] text-[#4B5563]'
              }`}
            >
              {node.notices.length}
            </span>
            {activeTab === 'notices' && (
              <span className="absolute bottom-0 left-0 right-0 h-[2px] rounded-full bg-[#0284C7]" />
            )}
          </button>
        </div>
      </div>

      {/* Scrollable Body */}
      <div className="flex-1 overflow-y-auto px-5 py-4">
        {activeTab === 'details' ? (
          <div className="space-y-4">
            {/* LABEL */}
            <div>
              <label className="flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-[0.04em] text-[#6B7280]">
                <span>LABEL</span>
                <HelpTip
                  title="State Label"
                  description="Short name shown on the workflow canvas card and in transition selectors."
                  docPath="states#label"
                />
              </label>
              <input
                type="text"
                value={node.label}
                onChange={(e) => onUpdateNode({ ...node, label: e.target.value })}
                className="mt-1.5 w-full rounded-md border border-[#E5E7EB] bg-[#F9FAFB]/80 px-3 py-2 text-[12.5px] text-[#111827] focus:border-[#0EA5E9] focus:bg-white focus:outline-none"
              />
            </div>

            {/* CATEGORY */}
            <div className="relative">
              <label className="flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-[0.04em] text-[#6B7280]">
                <span>CATEGORY</span>
                <HelpTip
                  title="State Category"
                  description="Defines the lifecycle type of this step (Initial, Active, Paused, Done, or Cancelled) used for reporting and SLA timers."
                  docPath="states#category"
                />
              </label>
              <button
                type="button"
                onClick={() => setCategoryMenuOpen((o) => !o)}
                className="mt-1.5 flex w-full items-center justify-between rounded-md border border-[#E5E7EB] bg-[#F9FAFB]/80 px-3 py-2 text-[12.5px] text-[#111827] hover:border-[#D1D5DB] focus:border-[#0EA5E9] focus:outline-none"
              >
                <span className="flex items-center gap-2">
                  <span
                    className="h-2.5 w-2.5 rounded-full"
                    style={{ backgroundColor: categoryMeta.dotColor }}
                  />
                  <span>{node.category}</span>
                </span>
                <ChevronDown className="h-4 w-4 text-[#6B7280]" />
              </button>

              {categoryMenuOpen && (
                <div className="absolute left-0 right-0 top-full mt-1 z-30 rounded-md border border-[#E5E7EB] bg-white py-1 shadow-lg">
                  {CATEGORIES.map((cat) => (
                    <button
                      key={cat}
                      type="button"
                      onClick={() => {
                        onUpdateNode({ ...node, category: cat });
                        setCategoryMenuOpen(false);
                      }}
                      className="flex w-full items-center gap-2 px-3 py-1.5 text-left text-[12.5px] text-[#111827] hover:bg-[#F3F4F6]"
                    >
                      <span
                        className="h-2.5 w-2.5 rounded-full"
                        style={{ backgroundColor: CATEGORY_META[cat].dotColor }}
                      />
                      <span>{cat}</span>
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* DESCRIPTION */}
            <div>
              <label className="flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-[0.04em] text-[#6B7280]">
                <span>DESCRIPTION</span>
                <HelpTip
                  title="State Description"
                  description="Guidance shown to team members explaining what work happens while an item is in this state."
                  docPath="states#description"
                />
              </label>
              <textarea
                rows={3}
                value={node.description}
                onChange={(e) => onUpdateNode({ ...node, description: e.target.value })}
                className="mt-1.5 w-full resize-none rounded-md border border-[#E5E7EB] bg-[#F9FAFB]/80 px-3 py-2 text-[12.5px] leading-relaxed text-[#374151] focus:border-[#0EA5E9] focus:bg-white focus:outline-none"
              />
            </div>

            {/* ASSIGNED ROLE & ASSIGNED USER (separate fields) */}
            <div className="grid grid-cols-2 gap-2.5">
              <div>
                <label className="flex items-center gap-1 text-[10px] font-semibold uppercase tracking-[0.04em] text-[#6B7280]">
                  <span>ASSIGNED ROLE</span>
                  <HelpTip
                    title="Assigned Role"
                    description="Team role responsible for items entering this step. Anyone in this role can claim or act on the item."
                    docPath="states#assigned-role"
                  />
                </label>
                <div className="relative mt-1.5">
                  <select
                    value={node.assignedRole}
                    onChange={(e) =>
                      onUpdateNode({
                        ...node,
                        assignedRole: e.target.value,
                        badgeRole: e.target.value === 'All' ? node.badgeRole : e.target.value,
                      })
                    }
                    className="w-full appearance-none truncate rounded-md border border-[#E5E7EB] bg-[#F9FAFB]/80 py-2 pl-2.5 pr-7 text-[12px] text-[#111827] focus:border-[#0EA5E9] focus:bg-white focus:outline-none"
                  >
                    {AVAILABLE_ROLES.map((role) => (
                      <option key={role} value={role}>
                        {role}
                      </option>
                    ))}
                  </select>
                  <ChevronDown className="pointer-events-none absolute right-2 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-[#6B7280]" />
                </div>
              </div>

              <div>
                <label className="flex items-center gap-1 text-[10px] font-semibold uppercase tracking-[0.04em] text-[#6B7280]">
                  <span>ASSIGNED USER</span>
                  <HelpTip
                    title="Assigned User"
                    description="Optional specific person automatically assigned whenever a project item enters this workflow state."
                    docPath="states#assigned-user"
                    align="right"
                  />
                </label>
                <div className="relative mt-1.5">
                  <select
                    value={node.assignedUser || 'Unassigned'}
                    onChange={(e) =>
                      onUpdateNode({
                        ...node,
                        assignedUser: e.target.value,
                      })
                    }
                    className="w-full appearance-none truncate rounded-md border border-[#E5E7EB] bg-[#F9FAFB]/80 py-2 pl-2.5 pr-7 text-[12px] text-[#111827] focus:border-[#0EA5E9] focus:bg-white focus:outline-none"
                  >
                    {AVAILABLE_USERS.map((user) => (
                      <option key={user} value={user}>
                        {user}
                      </option>
                    ))}
                  </select>
                  <ChevronDown className="pointer-events-none absolute right-2 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-[#6B7280]" />
                </div>
              </div>
            </div>

            {/* SLA Expiration */}
            <div>
              <label className="flex items-center gap-1.5 text-[11px] font-semibold text-[#374151]">
                <span>SLA Expiration</span>
                <HelpTip
                  title="SLA Expiration"
                  description="Target time limit for completing this step (e.g., 10m, 2h, 3d). Used to trigger before/after expiry notices."
                  docPath="states#sla-expiration"
                />
              </label>
              <div className="relative mt-1.5">
                <input
                  type="text"
                  value={node.slaExpiration}
                  onChange={(e) => onUpdateNode({ ...node, slaExpiration: e.target.value })}
                  className="w-full rounded-md border border-[#E5E7EB] bg-[#F9FAFB]/80 py-2 pl-3 pr-9 text-[12.5px] text-[#111827] focus:border-[#0EA5E9] focus:bg-white focus:outline-none"
                />
                <Clock className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 h-4 w-4 text-[#9CA3AF]" />
              </div>
            </div>

            {/* Automated Actions */}
            <div>
              <label className="flex items-center gap-1.5 text-[11px] font-semibold text-[#374151]">
                <span>Automated Actions</span>
                <HelpTip
                  title="Automated Actions"
                  description="System action executed automatically when an item enters or completes this workflow state."
                  docPath="states#automated-actions"
                />
              </label>
              <div className="relative mt-1.5">
                <select
                  value={node.automatedActions}
                  onChange={(e) => onUpdateNode({ ...node, automatedActions: e.target.value })}
                  className="w-full appearance-none rounded-md border border-[#E5E7EB] bg-[#F9FAFB]/80 py-2 pl-3 pr-8 text-[12.5px] text-[#111827] focus:border-[#0EA5E9] focus:bg-white focus:outline-none"
                >
                  {AUTOMATED_ACTIONS.map((action) => (
                    <option key={action} value={action}>
                      {action}
                    </option>
                  ))}
                </select>
                <ChevronDown className="pointer-events-none absolute right-2.5 top-1/2 -translate-y-1/2 h-4 w-4 text-[#6B7280]" />
              </div>
            </div>

            {/* Divider */}
            <div className="border-t border-[#F3F4F6] pt-3" />

            {/* MANDATORY TASKS FOR WORKFLOW STATE */}
            <div>
              <div className="flex items-center justify-between gap-2">
                <label className="flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-[0.04em] text-[#4B5563]">
                  <span>MANDATORY TASKS FOR WORKFLOW</span>
                  <HelpTip
                    title="Mandatory Tasks"
                    description="Tasks pulled from the linked Project Template that must be completed before this state can advance."
                    docPath="states#mandatory-tasks"
                  />
                </label>
                {selectedTemplate && (
                  <span
                    title={selectedTemplate.name}
                    className="inline-flex items-center gap-1 rounded bg-[#F0F9FF] px-1.5 py-0.5 text-[9.5px] font-semibold text-[#0284C7] max-w-[130px] truncate"
                  >
                    <Layers className="h-2.5 w-2.5 shrink-0" />
                    <span className="truncate">{selectedTemplate.shortName}</span>
                  </span>
                )}
              </div>

              {/* Active task list */}
              <div className="mt-2 space-y-2">
                {node.mandatoryTasks.map((task) => {
                  const isFromTemplate = Boolean(task.fromTemplateId);
                  return (
                    <div
                      key={task.id}
                      className={`flex items-center justify-between gap-2 rounded-md border px-2.5 py-2 text-[12px] transition-colors ${
                        task.completed
                          ? 'border-emerald-200 bg-emerald-50/60 text-[#065F46]'
                          : 'border-[#E5E7EB] bg-[#F9FAFB]/80 text-[#374151]'
                      }`}
                    >
                      <button
                        type="button"
                        onClick={() => onToggleTaskCompletion(node.id, task.id)}
                        title="Toggle completion to test auto-transition"
                        className="flex items-center gap-2 min-w-0 text-left flex-1"
                      >
                        <span
                          className={`flex h-4 w-4 shrink-0 items-center justify-center rounded border transition-colors ${
                            task.completed
                              ? 'border-emerald-600 bg-emerald-600 text-white'
                              : 'border-[#CBD5E1] bg-white hover:border-[#0284C7]'
                          }`}
                        >
                          {task.completed && <Check className="h-3 w-3" strokeWidth={3} />}
                        </span>
                        <span
                          className={`truncate ${
                            task.completed ? 'line-through opacity-75' : ''
                          }`}
                        >
                          {task.title}
                        </span>
                      </button>

                      <div className="flex items-center gap-1.5 shrink-0">
                        {isFromTemplate && (
                          <span className="rounded bg-[#E0F2FE] px-1.5 py-0.5 text-[9.5px] font-medium text-[#0369A1]">
                            Template
                          </span>
                        )}
                        <button
                          type="button"
                          onClick={() => handleRemoveTask(task.id)}
                          title="Remove task"
                          className="text-[#6B7280] hover:text-[#DC2626] transition-colors"
                        >
                          <X className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* Searchable Task Input Dropdown (calls search API on type) */}
              {selectedTemplate ? (
                <div ref={comboboxRef} className="relative mt-2.5">
                  <div className="relative">
                    {taskSearchLoading ? (
                      <Loader2 className="pointer-events-none absolute left-2.5 top-1/2 -translate-y-1/2 h-3.5 w-3.5 animate-spin text-[#0284C7]" />
                    ) : (
                      <Search className="pointer-events-none absolute left-2.5 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-[#9CA3AF]" />
                    )}
                    <input
                      type="text"
                      value={taskSearchQuery}
                      onFocus={() => setTaskDropdownOpen(true)}
                      onChange={(e) => {
                        setTaskSearchQuery(e.target.value);
                        if (!taskDropdownOpen) setTaskDropdownOpen(true);
                      }}
                      onKeyDown={(e) => {
                        const totalItems =
                          taskSearchResults.length + (showCustomCreateOption ? 1 : 0);
                        if (e.key === 'ArrowDown') {
                          e.preventDefault();
                          setTaskDropdownOpen(true);
                          if (totalItems > 0) {
                            setHighlightedIdx((prev) => (prev + 1) % totalItems);
                          }
                        } else if (e.key === 'ArrowUp') {
                          e.preventDefault();
                          if (totalItems > 0) {
                            setHighlightedIdx((prev) => (prev - 1 + totalItems) % totalItems);
                          }
                        } else if (e.key === 'Enter') {
                          e.preventDefault();
                          if (taskSearchResults[highlightedIdx]) {
                            handleAddTemplateTask(taskSearchResults[highlightedIdx]);
                          } else if (showCustomCreateOption) {
                            handleAddCustomFromSearch(trimmedQuery);
                          }
                        } else if (e.key === 'Escape') {
                          setTaskDropdownOpen(false);
                        }
                      }}
                      placeholder={`Search tasks in ${selectedTemplate.shortName}...`}
                      className="w-full rounded-md border border-[#E5E7EB] bg-[#F9FAFB]/80 py-2 pl-8 pr-7 text-[12px] text-[#111827] placeholder-[#9CA3AF] focus:border-[#0EA5E9] focus:bg-white focus:outline-none"
                    />
                    {taskSearchQuery && (
                      <button
                        type="button"
                        onClick={() => setTaskSearchQuery('')}
                        title="Clear search"
                        className="absolute right-2 top-1/2 -translate-y-1/2 rounded p-0.5 text-[#9CA3AF] hover:text-[#374151]"
                      >
                        <X className="h-3.5 w-3.5" />
                      </button>
                    )}
                  </div>

                  {taskDropdownOpen && (
                    <div className="absolute left-0 right-0 bottom-full mb-1 z-30 max-h-56 overflow-y-auto rounded-lg border border-[#E5E7EB] bg-white shadow-xl">
                      <div className="flex items-center justify-between border-b border-[#F3F4F6] bg-[#F9FAFB] px-3 py-1.5 text-[10px] font-semibold uppercase tracking-[0.04em] text-[#6B7280]">
                        <span className="truncate">{selectedTemplate.shortName}</span>
                        <span className="shrink-0 font-normal normal-case text-[#9CA3AF]">
                          {taskSearchLoading
                            ? 'Searching...'
                            : `${taskSearchResults.length} found`}
                        </span>
                      </div>

                      {taskSearchLoading ? (
                        <div className="flex items-center gap-2 px-3 py-3 text-[11.5px] text-[#6B7280]">
                          <Loader2 className="h-3.5 w-3.5 animate-spin text-[#0284C7]" />
                          <span>Fetching template tasks...</span>
                        </div>
                      ) : (
                        <>
                          {taskSearchResults.map((tplTask, idx) => (
                            <button
                              key={tplTask.id}
                              type="button"
                              onMouseEnter={() => setHighlightedIdx(idx)}
                              onClick={() => handleAddTemplateTask(tplTask)}
                              className={`flex w-full items-center justify-between gap-2 px-3 py-2 text-left text-[12px] transition-colors ${
                                highlightedIdx === idx
                                  ? 'bg-[#F0F9FF] text-[#0369A1]'
                                  : 'text-[#111827] hover:bg-[#F9FAFB]'
                              }`}
                            >
                              <span className="truncate font-medium">{tplTask.title}</span>
                              {tplTask.phase && (
                                <span className="shrink-0 rounded bg-[#F3F4F6] px-1.5 py-0.5 text-[9.5px] text-[#6B7280]">
                                  {tplTask.phase}
                                </span>
                              )}
                            </button>
                          ))}

                          {taskSearchResults.length === 0 && !showCustomCreateOption && (
                            <div className="px-3 py-3 text-[11.5px] text-[#9CA3AF]">
                              All template tasks have been added. Type to add a custom task.
                            </div>
                          )}

                          {showCustomCreateOption && (
                            <button
                              type="button"
                              onMouseEnter={() => setHighlightedIdx(taskSearchResults.length)}
                              onClick={() => handleAddCustomFromSearch(trimmedQuery)}
                              className={`flex w-full items-center gap-1.5 border-t border-[#F3F4F6] px-3 py-2 text-left text-[11.5px] font-medium text-[#0284C7] transition-colors ${
                                highlightedIdx === taskSearchResults.length
                                  ? 'bg-[#F0F9FF]'
                                  : 'hover:bg-[#F9FAFB]'
                              }`}
                            >
                              <Plus className="h-3.5 w-3.5 shrink-0" />
                              <span className="truncate">
                                Add "{trimmedQuery}" as custom task
                              </span>
                            </button>
                          )}
                        </>
                      )}
                    </div>
                  )}
                </div>
              ) : (
                <>
                  <div className="mt-2.5 flex items-center justify-between gap-2 rounded-md border border-dashed border-[#D1D5DB] bg-[#F9FAFB] px-3 py-2 text-[11px] text-[#6B7280]">
                    <span>No project template linked.</span>
                    <button
                      type="button"
                      onClick={onOpenTemplatePicker}
                      className="shrink-0 font-semibold text-[#0284C7] hover:underline"
                    >
                      Select template
                    </button>
                  </div>

                  {/* Fallback custom task input when no template is selected */}
                  <div className="mt-2 flex items-center gap-2">
                    <input
                      type="text"
                      value={newTaskText}
                      onChange={(e) => setNewTaskText(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter') {
                          e.preventDefault();
                          handleAddCustomTask();
                        }
                      }}
                      placeholder="Add required checklist task"
                      className="flex-1 rounded-md border border-[#E5E7EB] bg-[#F9FAFB]/80 px-3 py-1.5 text-[12px] text-[#111827] placeholder-[#9CA3AF] focus:border-[#0EA5E9] focus:bg-white focus:outline-none"
                    />
                    <button
                      type="button"
                      onClick={handleAddCustomTask}
                      className="shrink-0 rounded-md bg-[#0EA5E9] px-3 py-1.5 text-[12px] font-semibold text-white hover:bg-[#0284C7] transition-colors"
                    >
                      + Add
                    </button>
                  </div>
                </>
              )}

              {/* Auto-transition on task completion */}
              <div className="mt-3 rounded-lg border border-[#E5E7EB] bg-[#F9FAFB]/70 p-2.5">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-1.5 text-[11.5px] font-medium text-[#111827]">
                    <Zap className="h-3.5 w-3.5 text-[#0284C7]" />
                    <span>Auto-transition on completion</span>
                    <HelpTip
                      title="Auto-transition on completion"
                      description="When enabled, completing all mandatory tasks on this state automatically advances the project to the next state."
                      docPath="states#auto-transition"
                    />
                  </div>
                  <button
                    type="button"
                    role="switch"
                    aria-checked={node.autoTransitionOnTasksComplete}
                    onClick={() =>
                      onUpdateNode({
                        ...node,
                        autoTransitionOnTasksComplete: !node.autoTransitionOnTasksComplete,
                      })
                    }
                    className={`relative inline-flex h-[18px] w-[32px] shrink-0 cursor-pointer items-center rounded-full transition-colors ${
                      node.autoTransitionOnTasksComplete ? 'bg-[#0EA5E9]' : 'bg-[#D1D5DB]'
                    }`}
                  >
                    <span
                      className={`inline-block h-3.5 w-3.5 transform rounded-full bg-white shadow-xs transition-transform ${
                        node.autoTransitionOnTasksComplete
                          ? 'translate-x-[15px]'
                          : 'translate-x-[2px]'
                      }`}
                    />
                  </button>
                </div>

                {node.autoTransitionOnTasksComplete && (
                  <div className="mt-2">
                    <p className="text-[10.5px] text-[#6B7280]">
                      Automatically move to next state once all mandatory tasks are checked off.
                    </p>
                    {otherNodes.length > 0 && (
                      <div className="relative mt-1.5">
                        <select
                          value={node.autoTransitionTargetNodeId ?? ''}
                          onChange={(e) =>
                            onUpdateNode({
                              ...node,
                              autoTransitionTargetNodeId: e.target.value || undefined,
                            })
                          }
                          className="w-full appearance-none rounded border border-[#E5E7EB] bg-white py-1.5 pl-2.5 pr-7 text-[11.5px] text-[#111827] focus:border-[#0EA5E9] focus:outline-none"
                        >
                          <option value="">Next connected state (auto)</option>
                          {otherNodes.map((target) => (
                            <option key={target.id} value={target.id}>
                              Transition to: {target.label}
                            </option>
                          ))}
                        </select>
                        <ChevronDown className="pointer-events-none absolute right-2 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-[#6B7280]" />
                      </div>
                    )}
                  </div>
                )}
              </div>
            </div>
          </div>
        ) : (
          /* NOTICES TAB ({id}-1.png) */
          <div>
            <p className="text-[11.5px] leading-relaxed text-[#6B7280]">
              Notices sent when an item moves through this transition. Each one says when it goes
              out, who gets it and how.
            </p>

            <div className="mt-3.5 space-y-3">
              {node.notices.map((notice) => {
                const disabled = !notice.enabled;
                return (
                  <div
                    key={notice.id}
                    className={`rounded-xl border p-3.5 transition-colors ${
                      disabled
                        ? 'border-[#E5E7EB] bg-[#F9FAFB]/70'
                        : 'border-[#E5E7EB] bg-white shadow-[0_1px_2px_rgba(15,23,42,0.03)]'
                    }`}
                  >
                    {/* Card top row */}
                    <div className="flex items-center justify-between gap-2">
                      <h3
                        className={`text-[12.5px] font-semibold leading-snug ${
                          disabled ? 'text-[#6B7280]' : 'text-[#111827]'
                        }`}
                      >
                        {notice.name}
                      </h3>
                      <div className="flex items-center gap-2 shrink-0">
                        <button
                          type="button"
                          onClick={() => onStartEditNotice(notice)}
                          title="Edit notice"
                          className="rounded p-1 text-[#0EA5E9] hover:bg-[#F0F9FF] transition-colors"
                        >
                          <Pencil className="h-3.5 w-3.5" />
                        </button>
                        <button
                          type="button"
                          role="switch"
                          aria-checked={notice.enabled}
                          onClick={() => onToggleNoticeEnabled(notice.id)}
                          className={`relative inline-flex h-[18px] w-[32px] shrink-0 cursor-pointer items-center rounded-full transition-colors ${
                            notice.enabled ? 'bg-[#0EA5E9]' : 'bg-[#D1D5DB]'
                          }`}
                        >
                          <span
                            className={`inline-block h-3.5 w-3.5 transform rounded-full bg-white shadow-xs transition-transform ${
                              notice.enabled ? 'translate-x-[15px]' : 'translate-x-[2px]'
                            }`}
                          />
                        </button>
                      </div>
                    </div>

                    {/* Metadata rows */}
                    <div className="mt-2.5 grid grid-cols-[42px_1fr] gap-y-1.5 text-[11.5px]">
                      <span className="text-[#9CA3AF]">When</span>
                      <span className={disabled ? 'text-[#6B7280]' : 'text-[#1F2937]'}>
                        {notice.whenSummary}
                      </span>

                      <span className="text-[#9CA3AF]">To</span>
                      <span className={disabled ? 'text-[#6B7280]' : 'text-[#1F2937]'}>
                        {notice.toSummary}
                      </span>

                      <span className="text-[#9CA3AF] self-center">Via</span>
                      <div className="flex flex-wrap items-center gap-1.5">
                        {notice.viaBadges.map((badge) => (
                          <span
                            key={badge}
                            className="inline-flex items-center gap-1 rounded bg-[#F3F4F6] px-2 py-0.5 text-[10.5px] font-medium text-[#4B5563]"
                          >
                            {badge === 'In-app' && <Bell className="h-2.5 w-2.5" />}
                            {badge === 'Email' && <Mail className="h-2.5 w-2.5" />}
                            {badge === 'Webhook' && <Link2 className="h-2.5 w-2.5" />}
                            {badge === 'Message' && <MessageSquare className="h-2.5 w-2.5" />}
                            <span>{badge}</span>
                          </span>
                        ))}
                      </div>
                    </div>

                    {disabled && (
                      <div className="mt-2 ml-[42px] text-[10.5px] text-[#9CA3AF]">
                        Turned off, not sent
                      </div>
                    )}
                  </div>
                );
              })}

              {/* + Add notice button */}
              <button
                type="button"
                onClick={onStartNewNotice}
                className="flex w-full items-center justify-center rounded-lg border border-dashed border-[#7DD3FC] bg-[#F0F9FF]/60 py-2.5 text-[12px] font-semibold text-[#0284C7] hover:bg-[#E0F2FE]/70 transition-colors"
              >
                + Add notice
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Bottom Footer */}
      <div className="flex items-center justify-between border-t border-[#E5E7EB] bg-white px-4 py-3">
        <button
          type="button"
          onClick={() => onDeleteNode(node.id)}
          className="inline-flex items-center gap-1.5 rounded-md border border-[#FCA5A5] bg-white px-3 py-1.5 text-[11.5px] font-medium text-[#DC2626] hover:bg-[#FEF2F2] transition-colors"
        >
          <Trash2 className="h-3.5 w-3.5" />
          <span>Delete Slot</span>
        </button>

        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={onCancelChanges}
            className="text-[11.5px] font-medium text-[#4B5563] hover:text-[#111827] transition-colors"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={onSaveChanges}
            className="inline-flex items-center gap-1.5 rounded-md bg-[#0EA5E9] px-3.5 py-1.5 text-[11.5px] font-semibold text-white hover:bg-[#0284C7] transition-colors shadow-xs"
          >
            <Save className="h-3.5 w-3.5" />
            <span>Save changes</span>
          </button>
        </div>
      </div>
    </aside>
  );
};
