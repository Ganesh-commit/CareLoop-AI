import bcrypt from 'bcryptjs';
// Pre-hashed "Password123!" using bcrypt
const DEMO_PASSWORD_HASH = bcrypt.hashSync('Password123!', 10);
export const DEMO_ORG_ID = 'org-sunflower-01';
export const initialOrganizations = [
    {
        id: DEMO_ORG_ID,
        name: 'Sunflower Family Care Circle',
        recipientName: 'Eleanor Vance',
        recipientAge: 79,
        recipientNotes: 'Mild cognitive decline, uses walker for distances over 50ft, loves afternoon chamomile tea and crossword puzzles. Non-clinical non-medical daily support.',
        emergencyContact: {
            name: 'Sarah Jenkins',
            relationship: 'Daughter / Guardian',
            phone: '+1 (555) 234-5678',
        },
        settings: {
            timezone: 'America/New_York',
            notificationChannels: {
                inApp: true,
                email: true,
                sms: false,
            },
            dailyBriefingTime: '08:00',
        },
        createdAt: new Date(Date.now() - 30 * 24 * 3600 * 1000),
        updatedAt: new Date(Date.now() - 1 * 24 * 3600 * 1000),
    },
];
export const initialUsers = [
    {
        id: 'usr-admin-01',
        name: 'Sarah Jenkins',
        email: 'admin@careloop.local',
        password: DEMO_PASSWORD_HASH,
        role: 'admin',
        organizationId: DEMO_ORG_ID,
        avatarUrl: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&q=80&w=256',
        phone: '+1 (555) 234-5678',
        specialties: ['Family Guardian', 'Care Coordination', 'Logistics'],
        status: 'active',
        createdAt: new Date(Date.now() - 30 * 24 * 3600 * 1000),
        updatedAt: new Date(Date.now() - 2 * 24 * 3600 * 1000),
    },
    {
        id: 'usr-coord-01',
        name: 'Marcus Chen',
        email: 'coordinator@careloop.local',
        password: DEMO_PASSWORD_HASH,
        role: 'coordinator',
        organizationId: DEMO_ORG_ID,
        avatarUrl: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&q=80&w=256',
        phone: '+1 (555) 345-6789',
        specialties: ['Scheduling', 'Caregiver Roster', 'Handoff Reviews'],
        status: 'active',
        createdAt: new Date(Date.now() - 28 * 24 * 3600 * 1000),
        updatedAt: new Date(Date.now() - 3 * 24 * 3600 * 1000),
    },
    {
        id: 'usr-cg-01',
        name: 'Maya Patel',
        email: 'caregiver1@careloop.local',
        password: DEMO_PASSWORD_HASH,
        role: 'caregiver',
        organizationId: DEMO_ORG_ID,
        avatarUrl: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&q=80&w=256',
        phone: '+1 (555) 456-7890',
        specialties: ['Morning Routine', 'Meal Prep', 'Mobility Assistance'],
        status: 'active',
        createdAt: new Date(Date.now() - 25 * 24 * 3600 * 1000),
        updatedAt: new Date(Date.now() - 1 * 24 * 3600 * 1000),
    },
    {
        id: 'usr-cg-02',
        name: 'David Rodriguez',
        email: 'caregiver2@careloop.local',
        password: DEMO_PASSWORD_HASH,
        role: 'caregiver',
        organizationId: DEMO_ORG_ID,
        avatarUrl: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&q=80&w=256',
        phone: '+1 (555) 567-8901',
        specialties: ['Evening Routine', 'Transportation', 'Errands'],
        status: 'active',
        createdAt: new Date(Date.now() - 20 * 24 * 3600 * 1000),
        updatedAt: new Date(Date.now() - 1 * 24 * 3600 * 1000),
    },
];
const now = new Date();
const todayMorning = new Date(now.getFullYear(), now.getMonth(), now.getDate(), 9, 0, 0);
const todayNoon = new Date(now.getFullYear(), now.getMonth(), now.getDate(), 12, 30, 0);
const todayAfternoon = new Date(now.getFullYear(), now.getMonth(), now.getDate(), 15, 0, 0);
const todayEvening = new Date(now.getFullYear(), now.getMonth(), now.getDate(), 18, 30, 0);
const yesterday = new Date(Date.now() - 24 * 3600 * 1000);
const tomorrowMorning = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1, 10, 0, 0);
const tomorrowAfternoon = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1, 14, 0, 0);
export const initialTasks = [
    {
        id: 'tsk-01',
        organizationId: DEMO_ORG_ID,
        title: 'Morning Blood Pressure Log & Hydration Check',
        description: 'Check resting blood pressure on the digital cuff and log readings in the logbook. Ensure Eleanor drinks at least 16oz of water with sliced lemon.',
        category: 'medication',
        priority: 'high',
        status: 'completed',
        dueTime: todayMorning,
        estimatedMinutes: 20,
        assignedCaregiverId: 'usr-cg-01',
        assignedCaregiverName: 'Maya Patel',
        createdById: 'usr-coord-01',
        createdByName: 'Marcus Chen',
        completedAt: new Date(todayMorning.getTime() + 15 * 60 * 1000),
        completionNotes: 'BP was 122/78 mmHg, pulse 72 bpm. Drank full glass of water. Eleanor was in great spirits.',
        completedById: 'usr-cg-01',
        tags: ['vital-log', 'morning-routine'],
        createdAt: new Date(yesterday.getTime() - 12 * 3600 * 1000),
        updatedAt: new Date(todayMorning.getTime() + 15 * 60 * 1000),
    },
    {
        id: 'tsk-02',
        organizationId: DEMO_ORG_ID,
        title: 'Pick up Heartburn OTC Medication at CVS',
        description: 'Pick up refill of doctor-approved antacid chewables and gentle saline nasal spray at CVS Pharmacy on 4th & Main.',
        category: 'medication',
        priority: 'medium',
        status: 'in_progress',
        dueTime: todayAfternoon,
        estimatedMinutes: 45,
        assignedCaregiverId: 'usr-cg-02',
        assignedCaregiverName: 'David Rodriguez',
        createdById: 'usr-admin-01',
        createdByName: 'Sarah Jenkins',
        tags: ['errand', 'pharmacy'],
        createdAt: new Date(yesterday.getTime()),
        updatedAt: new Date(),
    },
    {
        id: 'tsk-03',
        organizationId: DEMO_ORG_ID,
        title: 'Grocery Restock: Low-Sodium Broth, Berries & Oats',
        description: 'Weekly organic grocery run at Trader Joe’s: rolled oats, blueberries, low-sodium vegetable broth, unsweetened almond milk, herbal chamomile tea.',
        category: 'nutrition',
        priority: 'medium',
        status: 'pending',
        dueTime: todayEvening,
        estimatedMinutes: 60,
        assignedCaregiverId: 'usr-cg-02',
        assignedCaregiverName: 'David Rodriguez',
        createdById: 'usr-coord-01',
        createdByName: 'Marcus Chen',
        tags: ['groceries', 'nutrition'],
        createdAt: new Date(yesterday.getTime()),
        updatedAt: new Date(yesterday.getTime()),
    },
    {
        id: 'tsk-04',
        organizationId: DEMO_ORG_ID,
        title: 'Afternoon Assisted Garden Walk (30 mins)',
        description: 'Accompany Eleanor on a 25-30 minute gentle walk around the backyard garden. Ensure walker is used and pathway is clear of garden hose.',
        category: 'mobility',
        priority: 'high',
        status: 'pending',
        dueTime: todayNoon,
        estimatedMinutes: 30,
        assignedCaregiverId: 'usr-cg-01',
        assignedCaregiverName: 'Maya Patel',
        createdById: 'usr-coord-01',
        createdByName: 'Marcus Chen',
        tags: ['mobility', 'fresh-air'],
        createdAt: new Date(yesterday.getTime()),
        updatedAt: new Date(yesterday.getTime()),
    },
    {
        id: 'tsk-05',
        organizationId: DEMO_ORG_ID,
        title: 'Living Room Rug Safety Taping & Clutter Clear',
        description: 'Inspect living room rug corners for curling edges; apply double-sided non-slip rug tape to prevent tripping hazard.',
        category: 'household',
        priority: 'urgent',
        status: 'pending',
        dueTime: new Date(todayMorning.getTime() - 2 * 3600 * 1000), // Overdue!
        estimatedMinutes: 25,
        assignedCaregiverId: undefined, // UNASSIGNED!
        assignedCaregiverName: undefined,
        createdById: 'usr-admin-01',
        createdByName: 'Sarah Jenkins',
        tags: ['safety', 'fall-prevention', 'unassigned'],
        createdAt: new Date(yesterday.getTime() - 10 * 3600 * 1000),
        updatedAt: new Date(yesterday.getTime()),
    },
    {
        id: 'tsk-06',
        organizationId: DEMO_ORG_ID,
        title: 'Set up Sunday Family Zoom Call on iPad',
        description: 'Charge Eleanor’s iPad to 100%, test microphone, and position stand on living room side table for 4:00 PM family video check-in.',
        category: 'social',
        priority: 'low',
        status: 'pending',
        dueTime: tomorrowAfternoon,
        estimatedMinutes: 20,
        assignedCaregiverId: 'usr-cg-01',
        assignedCaregiverName: 'Maya Patel',
        createdById: 'usr-admin-01',
        createdByName: 'Sarah Jenkins',
        tags: ['social', 'family'],
        createdAt: new Date(),
        updatedAt: new Date(),
    },
];
export const initialAppointments = [
    {
        id: 'apt-01',
        organizationId: DEMO_ORG_ID,
        title: 'Dr. Miller (Geriatric Wellness Consultation)',
        description: 'Routine 6-month non-clinical care plan checkup and general mobility review.',
        location: 'Metro Health Pavilion, Suite 402, 100 Elm Street',
        startTime: new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1, 10, 30, 0),
        endTime: new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1, 11, 45, 0),
        assignedCaregiverId: 'usr-cg-01',
        assignedCaregiverName: 'Maya Patel',
        providerName: 'Dr. Arthur Miller',
        providerPhone: '+1 (555) 987-6543',
        transportationRequired: true,
        notes: 'Bring current daily vitals logbook and walker. Maya will drive Eleanor.',
        status: 'scheduled',
        createdAt: new Date(Date.now() - 5 * 24 * 3600 * 1000),
        updatedAt: new Date(Date.now() - 1 * 24 * 3600 * 1000),
    },
    {
        id: 'apt-02',
        organizationId: DEMO_ORG_ID,
        title: 'Gentle Physical Therapy & Joint Mobility Session',
        description: 'In-home physical therapy exercise session focusing on knee balance and core stability.',
        location: 'Home - Living Room Area',
        startTime: new Date(now.getFullYear(), now.getMonth(), now.getDate() + 3, 14, 0, 0),
        endTime: new Date(now.getFullYear(), now.getMonth(), now.getDate() + 3, 15, 0, 0),
        assignedCaregiverId: 'usr-cg-02',
        assignedCaregiverName: 'David Rodriguez',
        providerName: 'Elena Rostova, PT',
        providerPhone: '+1 (555) 876-5432',
        transportationRequired: false,
        notes: 'Clear the living room carpet and prepare a glass of iced lemon water.',
        status: 'scheduled',
        createdAt: new Date(Date.now() - 4 * 24 * 3600 * 1000),
        updatedAt: new Date(Date.now() - 2 * 24 * 3600 * 1000),
    },
    {
        id: 'apt-03',
        organizationId: DEMO_ORG_ID,
        title: 'Monthly Care Circle Family Alignment Meeting',
        description: 'Virtual monthly coordination sync between Sarah Jenkins, Marcus Chen, and caregivers.',
        location: 'Google Meet / CareLoop Portal',
        startTime: new Date(now.getFullYear(), now.getMonth(), now.getDate() + 5, 17, 0, 0),
        endTime: new Date(now.getFullYear(), now.getMonth(), now.getDate() + 5, 17, 45, 0),
        assignedCaregiverId: 'usr-coord-01',
        assignedCaregiverName: 'Marcus Chen',
        providerName: 'Care Circle Internal',
        transportationRequired: false,
        notes: 'Review monthly workload balance, schedule upcoming specialist visits, and review shift logs.',
        status: 'scheduled',
        createdAt: new Date(Date.now() - 2 * 24 * 3600 * 1000),
        updatedAt: new Date(Date.now() - 1 * 24 * 3600 * 1000),
    },
];
export const initialHandoffs = [
    {
        id: 'hdf-01',
        organizationId: DEMO_ORG_ID,
        fromCaregiverId: 'usr-cg-01',
        fromCaregiverName: 'Maya Patel',
        toCaregiverId: 'usr-cg-02',
        toCaregiverName: 'David Rodriguez',
        shiftStart: new Date(now.getFullYear(), now.getMonth(), now.getDate(), 7, 0, 0),
        shiftEnd: new Date(now.getFullYear(), now.getMonth(), now.getDate(), 15, 0, 0),
        status: 'pending_acknowledgement',
        summary: 'Morning shift went smoothly. Eleanor completed morning routine and garden walk.',
        observations: 'Eleanor ate full oatmeal bowl with blueberries. Noted slight stiffness in left knee when standing up from reading chair; recommended using armchair handles. Very cheerful mood today, enjoyed listening to classic jazz.',
        outstandingTasks: [
            'Pick up refill at CVS (Task #tsk-02)',
            'Grocery restock at Trader Joe’s (Task #tsk-03)',
            'Check living room rug taping (Task #tsk-05 - Urgent)',
        ],
        createdAt: new Date(now.getFullYear(), now.getMonth(), now.getDate(), 14, 45, 0),
        updatedAt: new Date(now.getFullYear(), now.getMonth(), now.getDate(), 14, 45, 0),
    },
    {
        id: 'hdf-02',
        organizationId: DEMO_ORG_ID,
        fromCaregiverId: 'usr-cg-02',
        fromCaregiverName: 'David Rodriguez',
        toCaregiverId: 'usr-cg-01',
        toCaregiverName: 'Maya Patel',
        shiftStart: new Date(yesterday.getFullYear(), yesterday.getMonth(), yesterday.getDate(), 15, 0, 0),
        shiftEnd: new Date(yesterday.getFullYear(), yesterday.getMonth(), yesterday.getDate(), 22, 0, 0),
        status: 'acknowledged',
        summary: 'Quiet evening shift, dinner was enjoyed, rested by 9:15 PM.',
        observations: 'Eleanor finished roast chicken and mashed sweet potatoes. Watched Jeopardy. Slept comfortably without coughing.',
        outstandingTasks: [],
        acknowledgedAt: new Date(now.getFullYear(), now.getMonth(), now.getDate(), 7, 10, 0),
        acknowledgementNotes: 'Received and reviewed notes. Thank you David! Ready for morning shift.',
        createdAt: new Date(yesterday.getFullYear(), yesterday.getMonth(), yesterday.getDate(), 22, 5, 0),
        updatedAt: new Date(now.getFullYear(), now.getMonth(), now.getDate(), 7, 10, 0),
    },
];
export const initialNotifications = [
    {
        id: 'notif-01',
        organizationId: DEMO_ORG_ID,
        userId: 'usr-cg-02',
        type: 'handoff_created',
        title: 'New Shift Handoff from Maya Patel',
        message: 'Maya submitted the afternoon shift handoff notes. Please review and acknowledge.',
        isRead: false,
        entityId: 'hdf-01',
        entityType: 'handoff',
        createdAt: new Date(now.getFullYear(), now.getMonth(), now.getDate(), 14, 46, 0),
    },
    {
        id: 'notif-02',
        organizationId: DEMO_ORG_ID,
        userId: 'usr-coord-01',
        type: 'coverage_alert',
        title: 'Urgent Task Unassigned: Rug Safety Taping',
        message: 'High-priority task "Living Room Rug Safety Taping" is overdue and has no caregiver assigned.',
        isRead: false,
        entityId: 'tsk-05',
        entityType: 'task',
        createdAt: new Date(now.getFullYear(), now.getMonth(), now.getDate(), 10, 0, 0),
    },
    {
        id: 'notif-03',
        organizationId: DEMO_ORG_ID,
        userId: 'usr-admin-01',
        type: 'task_completed',
        title: 'Task Completed: Morning Vitals',
        message: 'Maya Patel logged blood pressure (122/78 mmHg) and hydration.',
        isRead: true,
        entityId: 'tsk-01',
        entityType: 'task',
        createdAt: new Date(todayMorning.getTime() + 16 * 60 * 1000),
    },
];
export const initialAuditLogs = [
    {
        id: 'aud-01',
        organizationId: DEMO_ORG_ID,
        userId: 'usr-cg-01',
        userName: 'Maya Patel',
        action: 'task_completed',
        entityType: 'task',
        entityId: 'tsk-01',
        summary: 'Completed Morning Blood Pressure Log & Hydration Check (122/78 mmHg)',
        metadata: { bp: '122/78', pulse: 72 },
        timestamp: new Date(todayMorning.getTime() + 15 * 60 * 1000),
    },
    {
        id: 'aud-02',
        organizationId: DEMO_ORG_ID,
        userId: 'usr-cg-01',
        userName: 'Maya Patel',
        action: 'handoff_created',
        entityType: 'handoff',
        entityId: 'hdf-01',
        summary: 'Created shift handoff to David Rodriguez for afternoon transition',
        metadata: { shiftHours: '7:00 AM - 3:00 PM' },
        timestamp: new Date(now.getFullYear(), now.getMonth(), now.getDate(), 14, 45, 0),
    },
    {
        id: 'aud-03',
        organizationId: DEMO_ORG_ID,
        userId: 'usr-admin-01',
        userName: 'Sarah Jenkins',
        action: 'task_created',
        entityType: 'task',
        entityId: 'tsk-05',
        summary: 'Created urgent safety task: Living Room Rug Safety Taping & Clutter Clear',
        metadata: { priority: 'urgent', category: 'household' },
        timestamp: new Date(yesterday.getTime() - 10 * 3600 * 1000),
    },
];
export const initialProposals = [
    {
        id: 'prp-01',
        organizationId: DEMO_ORG_ID,
        createdById: 'usr-coord-01',
        type: 'reassign_task',
        status: 'pending',
        title: 'Assign Urgent Rug Safety Taping to David Rodriguez',
        rationale: 'Task #tsk-05 is currently unassigned and overdue. David is on afternoon shift and has available capacity before his grocery run.',
        payload: {
            taskId: 'tsk-05',
            assignedCaregiverId: 'usr-cg-02',
            assignedCaregiverName: 'David Rodriguez',
        },
        createdAt: new Date(now.getFullYear(), now.getMonth(), now.getDate(), 14, 0, 0),
    },
];
/**
 * In-memory Demo Data Repository for credential-free local development and demo evaluation.
 */
