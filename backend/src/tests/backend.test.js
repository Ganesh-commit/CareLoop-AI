import { describe, it, expect, beforeEach } from 'vitest';
import request from 'supertest';
import { app } from '../app.js';
import { demoStore } from '../data/demoDataStore.js';
describe('CareLoop AI Backend Test Suite', () => {
    beforeEach(() => {
        // Reset demo store before tests to ensure test isolation
        demoStore.resetToDefault();
    });
    describe('1. Health & Diagnostics', () => {
        it('should return health status and report demo mode active', async () => {
            const res = await request(app).get('/api/health');
            expect(res.status).toBe(200);
            expect(res.body.status).toBe('healthy');
            expect(res.body.diagnostics.demoMode).toBe(true);
            expect(res.headers['x-careloop-nonclinical']).toBeDefined();
        });
    });
    describe('2. Authentication & Roles', () => {
        it('should login as Organization Admin via demo login', async () => {
            const res = await request(app)
                .post('/api/auth/demo-login')
                .send({ role: 'admin' });
            expect(res.status).toBe(200);
            expect(res.body.success).toBe(true);
            expect(res.body.data.token).toBeDefined();
            expect(res.body.data.user.role).toBe('admin');
            expect(res.body.data.user.email).toBe('admin@careloop.local');
        });
        it('should login as Care Coordinator via demo login', async () => {
            const res = await request(app)
                .post('/api/auth/demo-login')
                .send({ role: 'coordinator' });
            expect(res.status).toBe(200);
            expect(res.body.data.user.role).toBe('coordinator');
        });
        it('should login as Caregiver via demo login', async () => {
            const res = await request(app)
                .post('/api/auth/demo-login')
                .send({ role: 'caregiver' });
            expect(res.status).toBe(200);
            expect(res.body.data.user.role).toBe('caregiver');
        });
        it('should reject unauthenticated requests to protected endpoints', async () => {
            const res = await request(app).get('/api/tasks');
            expect(res.status).toBe(401);
            expect(res.body.success).toBe(false);
        });
        it('should register a new user and organization', async () => {
            const res = await request(app)
                .post('/api/auth/register')
                .send({
                name: 'Jennifer Aniston',
                email: 'jennifer.test@example.com',
                password: 'SecurePassword123!',
                role: 'coordinator',
                organizationName: 'Aniston Care Circle',
                recipientName: 'John Aniston',
            });
            expect(res.status).toBe(201);
            expect(res.body.success).toBe(true);
            expect(res.body.data.token).toBeDefined();
            expect(res.body.data.organization.recipientName).toBe('John Aniston');
        });
    });
    describe('3. Task Management & Permissions', () => {
        let adminToken;
        let caregiverToken;
        beforeEach(async () => {
            const adminRes = await request(app).post('/api/auth/demo-login').send({ role: 'admin' });
            adminToken = adminRes.body.data.token;
            const cgRes = await request(app).post('/api/auth/demo-login').send({ role: 'caregiver' });
            caregiverToken = cgRes.body.data.token;
        });
        it('should retrieve filtered task list', async () => {
            const res = await request(app)
                .get('/api/tasks?status=pending')
                .set('Authorization', `Bearer ${adminToken}`);
            expect(res.status).toBe(200);
            expect(res.body.success).toBe(true);
            expect(Array.isArray(res.body.data)).toBe(true);
            res.body.data.forEach((t) => {
                expect(t.status).toBe('pending');
            });
        });
        it('should create a new task and notify assignee', async () => {
            const res = await request(app)
                .post('/api/tasks')
                .set('Authorization', `Bearer ${adminToken}`)
                .send({
                title: 'Prepare fresh afternoon green smoothie',
                description: 'Spinach, cucumber, apple and chia seeds for afternoon snack.',
                category: 'nutrition',
                priority: 'medium',
                status: 'pending',
                dueTime: new Date(Date.now() + 4 * 3600 * 1000).toISOString(),
                estimatedMinutes: 20,
                assignedCaregiverId: 'usr-cg-01', // Maya Patel
            });
            expect(res.status).toBe(201);
            expect(res.body.data.title).toBe('Prepare fresh afternoon green smoothie');
            expect(res.body.data.assignedCaregiverName).toBe('Maya Patel');
            // Verify notification was generated for Maya
            const notifRes = await request(app)
                .get('/api/notifications')
                .set('Authorization', `Bearer ${caregiverToken}`);
            expect(notifRes.status).toBe(200);
            const generatedNotif = notifRes.body.data.notifications.find((n) => n.title.includes('New Task Assigned'));
            expect(generatedNotif).toBeDefined();
        });
        it('should forbid caregiver from deleting tasks', async () => {
            const tasksRes = await request(app)
                .get('/api/tasks')
                .set('Authorization', `Bearer ${caregiverToken}`);
            const taskId = tasksRes.body.data[0].id;
            const deleteRes = await request(app)
                .delete(`/api/tasks/${taskId}`)
                .set('Authorization', `Bearer ${caregiverToken}`);
            expect(deleteRes.status).toBe(403);
            expect(deleteRes.body.success).toBe(false);
        });
        it('should allow admin to delete tasks and log audit event', async () => {
            const tasksRes = await request(app)
                .get('/api/tasks')
                .set('Authorization', `Bearer ${adminToken}`);
            const taskId = tasksRes.body.data[0].id;
            const deleteRes = await request(app)
                .delete(`/api/tasks/${taskId}`)
                .set('Authorization', `Bearer ${adminToken}`);
            expect(deleteRes.status).toBe(200);
            // Verify audit trail
            const auditRes = await request(app)
                .get('/api/audit')
                .set('Authorization', `Bearer ${adminToken}`);
            const deleteAudit = auditRes.body.data.find((a) => a.action === 'task_deleted');
            expect(deleteAudit).toBeDefined();
        });
    });
    describe('4. Scheduling & Conflict Detection', () => {
        let coordinatorToken;
        beforeEach(async () => {
            const res = await request(app).post('/api/auth/demo-login').send({ role: 'coordinator' });
            coordinatorToken = res.body.data.token;
        });
        it('should retrieve scheduled appointments', async () => {
            const res = await request(app)
                .get('/api/appointments')
                .set('Authorization', `Bearer ${coordinatorToken}`);
            expect(res.status).toBe(200);
            expect(Array.isArray(res.body.data)).toBe(true);
        });
        it('should prevent scheduling overlapping appointments for the same caregiver', async () => {
            const now = new Date();
            const startTime = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 2, 14, 0, 0);
            const endTime = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 2, 15, 30, 0);
            // Create first appointment
            const firstRes = await request(app)
                .post('/api/appointments')
                .set('Authorization', `Bearer ${coordinatorToken}`)
                .send({
                title: 'Specialist Consultation Part A',
                location: 'Building 3, Room 101',
                startTime: startTime.toISOString(),
                endTime: endTime.toISOString(),
                assignedCaregiverId: 'usr-cg-01',
            });
            expect(firstRes.status).toBe(201);
            // Attempt second appointment with same caregiver in overlapping time
            const overlapStart = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 2, 14, 30, 0);
            const overlapEnd = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 2, 16, 0, 0);
            const conflictRes = await request(app)
                .post('/api/appointments')
                .set('Authorization', `Bearer ${coordinatorToken}`)
                .send({
                title: 'Dentist Checkup Part B',
                location: 'Dental Clinic Suite 4',
                startTime: overlapStart.toISOString(),
                endTime: overlapEnd.toISOString(),
                assignedCaregiverId: 'usr-cg-01',
            });
            expect(conflictRes.status).toBe(409);
            expect(conflictRes.body.error).toContain('conflict');
        });
    });
    describe('5. Caregiver Handoffs Workflow', () => {
        let caregiver1Token;
        let caregiver2Token;
        beforeEach(async () => {
            // Maya Patel
            const cg1 = await request(app).post('/api/auth/demo-login').send({ role: 'caregiver' });
            caregiver1Token = cg1.body.data.token;
            // Dr. Sarah Jenkins (admin) or coordinator
            const coord = await request(app).post('/api/auth/demo-login').send({ role: 'coordinator' });
            caregiver2Token = coord.body.data.token;
        });
        it('should create shift handoff with non-clinical observations', async () => {
            const res = await request(app)
                .post('/api/handoffs')
                .set('Authorization', `Bearer ${caregiver1Token}`)
                .send({
                toCaregiverId: 'usr-cg-02',
                shiftStart: new Date(Date.now() - 8 * 3600 * 1000).toISOString(),
                shiftEnd: new Date().toISOString(),
                summary: 'Midday transition shift completed smoothly.',
                observations: 'Eleanor was active, ate lunch with hearty appetite, resting comfortably now.',
                outstandingTasks: ['Evening medication check', 'Dinner setup'],
            });
            expect(res.status).toBe(201);
            expect(res.body.data.status).toBe('pending_acknowledgement');
            expect(res.body.data.observations).toContain('hearty appetite');
        });
        it('should allow coordinator/admin to acknowledge handoff', async () => {
            const listRes = await request(app)
                .get('/api/handoffs?status=pending_acknowledgement')
                .set('Authorization', `Bearer ${caregiver2Token}`);
            const handoffId = listRes.body.data[0].id;
            const ackRes = await request(app)
                .post(`/api/handoffs/${handoffId}/acknowledge`)
                .set('Authorization', `Bearer ${caregiver2Token}`)
                .send({
                acknowledgementNotes: 'Shift handoff reviewed and verified by coordinator.',
            });
            expect(ackRes.status).toBe(200);
            expect(ackRes.body.data.status).toBe('acknowledged');
            expect(ackRes.body.data.acknowledgedAt).toBeDefined();
        });
    });
    describe('6. AI Agent & Confirmation-Based Proposal Execution', () => {
        let coordinatorToken;
        beforeEach(async () => {
            const res = await request(app).post('/api/auth/demo-login').send({ role: 'coordinator' });
            coordinatorToken = res.body.data.token;
        });
        it('should respond to task queries and generate action proposals for consequential operations', async () => {
            const res = await request(app)
                .post('/api/ai/chat')
                .set('Authorization', `Bearer ${coordinatorToken}`)
                .send({
                message: 'Create a grocery pickup task for tomorrow at 10 AM',
            });
            expect(res.status).toBe(200);
            expect(res.body.success).toBe(true);
            expect(res.body.data.message).toBeDefined();
            expect(res.body.data.proposal).toBeDefined();
            expect(res.body.data.proposal.status).toBe('pending');
            expect(res.body.data.proposal.type).toBe('create_task');
        });
        it('should persist actual task only upon explicit user confirmation of proposal', async () => {
            // 1. Create proposal via AI chat
            const chatRes = await request(app)
                .post('/api/ai/chat')
                .set('Authorization', `Bearer ${coordinatorToken}`)
                .send({
                message: 'Create a grocery pickup task for tomorrow at 10 AM',
            });
            const proposalId = chatRes.body.data.proposal.id;
            expect(proposalId).toBeDefined();
            // 2. Approve and confirm proposal
            const confirmRes = await request(app)
                .post(`/api/ai/proposals/${proposalId}/review`)
                .set('Authorization', `Bearer ${coordinatorToken}`)
                .send({
                action: 'approve',
            });
            expect(confirmRes.status).toBe(200);
            expect(confirmRes.body.success).toBe(true);
            expect(confirmRes.body.data.proposal.status).toBe('executed');
            // 3. Verify task exists in the real tasks endpoint
            const tasksRes = await request(app)
                .get('/api/tasks?search=grocery')
                .set('Authorization', `Bearer ${coordinatorToken}`);
            expect(tasksRes.status).toBe(200);
            const createdTask = tasksRes.body.data.find((t) => t.title.toLowerCase().includes('grocery'));
            expect(createdTask).toBeDefined();
        });
        it('should generate daily summary combining real facts and AI recommendations', async () => {
            const res = await request(app)
                .get('/api/ai/summary')
                .set('Authorization', `Bearer ${coordinatorToken}`);
            expect(res.status).toBe(200);
            expect(res.body.success).toBe(true);
            expect(res.body.data.facts).toBeDefined();
            expect(res.body.data.aiRecommendations).toBeDefined();
            expect(res.body.data.executiveBrief).toBeDefined();
            expect(Array.isArray(res.body.data.aiRecommendations)).toBe(true);
        });
    });
});
