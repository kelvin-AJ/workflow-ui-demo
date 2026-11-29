import React from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Bell,
  ChevronDown,
  Link2,
  Mail,
  MessageSquare,
  Pencil,
  Route,
  Save,
  Trash2,
} from 'lucide-react';
import { NoticeConfig, WorkflowEdge, WorkflowNode } from '../types/workflow';
import { NoticeEditorPanel } from './NoticeEditorPanel';
import { HelpTip } from './HelpTip';

export type TransitionTab = 'details' | 'notices';

interface TransitionInspectorProps {
  edge: WorkflowEdge;
  nodes: WorkflowNode[];
  activeTab: TransitionTab;
  onChangeTab: (tab: TransitionTab) => void;
  editingNotice: { mode: 'new' | 'edit'; draft: NoticeConfig } | null;
  onStartNewNotice: () => void;
  onStartEditNotice: (notice: NoticeConfig) => void;
  onChangeNoticeDraft: (draft: NoticeConfig) => void;
  onCancelNoticeEdit: () => void;
  onSaveNoticeEdit: () => void;
  onOpenRecipientPicker: () => void;
  onToggleNoticeEnabled: (noticeId: string) => void;
  onUpdateEdge: (updated: WorkflowEdge) => void;
  onDeleteEdge: (edgeId: string) => void;
  onSaveChanges: () => void;
  onCancelChanges: () => void;
}

