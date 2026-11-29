import React, { useState } from 'react';
import { AppShell } from './components/AppShell';
import { PaletteSidebar } from './components/PaletteSidebar';
import { WorkflowCanvas } from './components/WorkflowCanvas';
import { InspectorTab, NodeInspector } from './components/NodeInspector';
import { TransitionInspector, TransitionTab } from './components/TransitionInspector';
import { RecipientPickerDrawer } from './components/RecipientPickerDrawer';
import { ProjectTemplateModal } from './components/ProjectTemplateModal';
import {
  CATEGORY_META,
  DIRECTORY_CONTACTS,
  INITIAL_NODES,
  PROJECT_TEMPLATES,
  WORKFLOW_TEMPLATES,
} from './data/mockData';
import {
  DirectoryContact,
  NoticeConfig,
  ProjectTemplate,
  SelectedPersonRecipient,
  StepCategory,
  WorkflowEdge,
  WorkflowNode,
  WorkflowTargetItem,
} from './types/workflow';

function buildNoticeSummaries(draft: NoticeConfig): NoticeConfig {
  const amt = draft.expiryAmount ?? (draft.trigger === 'On Expiration' ? 1 : 0);
  const rawUnit = draft.expiryUnit ?? 'hours';
  const unitLabel = amt === 1 ? rawUnit.replace(/s$/, '') : rawUnit;

  let whenSummary: string;
  if (draft.trigger === 'On Expiration') {
    const dir =
      draft.expiryDirection === 'after expiration' ? 'after expiration' : 'before expiration';
    whenSummary = amt === 0 ? 'At expiration' : `${amt} ${unitLabel} ${dir}`;
  } else if (draft.trigger === 'On Assignment') {
    whenSummary =
      amt === 0 ? 'Immediately on assignment' : `${amt} ${unitLabel} after assignment`;
  } else {
    whenSummary = draft.trigger;
  }

  const toParts: string[] = [];
  if (draft.sendToAssigned) toParts.push('Person assigned');
  if (draft.sendToRoles && draft.roles.length > 0) {
    toParts.push(`${draft.roles.join(', ')} role`);
  }
  if (draft.sendToPeople && draft.people.length > 0) {
    toParts.push(draft.people.map((p) => p.name).join(', '));
  }
  if (draft.otherEmailAddresses.length > 0 && toParts.length === 0) {
    toParts.push(
      `${draft.otherEmailAddresses.length} email ${
        draft.otherEmailAddresses.length === 1 ? 'address' : 'addresses'
      }`
    );
  }
  if (draft.channels.googleChatWebhook && toParts.length === 0) {
    toParts.push('Webhook: Team chat (sample)');
  }

  const viaBadges: NoticeConfig['viaBadges'] = [];
  if (draft.channels.inApp) viaBadges.push('In-app');
  if (draft.channels.message) viaBadges.push('Message');
  if (draft.channels.otherEmails || draft.otherEmailAddresses.length > 0) {
    viaBadges.push('Email');
  }
  if (draft.channels.googleChatWebhook) viaBadges.push('Webhook');

  return {
    ...draft,
    whenSummary,
    toSummary: toParts.length > 0 ? toParts.join(', ') : 'Unassigned',
    viaBadges: viaBadges.length > 0 ? viaBadges : ['In-app'],
  };
}

function createNewNoticeDraft(targetLabel: string): NoticeConfig {
  return {
    id: `notice-${Date.now()}`,
    name: `Tell the writer it is back at ${targetLabel || 'Page Idea'}`,
    enabled: true,
    trigger: 'On Expiration',
    expiryAmount: 1,
    expiryUnit: 'hours',
    expiryDirection: 'before expiration',
    whenSummary: '1 hour before expiration',
    toSummary: 'Person assigned, Content Writer role',
    viaBadges: ['In-app', 'Message'],
    sendToAssigned: true,
    sendToRoles: true,
    roles: ['Content Writer'],
    sendToPeople: true,
    people: [{ contactId: 'sample-a', name: 'Sample Person A', methodIds: ['default'] }],
    channels: {
      inApp: true,
      message: true,
      googleChatWebhook: false,
      otherEmails: false,
    },
    otherEmailAddresses: ['client@example.com'],
    messageSubject: `Back to ${targetLabel || 'Page Idea'}: [Item name]`,
    messageBody: '[Item name] moved from [Old step] to [New step]. Open it here: [Link]',
  };
}

