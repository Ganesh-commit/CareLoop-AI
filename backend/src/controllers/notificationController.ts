import { Response } from 'express';
import { storage } from '../services/storage.js';
import { AuthenticatedRequest } from '../middleware/auth.js';

export async function getNotifications(req: AuthenticatedRequest, res: Response): Promise<void> {
  const orgId = req.organizationId!;
  const userId = req.user!.id;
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

export async function markAsRead(req: AuthenticatedRequest, res: Response): Promise<void> {
  const orgId = req.organizationId!;
  const userId = req.user!.id;
  const notifId = req.params.id as string;

  const success = await storage.markNotificationAsRead(notifId, userId, orgId);

  res.json({
    success,
    message: success ? 'Notification marked as read.' : 'Notification not found.',
  });
}

export async function markAllAsRead(req: AuthenticatedRequest, res: Response): Promise<void> {
  const orgId = req.organizationId!;
  const userId = req.user!.id;

  const count = await storage.markAllNotificationsAsRead(userId, orgId);

  res.json({
    success: true,
    data: { count },
    message: `Marked ${count} notifications as read.`,
  });
}
