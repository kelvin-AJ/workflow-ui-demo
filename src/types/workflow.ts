export type StepCategory = 'Initial' | 'Active' | 'Paused' | 'Done' | 'Cancelled';

export type WorkflowTargetItem = 'Projects' | 'Tasks' | 'Layouts' | 'Pages';

export type NoticeTrigger = 'On Assignment' | 'On Completion' | 'On Expiration';

export type NoticeChannel =
  | 'In-app'
  | 'Message'
  | 'Email'
  | 'Webhook'
  | 'Google Chat Webhook'
  | 'Other email addresses';

export interface ProjectTemplateTask {
  id: string;
  title: string;
  phase?: string;
}

export interface ProjectTemplate {
  id: string;
  name: string;
  shortName: string;
  category: string;
  tasks: ProjectTemplateTask[];
}

export interface MandatoryTaskItem {
  id: string;
  title: string;
  fromTemplateId?: string;
  completed?: boolean;
}

export interface ContactMethod {
  id: string;
  label: string;
  value: string;
  type: 'Text message' | 'Email' | 'Phone';
}

export interface DirectoryContact {
  id: string;
  name: string;
  entityType: 'Simple Person' | 'Business';
  organization: string;
  methods: ContactMethod[];
}

export interface SelectedPersonRecipient {
  contactId: string;
  name: string;
  methodIds: string[];
}

export interface NoticeConfig {
  id: string;
  name: string;
  enabled: boolean;
  trigger: NoticeTrigger;
  expiryAmount?: number;
  expiryUnit?: 'minutes' | 'hours' | 'days';
  expiryDirection?: 'before expiration' | 'after expiration' | 'after assignment';
  whenSummary: string;
  toSummary: string;
  viaBadges: Array<'In-app' | 'Email' | 'Webhook' | 'Message'>;
  sendToAssigned: boolean;
  sendToRoles: boolean;
  roles: string[];
  sendToPeople: boolean;
  people: SelectedPersonRecipient[];
  channels: {
    inApp: boolean;
    message: boolean;
    googleChatWebhook: boolean;
    otherEmails: boolean;
  };
  otherEmailAddresses: string[];
  messageSubject: string;
  messageBody: string;
}

export interface WorkflowNode {
  id: string;
  slotNumber: string;
  label: string;
  category: StepCategory;
  description: string;
  assignedRole: string;
  assignedUser: string;
  badgeRole: string;
  slaExpiration: string;
  automatedActions: string;
  mandatoryTasks: MandatoryTaskItem[];
  autoTransitionOnTasksComplete: boolean;
  autoTransitionTargetNodeId?: string;
  x: number;
  y: number;
  transitionSubtitle?: string;
  notices: NoticeConfig[];
}

export type TransitionNature = 'forward' | 'send-back';

export interface WorkflowEdge {
  id: string;
  ruleNumber: string;
  from: string;
  to: string;
  label: string;
  description: string;
  nature: TransitionNature;
  notices: NoticeConfig[];
}