export function App() {
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [phoneConnected, setPhoneConnected] = useState(false);

  const [selectedTemplateId, setSelectedTemplateId] = useState<string | null>(
    'tpl-content-writing-general'
  );
  const [templateModalOpen, setTemplateModalOpen] = useState(false);
  const [appliesTo, setAppliesTo] = useState<WorkflowTargetItem[]>(['Projects']);

  const [nodes, setNodes] = useState<WorkflowNode[]>(INITIAL_NODES);
  const [edges, setEdges] = useState<WorkflowEdge[]>([]);
  const [selectedNodeId, setSelectedNodeId] = useState<string | null>(INITIAL_NODES[0].id);
  const [selectedEdgeId, setSelectedEdgeId] = useState<string | null>(null);

  const [activeTab, setActiveTab] = useState<InspectorTab>('details');
  const [transitionTab, setTransitionTab] = useState<TransitionTab>('details');
  const [editingNotice, setEditingNotice] = useState<{
    owner: 'node' | 'edge';
    mode: 'new' | 'edit';
    draft: NoticeConfig;
  } | null>(null);
  const [recipientPickerOpen, setRecipientPickerOpen] = useState(false);

  const [contacts, setContacts] = useState<DirectoryContact[]>(DIRECTORY_CONTACTS);
  const [toast, setToast] = useState<string | null>(null);

  const showToast = (msg: string) => {
    setToast(msg);
    window.setTimeout(() => {
      setToast((curr) => (curr === msg ? null : curr));
    }, 3000);
  };

  const selectedTemplate =
    PROJECT_TEMPLATES.find((t) => t.id === selectedTemplateId) ?? null;

  const selectedNode = nodes.find((n) => n.id === selectedNodeId) ?? null;
  const selectedEdge = edges.find((e) => e.id === selectedEdgeId) ?? null;

  const handleSelectProjectTemplate = (tpl: ProjectTemplate) => {
    setSelectedTemplateId(tpl.id);
    setTemplateModalOpen(false);
    showToast(`Linked project template: ${tpl.shortName}`);
  };

  const handleClearProjectTemplate = () => {
    setSelectedTemplateId(null);
    setTemplateModalOpen(false);
    showToast('Project template unlinked');
  };

  const createStepNode = (category: StepCategory, x: number, y: number): WorkflowNode => {
    const slotNum = String(Math.floor(89240 + Math.random() * 9000));
    const meta = CATEGORY_META[category];
    return {
      id: `node-${slotNum}-${Date.now()}`,
      slotNumber: slotNum,
      label: `${meta.paletteLabel} Step`,
      category,
      description: 'Configure workflow step details and automated notices',
      assignedRole: 'All',
      assignedUser: 'Unassigned',
      badgeRole: 'Dispatcher',
      slaExpiration: '30m',
      automatedActions: 'Send Email',
      mandatoryTasks: [],
      autoTransitionOnTasksComplete: true,
      x,
      y,
      notices: [],
    };
  };

  const handleAddStep = (category: StepCategory) => {
    const offset = nodes.length * 36;
    const newNode = createStepNode(category, 112 + (offset % 260), 78 + (offset % 220));
    setNodes((prev) => [...prev, newNode]);
    setSelectedNodeId(newNode.id);
    setSelectedEdgeId(null);
    setEditingNotice(null);
    setRecipientPickerOpen(false);
    setActiveTab('details');
  };

  const handleDropNewStep = (category: StepCategory, x: number, y: number) => {
    const newNode = createStepNode(category, x, y);
    setNodes((prev) => [...prev, newNode]);
    setSelectedNodeId(newNode.id);
    setSelectedEdgeId(null);
    setEditingNotice(null);
    setRecipientPickerOpen(false);
    setActiveTab('details');
  };

  const handleMoveNode = (nodeId: string, x: number, y: number) => {
    setNodes((prev) => prev.map((n) => (n.id === nodeId ? { ...n, x, y } : n)));
  };

  const handleConnectNodes = (fromId: string, toId: string) => {
    const existing = edges.find((e) => e.from === fromId && e.to === toId);
    if (existing) {
      setSelectedNodeId(null);
      setSelectedEdgeId(existing.id);
      setTransitionTab('details');
      return;
    }
    const ruleNum = String(902 + edges.length);
    const newEdge: WorkflowEdge = {
      id: `edge-${fromId}-${toId}-${Date.now()}`,
      ruleNumber: ruleNum,
      from: fromId,
      to: toId,
      label: 'Complete',
      description: 'Transition triggered when step is complete',
      nature: 'forward',
      notices: [],
    };
    setEdges((prev) => [...prev, newEdge]);
    setSelectedNodeId(null);
    setSelectedEdgeId(newEdge.id);
    setTransitionTab('details');
    setEditingNotice(null);
    setRecipientPickerOpen(false);
    showToast(`Created Transition Rule #${ruleNum}`);
  };

  const handleLoadQuickTemplate = (templateKey: 'universal' | 'hvac' | 'hospital') => {
    const tpl = WORKFLOW_TEMPLATES[templateKey];
    setNodes(
      tpl.nodes.map((n) => ({ ...n, mandatoryTasks: n.mandatoryTasks.map((t) => ({ ...t })) }))
    );
    setEdges(tpl.edges.map((e) => ({ ...e, notices: e.notices.map((nt) => ({ ...nt })) })));
    setSelectedNodeId(tpl.nodes[0]?.id ?? null);
    setSelectedEdgeId(null);
    setEditingNotice(null);
    setRecipientPickerOpen(false);
    showToast('Loaded workflow states — click any node or transition arrow to edit');
  };

  const handleClearBoard = () => {
    setNodes([]);
    setEdges([]);
    setSelectedNodeId(null);
    setSelectedEdgeId(null);
    setEditingNotice(null);
    setRecipientPickerOpen(false);
    showToast('Cleared workflow board');
  };

  const handleUpdateNode = (updated: WorkflowNode) => {
    setNodes((prev) => prev.map((n) => (n.id === updated.id ? updated : n)));
  };

  const handleUpdateEdge = (updated: WorkflowEdge) => {
    setEdges((prev) => prev.map((e) => (e.id === updated.id ? updated : e)));
  };

  const handleDeleteEdge = (edgeId: string) => {
    setEdges((prev) => prev.filter((e) => e.id !== edgeId));
    setSelectedEdgeId(null);
    setEditingNotice(null);
    setRecipientPickerOpen(false);
    showToast('Deleted transition rule');
  };

  const handleToggleTaskCompletion = (nodeId: string, taskId: string) => {
    const targetNode = nodes.find((n) => n.id === nodeId);
    if (!targetNode) return;

    const updatedTasks = targetNode.mandatoryTasks.map((t) =>
      t.id === taskId ? { ...t, completed: !t.completed } : t
    );

    const updatedNode: WorkflowNode = {
      ...targetNode,
      mandatoryTasks: updatedTasks,
    };

    setNodes((prev) => prev.map((n) => (n.id === nodeId ? updatedNode : n)));

    const allDone =
      updatedTasks.length > 0 && updatedTasks.every((t) => Boolean(t.completed));

    if (allDone && updatedNode.autoTransitionOnTasksComplete) {
      const explicitTarget = updatedNode.autoTransitionTargetNodeId
        ? nodes.find((n) => n.id === updatedNode.autoTransitionTargetNodeId)
        : undefined;
      const outgoingEdge = edges.find((e) => e.from === nodeId && e.nature === 'forward');
      const connectedTarget = outgoingEdge
        ? nodes.find((n) => n.id === outgoingEdge.to)
        : undefined;
      const nextNode = explicitTarget ?? connectedTarget;

      if (nextNode) {
        setSelectedEdgeId(null);
        setSelectedNodeId(nextNode.id);
        showToast(
          `Mandatory tasks complete — auto-transitioned from "${updatedNode.label}" to "${nextNode.label}"`
        );
      } else {
        showToast(
          `All mandatory tasks complete on "${updatedNode.label}" (connect a next step to auto-transition)`
        );
      }
    }
  };

  const handleDeleteNode = (nodeId: string) => {
    setNodes((prev) => prev.filter((n) => n.id !== nodeId));
    setEdges((prev) => prev.filter((e) => e.from !== nodeId && e.to !== nodeId));
    setSelectedNodeId(null);
    setEditingNotice(null);
    setRecipientPickerOpen(false);
    showToast('Deleted workflow slot');
  };

  const handleToggleNodeNoticeEnabled = (noticeId: string) => {
    if (!selectedNode) return;
    handleUpdateNode({
      ...selectedNode,
      notices: selectedNode.notices.map((n) =>
        n.id === noticeId ? { ...n, enabled: !n.enabled } : n
      ),
    });
  };

  const handleToggleEdgeNoticeEnabled = (noticeId: string) => {
    if (!selectedEdge) return;
    handleUpdateEdge({
      ...selectedEdge,
      notices: selectedEdge.notices.map((n) =>
        n.id === noticeId ? { ...n, enabled: !n.enabled } : n
      ),
    });
  };

  const handleSaveNoticeEdit = () => {
    if (!editingNotice) return;
    const finalized = buildNoticeSummaries(editingNotice.draft);

    if (editingNotice.owner === 'node' && selectedNode) {
      const updatedNotices =
        editingNotice.mode === 'new'
          ? [...selectedNode.notices, finalized]
          : selectedNode.notices.map((n) => (n.id === finalized.id ? finalized : n));
      handleUpdateNode({ ...selectedNode, notices: updatedNotices });
      setActiveTab('notices');
    } else if (editingNotice.owner === 'edge' && selectedEdge) {
      const updatedNotices =
        editingNotice.mode === 'new'
          ? [...selectedEdge.notices, finalized]
          : selectedEdge.notices.map((n) => (n.id === finalized.id ? finalized : n));
      handleUpdateEdge({ ...selectedEdge, notices: updatedNotices });
      setTransitionTab('notices');
    }

    setEditingNotice(null);
    setRecipientPickerOpen(false);
    showToast(editingNotice.mode === 'new' ? 'Notice added' : 'Notice updated');
  };

  const handleAddRecipient = (recipient: SelectedPersonRecipient) => {
    if (!editingNotice) return;
    const exists = editingNotice.draft.people.some(
      (p) => p.contactId === recipient.contactId
    );
    const nextPeople = exists
      ? editingNotice.draft.people.map((p) =>
          p.contactId === recipient.contactId ? recipient : p
        )
      : [...editingNotice.draft.people, recipient];

    setEditingNotice({
      ...editingNotice,
      draft: {
        ...editingNotice.draft,
        sendToPeople: true,
        people: nextPeople,
      },
    });
    setRecipientPickerOpen(false);
    showToast(`Added ${recipient.name}`);
  };

  const handleAddContactMethod = (
    contactId: string,
    method: { label: string; value: string; type: 'Text message' | 'Email' }
  ) => {
    setContacts((prev) =>
      prev.map((c) =>
        c.id === contactId
          ? {
              ...c,
              methods: [...c.methods, { id: `m-${Date.now()}`, ...method }],
            }
          : c
      )
    );
  };

  return (
    <AppShell
      workflowId="{id}"
      sidebarOpen={sidebarOpen}
      onToggleSidebar={() => setSidebarOpen((o) => !o)}
      phoneConnected={phoneConnected}
      onTogglePhone={() => setPhoneConnected((c) => !c)}
    >
      {sidebarOpen && (
        <PaletteSidebar
          selectedTemplate={selectedTemplate}
          onOpenTemplatePicker={() => setTemplateModalOpen(true)}
          onClearTemplate={handleClearProjectTemplate}
          appliesTo={appliesTo}
          onToggleAppliesTo={(item) =>
            setAppliesTo((prev) =>
              prev.includes(item) ? prev.filter((i) => i !== item) : [...prev, item]
            )
          }
          onAddStep={handleAddStep}
          onLoadQuickTemplate={handleLoadQuickTemplate}
          onClearBoard={handleClearBoard}
        />
      )}

      <WorkflowCanvas
        nodes={nodes}
        edges={edges}
        selectedNodeId={selectedNodeId}
        selectedEdgeId={selectedEdgeId}
        onSelectNode={(id) => {
          setSelectedNodeId(id);
          if (id) setSelectedEdgeId(null);
          if (id !== selectedNodeId) {
            setEditingNotice(null);
            setRecipientPickerOpen(false);
          }
        }}
        onSelectEdge={(id) => {
          setSelectedEdgeId(id);
          if (id) setSelectedNodeId(null);
          if (id !== selectedEdgeId) {
            setEditingNotice(null);
            setRecipientPickerOpen(false);
          }
        }}
        onMoveNode={handleMoveNode}
        onDropNewStep={handleDropNewStep}
        onConnectNodes={handleConnectNodes}
      />

      {selectedNode && !selectedEdge && (
        <NodeInspector
          node={selectedNode}
          allNodes={nodes}
          selectedTemplate={selectedTemplate}
          onOpenTemplatePicker={() => setTemplateModalOpen(true)}
          activeTab={activeTab}
          onChangeTab={(tab) => {
            setActiveTab(tab);
            setEditingNotice(null);
            setRecipientPickerOpen(false);
          }}
          editingNotice={
            editingNotice?.owner === 'node'
              ? { mode: editingNotice.mode, draft: editingNotice.draft }
              : null
          }
          onStartNewNotice={() =>
            setEditingNotice({
              owner: 'node',
              mode: 'new',
              draft: createNewNoticeDraft(selectedNode.label),
            })
          }
          onStartEditNotice={(notice) =>
            setEditingNotice({
              owner: 'node',
              mode: 'edit',
              draft: {
                ...notice,
                roles: [...notice.roles],
                people: [...notice.people],
                otherEmailAddresses: [...notice.otherEmailAddresses],
                channels: { ...notice.channels },
              },
            })
          }
          onChangeNoticeDraft={(draft) =>
            setEditingNotice((prev) => (prev ? { ...prev, draft } : null))
          }
          onCancelNoticeEdit={() => {
            setEditingNotice(null);
            setRecipientPickerOpen(false);
          }}
          onSaveNoticeEdit={handleSaveNoticeEdit}
          onOpenRecipientPicker={() => setRecipientPickerOpen(true)}
          onToggleNoticeEnabled={handleToggleNodeNoticeEnabled}
          onUpdateNode={handleUpdateNode}
          onToggleTaskCompletion={handleToggleTaskCompletion}
          onDeleteNode={handleDeleteNode}
          onSaveChanges={() => showToast(`Saved changes to #${selectedNode.slotNumber}`)}
          onCancelChanges={() => {
            setEditingNotice(null);
            setRecipientPickerOpen(false);
            showToast('Changes discarded');
          }}
        />
      )}

      {selectedEdge && (
        <TransitionInspector
          edge={selectedEdge}
          nodes={nodes}
          activeTab={transitionTab}
          onChangeTab={(tab) => {
            setTransitionTab(tab);
            setEditingNotice(null);
            setRecipientPickerOpen(false);
          }}
          editingNotice={
            editingNotice?.owner === 'edge'
              ? { mode: editingNotice.mode, draft: editingNotice.draft }
              : null
          }
          onStartNewNotice={() => {
            const toNode = nodes.find((n) => n.id === selectedEdge.to);
            setEditingNotice({
              owner: 'edge',
              mode: 'new',
              draft: createNewNoticeDraft(toNode?.label ?? 'Page Idea'),
            });
          }}
          onStartEditNotice={(notice) =>
            setEditingNotice({
              owner: 'edge',
              mode: 'edit',
              draft: {
                ...notice,
                roles: [...notice.roles],
                people: [...notice.people],
                otherEmailAddresses: [...notice.otherEmailAddresses],
                channels: { ...notice.channels },
              },
            })
          }
          onChangeNoticeDraft={(draft) =>
            setEditingNotice((prev) => (prev ? { ...prev, draft } : null))
          }
          onCancelNoticeEdit={() => {
            setEditingNotice(null);
            setRecipientPickerOpen(false);
          }}
          onSaveNoticeEdit={handleSaveNoticeEdit}
          onOpenRecipientPicker={() => setRecipientPickerOpen(true)}
          onToggleNoticeEnabled={handleToggleEdgeNoticeEnabled}
          onUpdateEdge={handleUpdateEdge}
          onDeleteEdge={handleDeleteEdge}
          onSaveChanges={() =>
            showToast(`Saved Transition Rule #${selectedEdge.ruleNumber}`)
          }
          onCancelChanges={() => {
            setEditingNotice(null);
            setRecipientPickerOpen(false);
            showToast('Changes discarded');
          }}
        />
      )}

      {recipientPickerOpen && (
        <RecipientPickerDrawer
          contacts={contacts}
          onAddContactMethod={handleAddContactMethod}
          onClose={() => setRecipientPickerOpen(false)}
          onConfirm={handleAddRecipient}
        />
      )}

      {templateModalOpen && (
        <ProjectTemplateModal
          templates={PROJECT_TEMPLATES}
          selectedTemplateId={selectedTemplateId}
          onSelectTemplate={handleSelectProjectTemplate}
          onClearTemplate={handleClearProjectTemplate}
          onClose={() => setTemplateModalOpen(false)}
        />
      )}

      {/* Subtle Toast Notification */}
      {toast && (
        <div className="pointer-events-none fixed bottom-5 left-1/2 -translate-x-1/2 z-50 rounded-lg bg-[#111827] px-4 py-2 text-[12px] font-medium text-white shadow-lg">
          {toast}
        </div>
      )}
    </AppShell>
  );
}

export default App;
