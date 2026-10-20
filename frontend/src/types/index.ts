export type UserRole = 'admin' | 'coordinator' | 'caregiver';

export interface User {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  organizationId: string;
  avatarUrl?: string;
  phone?: string;
  specialties?: string[];
  status: 'active' | 'inactive';
}

export interface Organization {
  id: string;
  name: string;
  recipientName: string;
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
    dailyBriefingTime: string;
  };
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

export interface Task {
  id: string;
  organizationId: string;
  title: string;
  description: string;
  category: TaskCategory;
  priority: TaskPriority;
  status: TaskStatus;
  dueTime: string;
  estimatedMinutes?: number;
  assignedCaregiverId?: string;
  assignedCaregiverName?: string;
  createdById: string;
  createdByName: string;
  completedAt?: string;
  completionNotes?: string;
  completedById?: string;
  tags?: string[];
  createdAt: string;
  updatedAt: string;
}

export interface Appointment {
  id: string;
  organizationId: string;
  title: string;
  description?: string;
  location: string;
  startTime: string;
  endTime: string;
  assignedCaregiverId?: string;
  assignedCaregiverName?: string;
  providerName?: string;
  providerPhone?: string;
  transportationRequired: boolean;
  notes?: string;
  status: 'scheduled' | 'in_progress' | 'completed' | 'cancelled';
  linkedTaskId?: string;
  createdAt: string;
  updatedAt: string;
}

export interface Handoff {
  id: string;
  organizationId: string;
  fromCaregiverId: string;
  fromCaregiverName: string;
  toCaregiverId: string;
  toCaregiverName: string;
  shiftStart: string;
  shiftEnd: string;
  status: 'pending_acknowledgement' | 'acknowledged';
  summary: string;
  observations: string;
  outstandingTasks: string[];
  acknowledgedAt?: string;
  acknowledgementNotes?: string;
  createdAt: string;
  updatedAt: string;
}

export interface Notification {
  id: string;
  organizationId: string;
  userId: string;
  type: string;
  title: string;
  message: string;
  isRead: boolean;
  linkUrl?: string;
  entityId?: string;
  entityType?: string;
  createdAt: string;
}

export interface AuditLog {
  id: string;
  organizationId: string;
  userId: string;
  userName: string;
  action: string;
  entityType: string;
  entityId: string;
  summary: string;
  metadata?: Record<string, any>;
  timestamp: string;
}

export interface AIProposal {
  id: string;
  organizationId: string;
  createdById: string;
  type: 'create_task' | 'reassign_task' | 'update_task_status' | 'schedule_appointment';
  status: 'pending' | 'approved' | 'rejected' | 'executed';
  title: string;
  rationale: string;
  payload: Record<string, any>;
  executedResult?: Record<string, any>;
  reviewedAt?: string;
  reviewedById?: string;
  createdAt: string;
}

export interface ConversationMessage {
  id: string;
  role: 'user' | 'assistant' | 'system';
  content: string;
  timestamp: string;
  proposal?: AIProposal;
}

export interface TeamMemberWithWorkload extends User {
  workload: {
    activeTasksCount: number;
    urgentTasksCount: number;
    completedTodayCount: number;
    estimatedActiveMinutes: number;
    appointmentsCount: number;
    level: 'low' | 'moderate' | 'high' | 'overloaded';
    hasAvailability: boolean;
  };
}

export interface DailySummaryData {
  organizationName: string;
  recipientName: string;
  date: string;
  isDemoSimulation: boolean;
  facts: {
    completedTasksCount: number;
    pendingTasksCount: number;
    overdueTasksCount: number;
    unassignedTasksCount: number;
    completedTasks: Array<{ id: string; title: string; caregiver: string; completedAt?: string }>;
    pendingTasks: Array<{ id: string; title: string; caregiver: string; dueTime: string; priority: string }>;
    overdueTasks: Array<{ id: string; title: string; caregiver: string; dueTime: string; priority: string }>;
    upcomingAppointments: Array<{ id: string; title: string; location: string; startTime: string; caregiver: string }>;
    recentHandoff?: {
      from: string;
      to: string;
      status: string;
      summary: string;
      observations: string;
    };
  };
  aiRecommendations: string[];
  executiveBrief: string;
}
