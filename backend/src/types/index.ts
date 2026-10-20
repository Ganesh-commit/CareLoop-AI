export type UserRole = 'admin' | 'coordinator' | 'caregiver';

export interface IUser {
  id: string;
  name: string;
  email: string;
  password?: string;
  role: UserRole;
  organizationId: string;
  avatarUrl?: string;
  phone?: string;
  specialties?: string[];
  status: 'active' | 'inactive';
  createdAt: Date;
  updatedAt: Date;
}

export interface IOrganization {
  id: string;
  name: string;
  recipientName: string; // The person being cared for (e.g. "Eleanor Vance")
  recipientAge?: number;
  recipientNotes?: string;
  emergencyContact?: {
    name: string;
    relationship: string;
    phone: string;
  };
  settings: {
    timezone: string;
    notificationChannels: {
      inApp: boolean;
      email: boolean;
      sms: boolean;
    };
    dailyBriefingTime: string; // e.g. "08:00"
  };
  createdAt: Date;
  updatedAt: Date;
}

export type TaskPriority = 'low' | 'medium' | 'high' | 'urgent';
export type TaskStatus = 'pending' | 'in_progress' | 'completed' | 'cancelled';
export type TaskCategory = 
  | 'medication' 
  | 'nutrition' 
  | 'mobility' 
  | 'household' 
  | 'transportation' 
  | 'hygiene' 
  | 'social' 
  | 'administrative';

export interface ITask {
  id: string;
  organizationId: string;
  title: string;
  description: string;
  category: TaskCategory;
  priority: TaskPriority;
  status: TaskStatus;
  dueTime: Date;
  estimatedMinutes?: number;
  assignedCaregiverId?: string | null; // Optional if unassigned
  assignedCaregiverName?: string;
  createdById: string;
  createdByName: string;
  completedAt?: Date;
  completionNotes?: string;
  completedById?: string;
  tags?: string[];
  createdAt: Date;
  updatedAt: Date;
}

export interface IAppointment {
  id: string;
  organizationId: string;
  title: string;
  description?: string;
  location: string;
  startTime: Date;
  endTime: Date;
  assignedCaregiverId?: string | null;
  assignedCaregiverName?: string;
  providerName?: string; // e.g., "Dr. Katherine Shaw (Neurology)"
  providerPhone?: string;
  transportationRequired: boolean;
  notes?: string;
  status: 'scheduled' | 'in_progress' | 'completed' | 'cancelled';
  linkedTaskId?: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface IHandoff {
  id: string;
  organizationId: string;
  fromCaregiverId: string;
  fromCaregiverName: string;
  toCaregiverId: string;
  toCaregiverName: string;
  shiftStart: Date;
  shiftEnd: Date;
  status: 'pending_acknowledgement' | 'acknowledged';
  summary: string;
  observations: string; // Non-clinical observations (e.g., mood, appetite, mobility)
  outstandingTasks: string[];
  acknowledgedAt?: Date;
  acknowledgementNotes?: string;
  createdAt: Date;
  updatedAt: Date;
}

export type NotificationType = 
  | 'task_assigned' 
  | 'task_completed' 
  | 'task_overdue' 
  | 'handoff_created' 
  | 'handoff_acknowledged' 
  | 'coverage_alert' 
  | 'ai_proposal_ready';

export interface INotification {
  id: string;
  organizationId: string;
  userId: string;
  type: NotificationType;
  title: string;
  message: string;
  isRead: boolean;
  linkUrl?: string;
  entityId?: string;
  entityType?: 'task' | 'appointment' | 'handoff' | 'proposal';
  createdAt: Date;
}

export interface IAuditLog {
  id: string;
  organizationId: string;
  userId: string;
  userName: string;
  action: string;
  entityType: 'task' | 'appointment' | 'handoff' | 'user' | 'organization' | 'ai_proposal';
  entityId: string;
  summary: string;
  metadata?: Record<string, any>;
  timestamp: Date;
}

export interface IAIProposal {
  id: string;
  organizationId: string;
  createdById: string;
  type: 'create_task' | 'reassign_task' | 'update_task_status' | 'schedule_appointment';
  status: 'pending' | 'approved' | 'rejected' | 'executed';
  title: string;
  rationale: string;
  payload: Record<string, any>;
  executedResult?: Record<string, any>;
  reviewedAt?: Date;
  reviewedById?: string;
  createdAt: Date;
}

export interface IConversationMessage {
  id: string;
  role: 'user' | 'assistant' | 'system';
  content: string;
  timestamp: Date;
  toolCalls?: Array<{
    name: string;
    args: Record<string, any>;
    result?: any;
  }>;
  proposal?: IAIProposal;
}

export interface IConversation {
  id: string;
  organizationId: string;
  userId: string;
  messages: IConversationMessage[];
  createdAt: Date;
  updatedAt: Date;
}
