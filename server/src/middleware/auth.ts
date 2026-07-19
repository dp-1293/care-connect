import jwt from 'jsonwebtoken';
import { Role } from '@prisma/client';
import { AuthRequest } from '../types.js';

const JWT_SECRET = process.env.JWT_SECRET || 'care_connect_free_jwt_secret_2026';

export function authenticate(req: AuthRequest, res: any, next: any) {
  const token = req.headers.authorization?.replace('Bearer ', '');
  if (!token) return res.status(401).json({ message: 'Authentication required' });
  try {
    req.user = jwt.verify(token, JWT_SECRET) as any;
    next();
  } catch {
    return res.status(401).json({ message: 'Invalid or expired token' });
  }
}

export const authorize = (...roles: Role[]) => (req: AuthRequest, res: any, next: any) =>
  !req.user || !roles.includes(req.user.role)
    ? res.status(403).json({ message: 'Insufficient permission' })
    : next();