export const TransitionInspector: React.FC<TransitionInspectorProps> = ({
  edge,
  nodes,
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
  onUpdateEdge,
  onDeleteEdge,
  onSaveChanges,
  onCancelChanges,
}) => {
  const fromNode = nodes.find((n) => n.id === edge.from);
  const toNode = nodes.find((n) => n.id === edge.to);

  const fromDisplay = fromNode
    ? `${fromNode.label} (${fromNode.assignedRole || fromNode.badgeRole})`
    : 'Unknown';
  const toDisplay = toNode
    ? `${toNode.label} (${toNode.assignedRole || toNode.badgeRole})`
    : 'Unknown';

  const subtitle = `${fromDisplay} to ${toDisplay} · ${edge.label || 'Transition'}`;

  if (editingNotice) {
    const shortSubtitle = `${fromNode?.label ?? 'Start'} to ${toNode?.label ?? 'Next'} · ${
      edge.label || 'Transition'
    }`;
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

  const handleSwapDirection = () => {
    onUpdateEdge({
      ...edge,
      from: edge.to,
      to: edge.from,
    });
  };

  return (
    <aside className="flex w-[364px] shrink-0 flex-col border-l border-[#E5E7EB] bg-white z-20">
      {/* Header */}
      <div className="px-5 pt-4">
        <h2 className="text-[15px] font-bold text-[#111827] tracking-[-0.01em]">
          Transition Rule - #{edge.ruleNumber}
        </h2>
        {activeTab === 'notices' && (
          <p className="mt-1 text-[11.5px] leading-snug text-[#6B7280]">{subtitle}</p>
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
              {edge.notices.length}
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
            {/* TRANSITION FLOW */}
            <div>
              <label className="flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-[0.04em] text-[#6B7280]">
                <span>TRANSITION FLOW</span>
                <HelpTip
                  title="Transition Flow"
                  description="Source and destination states connected by this transition rule. Click the center icon to reverse direction."
                  docPath="transitions#flow"
                />
              </label>
              <div className="mt-1.5 flex items-center gap-1.5">
                <div className="relative flex-1 min-w-0">
                  <select
                    value={edge.from}
                    onChange={(e) => onUpdateEdge({ ...edge, from: e.target.value })}
                    className="w-full appearance-none truncate rounded-md border border-[#E5E7EB] bg-[#F9FAFB]/80 py-2 pl-2.5 pr-6 text-[11.5px] font-medium text-[#111827] focus:border-[#0EA5E9] focus:bg-white focus:outline-none"
                  >
                    {nodes.map((n) => (
                      <option key={n.id} value={n.id}>
                        {n.label} ({n.assignedRole || n.badgeRole})
                      </option>
                    ))}
                  </select>
                  <ChevronDown className="pointer-events-none absolute right-2 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-[#6B7280]" />
                </div>

                <button
                  type="button"
                  onClick={handleSwapDirection}
                  title="Swap transition direction"
                  className="flex h-7 w-7 shrink-0 items-center justify-center rounded-md text-[#6B7280] hover:bg-[#F3F4F6] hover:text-[#111827] transition-colors"
                >
                  <Route className="h-4 w-4" />
                </button>

                <div className="relative flex-1 min-w-0">
                  <select
                    value={edge.to}
                    onChange={(e) => onUpdateEdge({ ...edge, to: e.target.value })}
                    className="w-full appearance-none truncate rounded-md border border-[#E5E7EB] bg-[#F9FAFB]/80 py-2 pl-2.5 pr-6 text-[11.5px] font-medium text-[#111827] focus:border-[#0EA5E9] focus:bg-white focus:outline-none"
                  >
                    {nodes.map((n) => (
                      <option key={n.id} value={n.id}>
                        {n.label} ({n.assignedRole || n.badgeRole})
                      </option>
                    ))}
                  </select>
                  <ChevronDown className="pointer-events-none absolute right-2 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-[#6B7280]" />
                </div>
              </div>
            </div>

            {/* TRANSITION LABEL */}
            <div>
              <label className="flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-[0.04em] text-[#6B7280]">
                <span>TRANSITION LABEL</span>
                <HelpTip
                  title="Transition Label"
                  description="Action button label shown to users and displayed on the transition arrow on the canvas."
                  docPath="transitions#label"
                />
              </label>
              <input
                type="text"
                value={edge.label}
                onChange={(e) => onUpdateEdge({ ...edge, label: e.target.value })}
                placeholder="Complete"
                className="mt-1.5 w-full rounded-md border border-[#E5E7EB] bg-[#F9FAFB]/80 px-3 py-2 text-[12.5px] text-[#111827] focus:border-[#0EA5E9] focus:bg-white focus:outline-none"
              />
            </div>

            {/* DESCRIPTION */}
            <div>
              <label className="block text-[10px] font-semibold uppercase tracking-[0.04em] text-[#6B7280]">
                DESCRIPTION
              </label>
              <textarea
                rows={3}
                value={edge.description}
                onChange={(e) => onUpdateEdge({ ...edge, description: e.target.value })}
                placeholder="Describe when this transition happens"
                className="mt-1.5 w-full resize-none rounded-md border border-[#E5E7EB] bg-[#F9FAFB]/80 px-3 py-2 text-[12.5px] leading-relaxed text-[#374151] focus:border-[#0EA5E9] focus:bg-white focus:outline-none"
              />
            </div>

            {/* Divider */}
            <div className="border-t border-[#F3F4F6] pt-2" />

            {/* TRANSITION NATURE */}
            <div>
              <label className="flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-[0.04em] text-[#6B7280]">
                <span>TRANSITION NATURE</span>
                <HelpTip
                  title="Transition Nature"
                  description="Marks whether this transition advances work forward (green solid arrow) or sends it back for rework (red dashed arrow)."
                  docPath="transitions#nature"
                />
              </label>
              <div className="mt-2 grid grid-cols-2 gap-2.5">
                <button
                  type="button"
                  onClick={() => onUpdateEdge({ ...edge, nature: 'forward' })}
                  className={`flex items-center justify-between rounded-lg border px-3 py-2.5 text-[12px] font-medium transition-all ${
                    edge.nature === 'forward'
                      ? 'border-[#34D399] bg-[#ECFDF5] text-[#374151] shadow-2xs'
                      : 'border-[#E5E7EB] bg-[#F9FAFB]/60 text-[#6B7280] hover:border-[#D1D5DB]'
                  }`}
                >
                  <span>Forward /Advance</span>
                  <ArrowRight className="h-3.5 w-3.5 shrink-0 text-[#10B981]" />
                </button>

                <button
                  type="button"
                  onClick={() => onUpdateEdge({ ...edge, nature: 'send-back' })}
                  className={`flex items-center justify-between rounded-lg border px-3 py-2.5 text-[12px] font-medium transition-all ${
                    edge.nature === 'send-back'
                      ? 'border-[#F87171] bg-[#FEF2F2] text-[#374151] shadow-2xs'
                      : 'border-[#E5E7EB] bg-[#F9FAFB]/60 text-[#6B7280] hover:border-[#D1D5DB]'
                  }`}
                >
                  <span>Send Back</span>
                  <ArrowLeft className="h-3.5 w-3.5 shrink-0 text-[#EF4444]" />
                </button>
              </div>
            </div>
          </div>
        ) : (
          /* NOTICES TAB for this transition */
          <div>
            <p className="text-[11.5px] leading-relaxed text-[#6B7280]">
              Notices sent when an item moves through this transition. Each one says when it goes
              out, who gets it and how.
            </p>

            <div className="mt-3.5 space-y-3">
              {edge.notices.map((notice) => {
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

      {/* Footer */}
      <div className="flex items-center justify-between border-t border-[#E5E7EB] bg-white px-4 py-3">
        <button
          type="button"
          onClick={() => onDeleteEdge(edge.id)}
          className="inline-flex items-center gap-1.5 rounded-md border border-[#FCA5A5] bg-white px-3.5 py-1.5 text-[11.5px] font-medium text-[#DC2626] hover:bg-[#FEF2F2] transition-colors"
        >
          <Trash2 className="h-3.5 w-3.5" />
          <span>Delete</span>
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
            <span>Save Transition</span>
          </button>
        </div>
      </div>
    </aside>
  );
};
