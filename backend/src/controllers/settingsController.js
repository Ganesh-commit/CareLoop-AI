import { storage } from '../services/storage.js';
import { UpdateOrganizationSchema } from '../validators/schemas.js';
import { isMongoConnected } from '../config/database.js';
import { env, isDemoMode, hasOpenAIKey } from '../config/env.js';
export async function getSettings(req, res) {
    const orgId = req.organizationId;
    const user = req.user;
    const org = await storage.findOrgById(orgId);
    res.json({
        success: true,
        data: {
            user: {
                id: user.id,
                name: user.name,
                email: user.email,
                role: user.role,
                avatarUrl: user.avatarUrl,
                phone: user.phone,
                specialties: user.specialties,
            },
            organization: org,
            diagnostics: {
                demoMode: isDemoMode,
                databaseType: isMongoConnected() ? 'MongoDB (Persistent)' : 'In-Memory Demo Store (Simulated)',
                isMongoConnected: isMongoConnected(),
                hasOpenAIKey: hasOpenAIKey,
                openAIModel: env.OPENAI_MODEL,
                environment: env.NODE_ENV,
            },
        },
    });
}
export async function updateOrganization(req, res) {
    const orgId = req.organizationId;
    const user = req.user;
    if (user.role !== 'admin') {
        res.status(403).json({ success: false, error: 'Only Organization Admins can modify organization settings.' });
        return;
    }
    const updates = UpdateOrganizationSchema.parse(req.body);
    const updatedOrg = await storage.updateOrg(orgId, updates);
    await storage.logEvent({
        organizationId: orgId,
        userId: user.id,
        userName: user.name,
        action: 'org_settings_updated',
        entityType: 'organization',
        entityId: orgId,
        summary: `Updated organization settings for "${updatedOrg?.name}"`,
        metadata: updates,
    });
    res.json({
        success: true,
        data: updatedOrg,
    });
}
