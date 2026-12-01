import { storage } from '../services/storage.js';
export async function getTeamMembers(req, res) {
    const orgId = req.organizationId;
    const members = await storage.listUsersByOrg(orgId);
    const tasks = await storage.findTasks({ organizationId: orgId });
    const appointments = await storage.findAppointments({ organizationId: orgId, status: 'scheduled' });
    const now = new Date();
    const startOfToday = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    const membersWithWorkload = members.map((member) => {
        const memberTasks = tasks.filter((t) => t.assignedCaregiverId === member.id);
        const activeTasks = memberTasks.filter((t) => t.status === 'pending' || t.status === 'in_progress');
        const urgentCount = activeTasks.filter((t) => t.priority === 'urgent' || t.priority === 'high').length;
        const completedToday = memberTasks.filter((t) => {
            if (t.status !== 'completed' || !t.completedAt)
                return false;
            return new Date(t.completedAt) >= startOfToday;
        }).length;
        const estimatedActiveMinutes = activeTasks.reduce((sum, t) => sum + (t.estimatedMinutes || 30), 0);
        const memberAppointments = appointments.filter((a) => a.assignedCaregiverId === member.id);
        // Workload level
        let workloadLevel = 'low';
        if (activeTasks.length >= 5 || estimatedActiveMinutes >= 240) {
            workloadLevel = 'overloaded';
        }
        else if (activeTasks.length >= 3 || estimatedActiveMinutes >= 150) {
            workloadLevel = 'high';
        }
        else if (activeTasks.length >= 1) {
            workloadLevel = 'moderate';
        }
        return {
            id: member.id,
            name: member.name,
            email: member.email,
            role: member.role,
            avatarUrl: member.avatarUrl,
            phone: member.phone,
            specialties: member.specialties || [],
            status: member.status,
            workload: {
                activeTasksCount: activeTasks.length,
                urgentTasksCount: urgentCount,
                completedTodayCount: completedToday,
                estimatedActiveMinutes,
                appointmentsCount: memberAppointments.length,
                level: workloadLevel,
                hasAvailability: activeTasks.length < 4 && memberAppointments.length < 2,
            },
        };
    });
    // Calculate unassigned tasks
    const unassignedTasks = tasks.filter((t) => !t.assignedCaregiverId && (t.status === 'pending' || t.status === 'in_progress'));
    res.json({
        success: true,
        data: {
            members: membersWithWorkload,
            unassignedTasksCount: unassignedTasks.length,
        },
    });
}
