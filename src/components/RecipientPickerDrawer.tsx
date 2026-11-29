import React, { useMemo, useState } from 'react';
import { Search, X, Check } from 'lucide-react';
import { DirectoryContact, SelectedPersonRecipient } from '../types/workflow';

interface RecipientPickerDrawerProps {
  contacts: DirectoryContact[];
  onAddContactMethod: (
    contactId: string,
    method: { label: string; value: string; type: 'Text message' | 'Email' }
  ) => void;
  onClose: () => void;
  onConfirm: (recipient: SelectedPersonRecipient) => void;
}

export const RecipientPickerDrawer: React.FC<RecipientPickerDrawerProps> = ({
  contacts,
  onAddContactMethod,
  onClose,
  onConfirm,
}) => {
  const [search, setSearch] = useState('');
  const [activeContactId, setActiveContactId] = useState<string>(contacts[0]?.id ?? '');
  const [selectedMethodsByContact, setSelectedMethodsByContact] = useState<
    Record<string, string[]>
  >(() => {
    const initial: Record<string, string[]> = {};
    contacts.forEach((c) => {
      if (c.methods[0]) {
        initial[c.id] = [c.methods[0].id];
      }
    });
    return initial;
  });

  const [addingMethod, setAddingMethod] = useState(false);
  const [newMethodLabel, setNewMethodLabel] = useState('');
  const [newMethodValue, setNewMethodValue] = useState('');
  const [newMethodType, setNewMethodType] = useState<'Text message' | 'Email'>('Email');

  const filteredContacts = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return contacts;
    return contacts.filter(
      (c) =>
        c.name.toLowerCase().includes(q) ||
        c.organization.toLowerCase().includes(q) ||
        c.entityType.toLowerCase().includes(q)
    );
  }, [contacts, search]);

  const activeContact =
    contacts.find((c) => c.id === activeContactId) ?? filteredContacts[0] ?? contacts[0];

  const activeMethodIds = activeContact
    ? selectedMethodsByContact[activeContact.id] ?? []
    : [];

  const toggleMethod = (contactId: string, methodId: string) => {
    setSelectedMethodsByContact((prev) => {
      const current = prev[contactId] ?? [];
      const exists = current.includes(methodId);
      return {
        ...prev,
        [contactId]: exists ? current.filter((id) => id !== methodId) : [...current, methodId],
      };
    });
  };

  const handleSaveNewMethod = (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeContact || !newMethodLabel.trim() || !newMethodValue.trim()) return;
    onAddContactMethod(activeContact.id, {
      label: newMethodLabel.trim(),
      value: newMethodValue.trim(),
      type: newMethodType,
    });
    setNewMethodLabel('');
    setNewMethodValue('');
    setAddingMethod(false);
  };

  const handleConfirm = () => {
    if (!activeContact) return;
    onConfirm({
      contactId: activeContact.id,
      name: activeContact.name,
      methodIds: activeMethodIds.length > 0 ? activeMethodIds : [activeContact.methods[0]?.id ?? 'default'],
    });
  };

  return (
    <div className="absolute right-0 top-0 bottom-0 z-30 flex w-[760px] max-w-[92vw] flex-col border-l border-[#E5E7EB] bg-white shadow-[-10px_0_30px_rgba(15,23,42,0.08)]">
      {/* Header */}
      <div className="flex items-start justify-between border-b border-[#E5E7EB] px-6 py-4">
        <div>
          <h2 className="text-[16px] font-bold text-[#111827]">
            Choose recipient and contact methods
          </h2>
          <p className="mt-0.5 text-[12px] text-[#6B7280]">
            Choose who receives this notice and how they can be contacted.
          </p>
        </div>
        <button
          type="button"
          onClick={onClose}
          title="Close"
          className="rounded-md p-1 text-[#6B7280] hover:bg-[#F3F4F6] hover:text-[#111827] transition-colors"
        >
          <X className="h-4 w-4" />
        </button>
      </div>

      {/* Two-column body */}
      <div className="flex flex-1 min-h-0">
        {/* Left column: Recipient directory */}
        <div className="flex w-[284px] shrink-0 flex-col border-r border-[#E5E7EB] bg-[#F9FAFB]/60">
          <div className="px-4 pt-4 pb-2.5">
            <label className="block text-[12px] font-semibold text-[#111827] mb-2">
              Recipient
            </label>
            <div className="relative">
              <Search className="pointer-events-none absolute left-2.5 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-[#9CA3AF]" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Find a person, organization or Group"
                className="w-full rounded-md border border-[#E5E7EB] bg-white py-1.5 pl-8 pr-3 text-[12px] text-[#111827] placeholder-[#9CA3AF] focus:border-[#0EA5E9] focus:outline-none"
              />
            </div>

            <div className="mt-3.5 flex items-center justify-between text-[10.5px] text-[#6B7280]">
              <span className="font-semibold uppercase tracking-[0.04em]">CONTACTS</span>
              <span>{filteredContacts.length} contacts</span>
            </div>
          </div>

          <div className="flex-1 overflow-y-auto px-2 pb-4">
            {filteredContacts.map((contact) => {
              const isSelected = activeContact?.id === contact.id;
              return (
                <button
                  key={contact.id}
                  type="button"
                  onClick={() => {
                    setActiveContactId(contact.id);
                    setAddingMethod(false);
                  }}
                  className={`flex w-full flex-col rounded-md px-3 py-2.5 text-left transition-colors ${
                    isSelected
                      ? 'bg-[#E5EEF7] text-[#111827]'
                      : 'hover:bg-[#F3F4F6] text-[#111827]'
                  }`}
                >
                  <span className="text-[12.5px] font-semibold leading-snug">
                    {contact.name}
                  </span>
                  <span className="mt-0.5 text-[11px] text-[#6B7280]">
                    {contact.entityType} · {contact.organization}
                  </span>
                </button>
              );
            })}

            {filteredContacts.length === 0 && (
              <div className="px-3 py-6 text-center text-[12px] text-[#9CA3AF]">
                No contacts match "{search}"
              </div>
            )}
          </div>
        </div>

        {/* Right column: Selected contact methods */}
        <div className="flex-1 overflow-y-auto px-6 py-5 bg-white">
          {activeContact ? (
            <div>
              <div>
                <h3 className="text-[14.5px] font-bold text-[#111827]">{activeContact.name}</h3>
                <p className="mt-0.5 text-[11.5px] text-[#6B7280]">
                  {activeContact.entityType} · {activeContact.organization}
                </p>
              </div>

              <div className="my-3.5 border-t border-[#F3F4F6]" />

              <p className="text-[12px] text-[#6B7280]">
                Select one or more ways to reach this recipient.
              </p>

              <div className="mt-3 flex flex-col gap-2.5">
                {activeContact.methods.map((method) => {
                  const checked = activeMethodIds.includes(method.id);
                  return (
                    <label
                      key={method.id}
                      onClick={() => toggleMethod(activeContact.id, method.id)}
                      className={`flex cursor-pointer items-start gap-3 rounded-lg border px-3.5 py-3 transition-colors ${
                        checked
                          ? 'border-[#7DD3FC] bg-[#E0F2FE]/60'
                          : 'border-[#E5E7EB] bg-white hover:border-[#D1D5DB]'
                      }`}
                    >
                      <span
                        className={`mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center rounded border transition-colors ${
                          checked
                            ? 'border-[#0284C7] bg-[#0284C7] text-white'
                            : 'border-[#CBD5E1] bg-white'
                        }`}
                      >
                        {checked && <Check className="h-3 w-3" strokeWidth={3} />}
                      </span>
                      <div className="min-w-0">
                        <div className="text-[12.5px] font-semibold text-[#111827]">
                          {method.label}
                        </div>
                        <div className="mt-0.5 text-[12px] text-[#374151]">{method.value}</div>
                        <div className="mt-0.5 text-[11px] text-[#6B7280]">{method.type}</div>
                      </div>
                    </label>
                  );
                })}
              </div>

              {!addingMethod ? (
                <button
                  type="button"
                  onClick={() => setAddingMethod(true)}
                  className="mt-3.5 inline-flex items-center rounded-md border border-[#E5E7EB] bg-white px-3 py-1.5 text-[11.5px] font-medium text-[#111827] hover:bg-[#F9FAFB] transition-colors"
                >
                  + Add contact method
                </button>
              ) : (
                <form
                  onSubmit={handleSaveNewMethod}
                  className="mt-3.5 rounded-lg border border-[#E5E7EB] bg-[#F9FAFB] p-3 space-y-2.5"
                >
                  <div className="grid grid-cols-2 gap-2">
                    <input
                      type="text"
                      required
                      value={newMethodLabel}
                      onChange={(e) => setNewMethodLabel(e.target.value)}
                      placeholder="Label (e.g. Direct SMS)"
                      className="rounded-md border border-[#E5E7EB] bg-white px-2.5 py-1.5 text-[12px] focus:border-[#0EA5E9] focus:outline-none"
                    />
                    <select
                      value={newMethodType}
                      onChange={(e) =>
                        setNewMethodType(e.target.value as 'Text message' | 'Email')
                      }
                      className="rounded-md border border-[#E5E7EB] bg-white px-2.5 py-1.5 text-[12px] focus:border-[#0EA5E9] focus:outline-none"
                    >
                      <option value="Email">Email</option>
                      <option value="Text message">Text message</option>
                    </select>
                  </div>
                  <input
                    type="text"
                    required
                    value={newMethodValue}
                    onChange={(e) => setNewMethodValue(e.target.value)}
                    placeholder={
                      newMethodType === 'Email' ? 'name@company.com' : '(555) 012-3456'
                    }
                    className="w-full rounded-md border border-[#E5E7EB] bg-white px-2.5 py-1.5 text-[12px] focus:border-[#0EA5E9] focus:outline-none"
                  />
                  <div className="flex justify-end gap-2">
                    <button
                      type="button"
                      onClick={() => setAddingMethod(false)}
                      className="rounded px-2.5 py-1 text-[11.5px] text-[#6B7280] hover:text-[#111827]"
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      className="rounded bg-[#0284C7] px-3 py-1 text-[11.5px] font-medium text-white hover:bg-[#0369A1]"
                    >
                      Save method
                    </button>
                  </div>
                </form>
              )}
            </div>
          ) : null}
        </div>
      </div>

      {/* Footer */}
      <div className="flex items-center justify-end gap-2.5 border-t border-[#E5E7EB] bg-white px-6 py-3.5">
        <button
          type="button"
          onClick={onClose}
          className="rounded-md border border-[#E5E7EB] bg-white px-4 py-2 text-[12.5px] font-medium text-[#111827] hover:bg-[#F9FAFB] transition-colors"
        >
          Cancel
        </button>
        <button
          type="button"
          onClick={handleConfirm}
          className="rounded-md bg-[#0EA5E9] px-4 py-2 text-[12.5px] font-medium text-white hover:bg-[#0284C7] transition-colors shadow-xs"
        >
          Add recipient
        </button>
      </div>
    </div>
  );
};