class DemoDataStore {
    organizations = JSON.parse(JSON.stringify(initialOrganizations));
    users = JSON.parse(JSON.stringify(initialUsers));
    tasks = JSON.parse(JSON.stringify(initialTasks));
    appointments = JSON.parse(JSON.stringify(initialAppointments));
    handoffs = JSON.parse(JSON.stringify(initialHandoffs));
    notifications = JSON.parse(JSON.stringify(initialNotifications));
    auditLogs = JSON.parse(JSON.stringify(initialAuditLogs));
    proposals = JSON.parse(JSON.stringify(initialProposals));
    conversations = [];
    // Reset helper
    resetToDefault() {
        this.organizations = JSON.parse(JSON.stringify(initialOrganizations));
        this.users = JSON.parse(JSON.stringify(initialUsers));
        this.tasks = JSON.parse(JSON.stringify(initialTasks));
        this.appointments = JSON.parse(JSON.stringify(initialAppointments));
        this.handoffs = JSON.parse(JSON.stringify(initialHandoffs));
        this.notifications = JSON.parse(JSON.stringify(initialNotifications));
        this.auditLogs = JSON.parse(JSON.stringify(initialAuditLogs));
        this.proposals = JSON.parse(JSON.stringify(initialProposals));
        this.conversations = [];
    }
}
export const demoStore = new DemoDataStore();
