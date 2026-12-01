import { storage } from '../services/storage.js';
export async function getNotifications(req, res) {
    const orgId = req.organizationId;
    const userId = req.user.id;
    const unreadOnly = req.query.unread === 'true';
    const notifications = await storage.findNotifications(userId, orgId, unreadOnly);
    const unreadCount = notifications.filter((n) => !n.isRead).length;
    res.json({
        success: true,
        data: {
            notifications,
            unreadCount,
        },
    });
}
export async function markAsRead(req, res) {
    const orgId = req.organizationId;
    const userId = req.user.id;
    const notifId = req.params.id;
    const success = await storage.markNotificationAsRead(notifId, userId, orgId);
    res.json({
        success,
        message: success ? 'Notification marked as read.' : 'Notification not found.',
    });
}
export async function markAllAsRead(req, res) {
    const orgId = req.organizationId;
    const userId = req.user.id;
    const count = await storage.markAllNotificationsAsRead(userId, orgId);
    res.json({
        success: true,
        data: { count },
        message: `Marked ${count} notifications as read.`,
    });
}
