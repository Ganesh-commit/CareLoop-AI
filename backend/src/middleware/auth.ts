import { Request, Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';
import { env } from '../config/env.js';
import { storage } from '../services/storage.js';
import { IUser, UserRole } from '../types/index.js';

export interface AuthenticatedRequest extends Request {
  user?: IUser;
  organizationId?: string;
}

export async function authenticate(req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> {
  try {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      res.status(401).json({ success: false, error: 'Authentication required. No token provided.' });
      return;
    }

    const token = authHeader.split(' ')[1];
    let decoded: any;
    try {
      decoded = jwt.verify(token, env.JWT_SECRET);
    } catch (err: any) {
      res.status(401).json({ success: false, error: 'Invalid or expired session token.' });
      return;
    }

    if (!decoded || !decoded.id) {
      res.status(401).json({ success: false, error: 'Malformed token payload.' });
      return;
    }

    const user = await storage.findUserById(decoded.id);
    if (!user || user.status !== 'active') {
      res.status(401).json({ success: false, error: 'User account not found or deactivated.' });
      return;
    }

    req.user = user;
    req.organizationId = user.organizationId;
    next();
  } catch (error: any) {
    res.status(500).json({ success: false, error: 'Authentication processing failed.' });
  }
}

export function requireRole(allowedRoles: UserRole[]) {
  return (req: AuthenticatedRequest, res: Response, next: NextFunction): void => {
    if (!req.user) {
      res.status(401).json({ success: false, error: 'User is not authenticated.' });
      return;
    }

    if (!allowedRoles.includes(req.user.role)) {
      res.status(403).json({ 
        success: false, 
        error: `Access denied. Requires one of roles: [${allowedRoles.join(', ')}]. Current role: ${req.user.role}` 
      });
      return;
    }

    next();
  };
}
