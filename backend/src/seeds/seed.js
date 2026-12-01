import { initDatabase, isMongoConnected } from '../config/database.js';
import { demoStore, initialOrganizations, initialUsers, initialTasks, initialAppointments, initialHandoffs, initialAuditLogs, } from '../data/demoDataStore.js';
import { UserModel } from '../models/User.js';
import { OrganizationModel } from '../models/Organization.js';
import { TaskModel } from '../models/Task.js';
import { AppointmentModel } from '../models/Appointment.js';
import { HandoffModel } from '../models/Handoff.js';
import { AuditLogModel } from '../models/AuditLog.js';
async function runSeed() {
    console.log('🌿 Starting CareLoop AI demo database seeding...');
    const { isConnected } = await initDatabase();
    if (isConnected && isMongoConnected()) {
        console.log('Seeding into connected MongoDB database...');
        // Upsert organization
        let primaryOrgId = '';
        for (const org of initialOrganizations) {
            const { id, ...orgData } = org;
            const orgDoc = await OrganizationModel.findOneAndUpdate({ name: org.name }, { $set: orgData }, { upsert: true, new: true });
            if (!primaryOrgId)
                primaryOrgId = orgDoc._id.toString();
        }
        console.log(`✅ Organizations seeded (Primary Org ID: ${primaryOrgId})`);
        // Map user email to new Mongo ID for relationship integrity
        const userMap = new Map();
        // Upsert users
        for (const user of initialUsers) {
            const { id, ...userData } = user;
            const userDoc = await UserModel.findOneAndUpdate({ email: user.email }, { $set: { ...userData, organizationId: primaryOrgId } }, { upsert: true, new: true });
            userMap.set(user.email, userDoc._id.toString());
            userMap.set(user.id, userDoc._id.toString());
        }
        console.log(`✅ Users seeded (${initialUsers.length})`);
        // Upsert tasks
        for (const task of initialTasks) {
            const { id, ...taskData } = task;
            const assignedMongoId = task.assignedCaregiverId ? userMap.get(task.assignedCaregiverId) || task.assignedCaregiverId : undefined;
            const creatorMongoId = userMap.get(task.createdById) || task.createdById;
            await TaskModel.findOneAndUpdate({ organizationId: primaryOrgId, title: task.title }, {
                $set: {
                    ...taskData,
                    organizationId: primaryOrgId,
                    assignedCaregiverId: assignedMongoId,
                    createdById: creatorMongoId,
                },
            }, { upsert: true, new: true });
        }
        console.log(`✅ Tasks seeded (${initialTasks.length})`);
        // Upsert appointments
        for (const apt of initialAppointments) {
            const { id, ...aptData } = apt;
            const assignedMongoId = apt.assignedCaregiverId ? userMap.get(apt.assignedCaregiverId) || apt.assignedCaregiverId : undefined;
            await AppointmentModel.findOneAndUpdate({ organizationId: primaryOrgId, title: apt.title }, {
                $set: {
                    ...aptData,
                    organizationId: primaryOrgId,
                    assignedCaregiverId: assignedMongoId,
                },
            }, { upsert: true, new: true });
        }
        console.log(`✅ Appointments seeded (${initialAppointments.length})`);
        // Upsert handoffs
        for (const hdf of initialHandoffs) {
            const { id, ...hdfData } = hdf;
            const fromMongoId = userMap.get(hdf.fromCaregiverId) || hdf.fromCaregiverId;
            const toMongoId = userMap.get(hdf.toCaregiverId) || hdf.toCaregiverId;
            await HandoffModel.findOneAndUpdate({ organizationId: primaryOrgId, summary: hdf.summary }, {
                $set: {
                    ...hdfData,
                    organizationId: primaryOrgId,
                    fromCaregiverId: fromMongoId,
                    toCaregiverId: toMongoId,
                },
            }, { upsert: true, new: true });
        }
        console.log(`✅ Handoffs seeded (${initialHandoffs.length})`);
        // Audit logs
        for (const log of initialAuditLogs) {
            const { id, ...logData } = log;
            await AuditLogModel.create({
                ...logData,
                organizationId: primaryOrgId,
            });
        }
        console.log('✅ Audit logs seeded.');
    }
    else {
        console.log('Resetting in-memory DemoDataStore to pristine initial state...');
        demoStore.resetToDefault();
        console.log('✅ In-memory demo store reset completed.');
    }
    console.log('🎉 CareLoop AI demo database seeding completed successfully!');
    process.exit(0);
}
runSeed().catch((err) => {
    console.error('Seeding failed:', err);
    process.exit(1);
});
