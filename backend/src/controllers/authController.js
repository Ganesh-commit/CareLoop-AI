import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { env } from '../config/env.js';
import { storage } from '../services/storage.js';
import { demoStore } from '../data/demoDataStore.js';
import { RegisterSchema, LoginSchema, DemoLoginSchema } from '../validators/schemas.js';
function generateToken(userId, role, orgId) {
    return jwt.sign({ id: userId, role, organizationId: orgId }, env.JWT_SECRET, { expiresIn: '7d' });
}
export async function register(req, res) {
    const data = RegisterSchema.parse(req.body);
    const existing = await storage.findUserByEmail(data.email);
    if (existing) {
        res.status(409).json({ success: false, error: 'An account with this email address already exists.' });
        return;
    }
    // Create organization for admin or default
    const org = await storage.createOrg({
        name: data.organizationName || `${data.name}'s Care Circle`,
        recipientName: data.recipientName || 'Family Member',
        settings: {
            timezone: 'America/New_York',
            notificationChannels: { inApp: true, email: false, sms: false },
            dailyBriefingTime: '08:00',
        },
    });
    const hashedPassword = await bcrypt.hash(data.password, 10);
    const user = await storage.createUser({
        name: data.name,
        email: data.email,
        password: hashedPassword,
        role: data.role,
        organizationId: org.id,
        status: 'active',
    });
    await storage.logEvent({
        organizationId: org.id,
        userId: user.id,
        userName: user.name,
        action: 'user_registered',
        entityType: 'user',
        entityId: user.id,
        summary: `New account registered: ${user.name} (${user.role}) for organization "${org.name}"`,
    });
    const token = generateToken(user.id, user.role, org.id);
    const { password, ...safeUser } = user;
    res.status(201).json({
        success: true,
        data: {
            user: safeUser,
            organization: org,
            token,
        },
    });
}
export async function login(req, res) {
    const data = LoginSchema.parse(req.body);
    const user = await storage.findUserByEmail(data.email);
    if (!user || !user.password) {
        res.status(401).json({ success: false, error: 'Invalid email address or password.' });
        return;
    }
    const isMatch = await bcrypt.compare(data.password, user.password);
    if (!isMatch) {
        res.status(401).json({ success: false, error: 'Invalid email address or password.' });
        return;
    }
    const org = await storage.findOrgById(user.organizationId);
    const token = generateToken(user.id, user.role, user.organizationId);
    const { password, ...safeUser } = user;
    res.json({
        success: true,
        data: {
            user: safeUser,
            organization: org,
            token,
        },
    });
}
export async function demoLogin(req, res) {
    const { role } = DemoLoginSchema.parse(req.body);
    // Find the demo user corresponding to this role
    const demoEmailMap = {
        admin: 'admin@careloop.local',
        coordinator: 'coordinator@careloop.local',
        caregiver: 'caregiver1@careloop.local',
    };
    const targetEmail = demoEmailMap[role];
    let user = await storage.findUserByEmail(targetEmail);
    if (!user) {
        user = demoStore.users.find((u) => u.email.toLowerCase() === targetEmail.toLowerCase()) || null;
    }
    if (!user) {
        res.status(404).json({ success: false, error: `Demo account for role ${role} not found.` });
        return;
    }
    let org = await storage.findOrgById(user.organizationId);
    if (!org) {
        org = demoStore.organizations.find((o) => o.id === user?.organizationId) || null;
    }
    const token = generateToken(user.id, user.role, user.organizationId);
    const { password, ...safeUser } = user;
    res.json({
        success: true,
        data: {
            user: safeUser,
            organization: org,
            token,
            isDemoAccount: true,
        },
    });
}
export async function getMe(req, res) {
    if (!req.user) {
        res.status(401).json({ success: false, error: 'Not authenticated' });
        return;
    }
    const org = await storage.findOrgById(req.user.organizationId);
    const { password, ...safeUser } = req.user;
    res.json({
        success: true,
        data: {
            user: safeUser,
            organization: org,
        },
    });
}
