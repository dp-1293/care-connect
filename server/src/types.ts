import { Role } from '@prisma/client';
import { Request } from 'express';

export interface AuthRequest extends Request {
  user?: {
    id: string;
    role: Role;
    centerId?: string | null;
    phone?: string | null;
    name?: string | null;
  };
}
