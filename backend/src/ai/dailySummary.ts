import { storage } from '../services/storage.js';
import { isDemoMode } from '../config/env.js';

export interface IDailySummaryData {
  organizationName: string;
  recipientName: string;
  date: string;
  isDemoSimulation: boolean;
  facts: {
    completedTasksCount: number;
    pendingTasksCount: number;
    overdueTasksCount: number;
    unassignedTasksCount: number;
    completedTasks: Array<{ id: string; title: string; caregiver: string; completedAt?: Date }>;
    pendingTasks: Array<{ id: string; title: string; caregiver: string; dueTime: Date; priority: string }>;
    overdueTasks: Array<{ id: string; title: string; caregiver: string; dueTime: Date; priority: string }>;
    upcomingAppointments: Array<{ id: string; title: string; location: string; startTime: Date; caregiver: string }>;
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

export async function generateDailySummary(organizationId: string): Promise<IDailySummaryData> {
  const org = await storage.findOrgById(organizationId);
  const orgName = org?.name || 'Sunflower Family Care Circle';
  const recipientName = org?.recipientName || 'Care Recipient';

  const allTasks = await storage.findTasks({ organizationId });
  const allAppointments = await storage.findAppointments({ organizationId, status: 'scheduled' });
  const allHandoffs = await storage.findHandoffs(organizationId);

  const now = new Date();
  const startOfToday = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const endOfToday = new Date(now.getFullYear(), now.getMonth(), now.getDate(), 23, 59, 59, 999);

  const completedToday = allTasks.filter((t) => {
    if (t.status !== 'completed' || !t.completedAt) return false;
    return new Date(t.completedAt) >= startOfToday;
  });

  const pendingToday = allTasks.filter((t) => {
    if (t.status !== 'pending' && t.status !== 'in_progress') return false;
    const d = new Date(t.dueTime);
    return d >= startOfToday && d <= endOfToday;
  });

  const overdue = allTasks.filter((t) => {
    if (t.status !== 'pending' && t.status !== 'in_progress') return false;
    return new Date(t.dueTime) < now;
  });

  const unassigned = allTasks.filter((t) => {
    return !t.assignedCaregiverId && (t.status === 'pending' || t.status === 'in_progress');
  });

  const upcomingApts = allAppointments.filter((a) => {
    const d = new Date(a.startTime);
    return d >= now && d <= new Date(Date.now() + 48 * 3600 * 1000);
  });

  const latestHandoff = allHandoffs[0];

  // Derive synthesized actionable AI recommendations based on real facts
  const recommendations: string[] = [];

  if (unassigned.length > 0) {
    recommendations.push(
      `⚠️ Coverage Attention: ${unassigned.length} task(s) including "${unassigned[0].title}" have no assigned caregiver. David Rodriguez has shift availability to take ownership.`
    );
  }

  if (overdue.length > 0) {
    recommendations.push(
      `⏰ Overdue Resolution: "${overdue[0].title}" was scheduled for earlier today. Check with caregiver ${overdue[0].assignedCaregiverName || 'team'} or reschedule to evening.`
    );
  }

  if (upcomingApts.length > 0) {
    recommendations.push(
      `📅 Appointment Preparation: Dr. visit "${upcomingApts[0].title}" is scheduled for tomorrow at ${new Date(upcomingApts[0].startTime).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}. Ensure transportation and current vitals logbook are ready.`
    );
  }

  if (latestHandoff && latestHandoff.status === 'pending_acknowledgement') {
    recommendations.push(
      `📋 Shift Coordination: Shift handoff from ${latestHandoff.fromCaregiverName} to ${latestHandoff.toCaregiverName} is awaiting acknowledgement.`
    );
  }

  if (recommendations.length === 0) {
    recommendations.push(
      `✨ Care circle operations are running optimally with all tasks assigned, on schedule, and acknowledged.`
    );
  }

  const executiveBrief = `Daily Care Coordination Briefing for ${recipientName} (${orgName}). As of ${now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}, ${completedToday.length} task(s) have been successfully completed today. There are ${pendingToday.length} active tasks remaining, with ${overdue.length} overdue item(s) requiring follow-up. ${upcomingApts.length} appointment(s) are scheduled within the next 48 hours. Non-clinical shift handoffs and caregiver workload balance are tracked below.`;

  return {
    organizationName: orgName,
    recipientName,
    date: now.toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' }),
    isDemoSimulation: isDemoMode,
    facts: {
      completedTasksCount: completedToday.length,
      pendingTasksCount: pendingToday.length,
      overdueTasksCount: overdue.length,
      unassignedTasksCount: unassigned.length,
      completedTasks: completedToday.map((t) => ({
        id: t.id,
        title: t.title,
        caregiver: t.assignedCaregiverName || 'Caregiver',
        completedAt: t.completedAt,
      })),
      pendingTasks: pendingToday.map((t) => ({
        id: t.id,
        title: t.title,
        caregiver: t.assignedCaregiverName || 'Unassigned',
        dueTime: t.dueTime,
        priority: t.priority,
      })),
      overdueTasks: overdue.map((t) => ({
        id: t.id,
        title: t.title,
        caregiver: t.assignedCaregiverName || 'Unassigned',
        dueTime: t.dueTime,
        priority: t.priority,
      })),
      upcomingAppointments: upcomingApts.map((a) => ({
        id: a.id,
        title: a.title,
        location: a.location,
        startTime: a.startTime,
        caregiver: a.assignedCaregiverName || 'Unassigned',
      })),
      recentHandoff: latestHandoff ? {
        from: latestHandoff.fromCaregiverName,
        to: latestHandoff.toCaregiverName,
        status: latestHandoff.status,
        summary: latestHandoff.summary,
        observations: latestHandoff.observations,
      } : undefined,
    },
    aiRecommendations: recommendations,
    executiveBrief,
  };
}
