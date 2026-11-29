import React, { useState } from 'react';
import { ArrowLeft, Check, ChevronDown, X } from 'lucide-react';
import { AVAILABLE_ROLES } from '../data/mockData';
import { NoticeConfig, SelectedPersonRecipient } from '../types/workflow';
import { HelpTip } from './HelpTip';

interface NoticeEditorPanelProps {
  mode: 'new' | 'edit';
  subtitle: string;
  draft: NoticeConfig;
  onChangeDraft: (updated: NoticeConfig) => void;
  onOpenRecipientPicker: () => void;
  onCancel: () => void;
  onSave: () => void;
}

export const NoticeEditorPanel: React.FC<NoticeEditorPanelProps> = ({
  mode,
  subtitle,
  draft,
  onChangeDraft,
  onOpenRecipientPicker,
  onCancel,
  onSave,
}) => {
  const [rolePickerOpen, setRolePickerOpen] = useState(false);
  const [emailInput, setEmailInput] = useState('');

  const addRole = (role: string) => {
    if (!draft.roles.includes(role)) {
      onChangeDraft({
        ...draft,
        sendToRoles: true,
        roles: [...draft.roles, role],
      });
    }
    setRolePickerOpen(false);
  };

  const removeRole = (role: string) => {
    onChangeDraft({
      ...draft,
      roles: draft.roles.filter((r) => r !== role),
    });
  };

  const removePerson = (contactId: string) => {
    onChangeDraft({
      ...draft,
      people: draft.people.filter((p: SelectedPersonRecipient) => p.contactId !== contactId),
    });
  };

  const handleEmailKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      const val = emailInput.trim();
      if (val && !draft.otherEmailAddresses.includes(val)) {
        onChangeDraft({
          ...draft,
          otherEmailAddresses: [...draft.otherEmailAddresses, val],
        });
      }
      setEmailInput('');
    }
  };

  const removeEmail = (email: string) => {
    onChangeDraft({
      ...draft,
      otherEmailAddresses: draft.otherEmailAddresses.filter((em) => em !== email),
    });
  };

  const toggleChannel = (key: keyof NoticeConfig['channels']) => {
    onChangeDraft({
      ...draft,
      channels: {
        ...draft.channels,
        [key]: !draft.channels[key],
      },
    });
  };

  const isExpiration = draft.trigger === 'On Expiration';

  return (
    <div className="flex h-full flex-col bg-white">
      {/* Header */}
      <div className="flex items-start justify-between border-b border-[#F3F4F6] px-5 pt-4 pb-3.5">
        <div>
          <h2 className="text-[15px] font-bold text-[#111827]">
            {mode === 'new' ? 'New notice' : 'Edit notice'}
          </h2>
          <p className="mt-0.5 text-[11px] text-[#6B7280]">{subtitle}</p>
        </div>
        <button
          type="button"
          onClick={onCancel}
          title="Back to notices"
          className="flex h-7 w-7 items-center justify-center rounded-md border border-[#E5E7EB] bg-[#F9FAFB] text-[#374151] hover:bg-[#F3F4F6] transition-colors"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
        </button>
      </div>

      {/* Scrollable Form */}
      <div className="flex-1 overflow-y-auto px-5 py-4 space-y-5">
        {/* NOTICE NAME */}
        <div>
          <label className="block text-[10px] font-semibold uppercase tracking-[0.04em] text-[#6B7280]">
            NOTICE NAME
          </label>
          <input
            type="text"
            value={draft.name}
            onChange={(e) => onChangeDraft({ ...draft, name: e.target.value })}
            placeholder="Tell the writer it is back at Page Idea"
            className="mt-1.5 w-full rounded-md border border-[#E5E7EB] bg-[#F9FAFB]/70 px-3 py-2 text-[12px] text-[#111827] focus:border-[#0EA5E9] focus:bg-white focus:outline-none"
          />
        </div>

        {/* WHEN TO SEND */}
        <div>
          <label className="flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-[0.04em] text-[#6B7280]">
            <span>WHEN TO SEND</span>
            <HelpTip
              title="Notice Timing"
              description="Choose whether this notice fires immediately on assignment or relative to the step's SLA expiration."
              docPath="notices#timing"
            />
          </label>
          <div className="mt-1.5 grid grid-cols-2 gap-2.5">
            <button
              type="button"
              onClick={() =>
                onChangeDraft({
                  ...draft,
                  trigger: 'On Assignment',
                  expiryAmount: draft.expiryAmount ?? 0,
                  expiryUnit: draft.expiryUnit ?? 'hours',
                  expiryDirection: 'after assignment',
                })
              }
              className={`flex items-center gap-2 rounded-lg border px-3 py-2.5 text-left text-[12px] font-medium transition-colors ${
                !isExpiration
                  ? 'border-[#0EA5E9] bg-[#E0F2FE]/55 text-[#111827]'
                  : 'border-[#E5E7EB] bg-white text-[#374151] hover:border-[#D1D5DB]'
              }`}
            >
              <span
                className={`flex h-4 w-4 shrink-0 items-center justify-center rounded-full border ${
                  !isExpiration ? 'border-[#0284C7]' : 'border-[#CBD5E1]'
                }`}
              >
                {!isExpiration && <span className="h-2 w-2 rounded-full bg-[#0284C7]" />}
              </span>
              <span>On Assignment</span>
            </button>

            <button
              type="button"
              onClick={() =>
                onChangeDraft({
                  ...draft,
                  trigger: 'On Expiration',
                  expiryAmount: draft.expiryAmount && draft.expiryAmount > 0 ? draft.expiryAmount : 1,
                  expiryUnit: draft.expiryUnit ?? 'hours',
                  expiryDirection:
                    draft.expiryDirection === 'after expiration'
                      ? 'after expiration'
                      : 'before expiration',
                })
              }
              className={`flex items-center gap-2 rounded-lg border px-3 py-2.5 text-left text-[12px] font-medium transition-colors ${
                isExpiration
                  ? 'border-[#0EA5E9] bg-[#E0F2FE]/55 text-[#111827]'
                  : 'border-[#E5E7EB] bg-white text-[#374151] hover:border-[#D1D5DB]'
              }`}
            >
              <span
                className={`flex h-4 w-4 shrink-0 items-center justify-center rounded-full border ${
                  isExpiration ? 'border-[#0284C7]' : 'border-[#CBD5E1]'
                }`}
              >
                {isExpiration && <span className="h-2 w-2 rounded-full bg-[#0284C7]" />}
              </span>
              <span>On Expiration</span>
            </button>
          </div>

          {/* Offset timing row for both On Assignment and On Expiration */}
          <div className="mt-2.5 flex items-center gap-2">
            <input
              type="number"
              min={0}
              value={draft.expiryAmount ?? (isExpiration ? 1 : 0)}
              onChange={(e) =>
                onChangeDraft({
                  ...draft,
                  expiryAmount: Math.max(0, Number(e.target.value) || 0),
                })
              }
              className="w-12 rounded-md border border-[#E5E7EB] bg-[#F9FAFB] px-2.5 py-1.5 text-[12px] text-[#111827] focus:border-[#0EA5E9] focus:bg-white focus:outline-none"
            />
            <div className="relative">
              <select
                value={draft.expiryUnit ?? 'hours'}
                onChange={(e) =>
                  onChangeDraft({
                    ...draft,
                    expiryUnit: e.target.value as 'minutes' | 'hours' | 'days',
                  })
                }
                className="appearance-none rounded-md border border-[#E5E7EB] bg-[#F9FAFB] py-1.5 pl-2.5 pr-7 text-[12px] text-[#111827] focus:border-[#0EA5E9] focus:bg-white focus:outline-none"
              >
                <option value="minutes">minutes</option>
                <option value="hours">hours</option>
                <option value="days">days</option>
              </select>
              <ChevronDown className="pointer-events-none absolute right-2 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-[#6B7280]" />
            </div>

            {isExpiration ? (
              <div className="relative flex-1 min-w-0">
                <select
                  value={
                    draft.expiryDirection === 'after expiration'
                      ? 'after expiration'
                      : 'before expiration'
                  }
                  onChange={(e) =>
                    onChangeDraft({
                      ...draft,
                      expiryDirection: e.target.value as
                        | 'before expiration'
                        | 'after expiration',
                    })
                  }
                  className="w-full appearance-none rounded-md border border-[#E5E7EB] bg-[#F9FAFB] py-1.5 pl-2.5 pr-7 text-[12px] text-[#111827] focus:border-[#0EA5E9] focus:bg-white focus:outline-none"
                >
                  <option value="before expiration">before expiration</option>
                  <option value="after expiration">after expiration</option>
                </select>
                <ChevronDown className="pointer-events-none absolute right-2 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-[#6B7280]" />
              </div>
            ) : (
              <div className="flex-1 rounded-md border border-[#E5E7EB] bg-[#F9FAFB] px-2.5 py-1.5 text-[12px] text-[#4B5563]">
                after assignment
              </div>
            )}
          </div>
        </div>

        {/* WHO GETS IT */}
        <div>
          <label className="flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-[0.04em] text-[#6B7280]">
            <span>WHO GETS IT</span>
            <HelpTip
              title="Notice Recipients"
              description="Select the item assignee, everyone holding specific roles, or individual contacts from your directory."
              docPath="notices#recipients"
            />
          </label>
          <div className="mt-1.5 divide-y divide-[#F3F4F6] rounded-lg border border-[#E5E7EB] bg-white">
            {/* Row 1: Person assigned */}
            <label className="flex cursor-pointer items-center gap-2.5 px-3 py-2.5">
              <button
                type="button"
                onClick={() =>
                  onChangeDraft({ ...draft, sendToAssigned: !draft.sendToAssigned })
                }
                className={`flex h-4 w-4 shrink-0 items-center justify-center rounded border transition-colors ${
                  draft.sendToAssigned
                    ? 'border-[#0284C7] bg-[#0284C7] text-white'
                    : 'border-[#CBD5E1] bg-white'
                }`}
              >
                {draft.sendToAssigned && <Check className="h-3 w-3" strokeWidth={3} />}
              </button>
              <span className="text-[12px] font-medium text-[#111827]">
                Person assigned to the item
              </span>
            </label>

            {/* Row 2: Everyone with a role */}
            <div className="px-3 py-2.5">
              <div className="flex items-center gap-2.5">
                <button
                  type="button"
                  onClick={() =>
                    onChangeDraft({ ...draft, sendToRoles: !draft.sendToRoles })
                  }
                  className={`flex h-4 w-4 shrink-0 items-center justify-center rounded border transition-colors ${
                    draft.sendToRoles
                      ? 'border-[#0284C7] bg-[#0284C7] text-white'
                      : 'border-[#CBD5E1] bg-white'
                  }`}
                >
                  {draft.sendToRoles && <Check className="h-3 w-3" strokeWidth={3} />}
                </button>
                <span className="text-[12px] font-medium text-[#111827]">
                  Everyone with a role
                </span>
              </div>

              <div className="mt-2 ml-6 flex flex-wrap items-center gap-1.5">
                {draft.roles.map((role) => (
                  <span
                    key={role}
                    className="inline-flex items-center gap-1 rounded bg-[#F3F4F6] px-2 py-0.5 text-[11px] font-medium text-[#374151]"
                  >
                    {role}
                    <button
                      type="button"
                      onClick={() => removeRole(role)}
                      className="text-[#9CA3AF] hover:text-[#374151]"
                    >
                      <X className="h-3 w-3" />
                    </button>
                  </span>
                ))}

                <div className="relative">
                  <button
                    type="button"
                    onClick={() => setRolePickerOpen((o) => !o)}
                    className="rounded border border-dashed border-[#7DD3FC] bg-[#F0F9FF] px-2 py-0.5 text-[11px] font-medium text-[#0284C7] hover:bg-[#E0F2FE] transition-colors"
                  >
                    + Add role
                  </button>
                  {rolePickerOpen && (
                    <div className="absolute left-0 top-full mt-1 z-20 w-40 rounded-md border border-[#E5E7EB] bg-white py-1 shadow-lg">
                      {AVAILABLE_ROLES.filter((r) => r !== 'All' && !draft.roles.includes(r)).map(
                        (role) => (
                          <button
                            key={role}
                            type="button"
                            onClick={() => addRole(role)}
                            className="block w-full px-3 py-1.5 text-left text-[11.5px] text-[#374151] hover:bg-[#F3F4F6]"
                          >
                            {role}
                          </button>
                        )
                      )}
                    </div>
                  )}
                </div>
              </div>
            </div>

            {/* Row 3: Specific people */}
            <div className="px-3 py-2.5">
              <div className="flex items-center gap-2.5">
                <button
                  type="button"
                  onClick={() =>
                    onChangeDraft({ ...draft, sendToPeople: !draft.sendToPeople })
                  }
                  className={`flex h-4 w-4 shrink-0 items-center justify-center rounded border transition-colors ${
                    draft.sendToPeople
                      ? 'border-[#0284C7] bg-[#0284C7] text-white'
                      : 'border-[#CBD5E1] bg-white'
                  }`}
                >
                  {draft.sendToPeople && <Check className="h-3 w-3" strokeWidth={3} />}
                </button>
                <span className="text-[12px] font-medium text-[#111827]">Specific people</span>
              </div>

              <div className="mt-2 ml-6 flex flex-wrap items-center gap-1.5">
                {draft.people.map((person) => (
                  <span
                    key={person.contactId}
                    className="inline-flex items-center gap-1 rounded bg-[#F3F4F6] px-2 py-0.5 text-[11px] font-medium text-[#374151]"
                  >
                    {person.name}
                    <button
                      type="button"
                      onClick={() => removePerson(person.contactId)}
                      className="text-[#9CA3AF] hover:text-[#374151]"
                    >
                      <X className="h-3 w-3" />
                    </button>
                  </span>
                ))}
                <button
                  type="button"
                  onClick={onOpenRecipientPicker}
                  className="rounded border border-dashed border-[#7DD3FC] bg-[#F0F9FF] px-2 py-0.5 text-[11px] font-medium text-[#0284C7] hover:bg-[#E0F2FE] transition-colors"
                >
                  + Add person
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* HOW TO SEND */}
        <div>
          <label className="flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-[0.04em] text-[#6B7280]">
            <span>HOW TO SEND</span>
            <HelpTip
              title="Delivery Channels"
              description="Pick one or more channels used to deliver this notice: In-app alerts, SMS/Message, Google Chat Webhook, or email."
              docPath="notices#channels"
            />
          </label>
          <div className="mt-1.5 grid grid-cols-2 gap-2">
            {(
              [
                { key: 'inApp', label: 'In-app' },
                { key: 'message', label: 'Message' },
                { key: 'googleChatWebhook', label: 'Google Chat Webhook' },
                { key: 'otherEmails', label: 'Other email addresses' },
              ] as const
            ).map(({ key, label }) => {
              const checked = draft.channels[key];
              return (
                <button
                  key={key}
                  type="button"
                  onClick={() => toggleChannel(key)}
                  className={`flex items-center gap-2 rounded-lg border px-2.5 py-2.5 text-left text-[11.5px] font-medium transition-colors ${
                    checked
                      ? 'border-[#0EA5E9] bg-[#E0F2FE]/55 text-[#111827]'
                      : 'border-[#E5E7EB] bg-white text-[#374151] hover:border-[#D1D5DB]'
                  }`}
                >
                  <span
                    className={`flex h-4 w-4 shrink-0 items-center justify-center rounded border transition-colors ${
                      checked
                        ? 'border-[#0284C7] bg-[#0284C7] text-white'
                        : 'border-[#CBD5E1] bg-white'
                    }`}
                  >
                    {checked && <Check className="h-3 w-3" strokeWidth={3} />}
                  </span>
                  <span className="truncate">{label}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Other email addresses */}
        <div>
          <label className="block text-[11.5px] font-semibold text-[#374151]">
            Other email addresses
          </label>
          <input
            type="email"
            value={emailInput}
            onChange={(e) => setEmailInput(e.target.value)}
            onKeyDown={handleEmailKeyDown}
            placeholder="Type an email and press Enter"
            className="mt-1.5 w-full rounded-md border border-[#E5E7EB] bg-[#F9FAFB]/70 px-3 py-2 text-[12px] text-[#111827] placeholder-[#9CA3AF] focus:border-[#0EA5E9] focus:bg-white focus:outline-none"
          />
          {draft.otherEmailAddresses.length > 0 && (
            <div className="mt-2 flex flex-wrap gap-1.5">
              {draft.otherEmailAddresses.map((email) => (
                <span
                  key={email}
                  className="inline-flex items-center gap-1 rounded bg-[#F3F4F6] px-2 py-0.5 text-[11px] font-medium text-[#374151]"
                >
                  {email}
                  <button
                    type="button"
                    onClick={() => removeEmail(email)}
                    className="text-[#9CA3AF] hover:text-[#374151]"
                  >
                    <X className="h-3 w-3" />
                  </button>
                </span>
              ))}
            </div>
          )}
        </div>

        {/* MESSAGE */}
        <div>
          <label className="flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-[0.04em] text-[#6B7280]">
            <span>MESSAGE</span>
            <HelpTip
              title="Message Template"
              description="Supports dynamic placeholders like [Item name], [Old step], [New step], and [Link] that resolve automatically at send time."
              docPath="notices#placeholders"
            />
          </label>
          <input
            type="text"
            value={draft.messageSubject}
            onChange={(e) => onChangeDraft({ ...draft, messageSubject: e.target.value })}
            placeholder="Back to Page Idea: [Item name]"
            className="mt-1.5 w-full rounded-md border border-[#E5E7EB] bg-[#F9FAFB]/70 px-3 py-2 text-[12px] text-[#111827] focus:border-[#0EA5E9] focus:bg-white focus:outline-none"
          />
          <textarea
            rows={3}
            value={draft.messageBody}
            onChange={(e) => onChangeDraft({ ...draft, messageBody: e.target.value })}
            placeholder="[Item name] moved from [Old step] to [New step]. Open it here: [Link]"
            className="mt-2 w-full resize-none rounded-md border border-[#E5E7EB] bg-[#F9FAFB]/70 px-3 py-2 text-[12px] leading-relaxed text-[#111827] focus:border-[#0EA5E9] focus:bg-white focus:outline-none"
          />
        </div>
      </div>

      {/* Footer */}
      <div className="flex items-center justify-end gap-3 border-t border-[#E5E7EB] bg-white px-5 py-3.5">
        <button
          type="button"
          onClick={onCancel}
          className="px-2 py-1.5 text-[12px] font-medium text-[#4B5563] hover:text-[#111827] transition-colors"
        >
          Cancel
        </button>
        <button
          type="button"
          onClick={onSave}
          className="rounded-md bg-[#0EA5E9] px-4 py-2 text-[12px] font-semibold text-white hover:bg-[#0284C7] transition-colors shadow-xs"
        >
          Save notice
        </button>
      </div>
    </div>
  );
};
