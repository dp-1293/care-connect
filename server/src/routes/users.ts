import { Router } from 'express';
import { prisma } from '../lib/prisma.js';
import { authenticate, authorize } from '../middleware/auth.js';
import bcrypt from 'bcrypt';
import { z } from 'zod';

const r = Router();
r.use(authenticate);

// Get list of system users (Super Admin & Supervisory Officials)
r.get('/', authorize('SUPER_ADMIN', 'ICDS_OFFICIAL', 'CDPO', 'SUPERVISOR'), async (_req, res) => {
  const users = await prisma.user.findMany({
    select: {
      id: true,
      name: true,
      email: true,
      role: true,
      phone: true,
      isVerified: true,
      center: {
        select: {
          name: true,
          village: true
        }
      },
      createdAt: true
    },
    orderBy: { createdAt: 'desc' }
  });

  res.json(users);
});

// Create New User: SUPER_ADMIN Only
r.post('/', authorize('SUPER_ADMIN'), async (req, res) => {
  const schema = z.object({
    name: z.string().min(2),
    email: z.string().email(),
    role: z.enum(['WORKER', 'SUPERVISOR', 'CDPO', 'ICDS_OFFICIAL', 'HEALTHCARE_WORKER', 'PARENT', 'SUPER_ADMIN']),
    password: z.string().min(6),
    phone: z.string().optional()
  });

  const d = schema.parse(req.body);
  const hash = await bcrypt.hash(d.password, 12);
  const user = await prisma.user.create({
    data: {
      name: d.name,
      email: d.email,
      role: d.role,
      passwordHash: hash,
      phone: d.phone || '9876543210'
    }
  });

  res.status(201).json(user);
});

// Update User Role: SUPER_ADMIN Only
r.patch('/:id/role', authorize('SUPER_ADMIN'), async (req, res) => {
  const { role } = req.body;
  const user = await prisma.user.update({
    where: { id: String(req.params.id) },
    data: { role }
  });
  res.json(user);
});

// Activate / Deactivate User: SUPER_ADMIN Only
r.patch('/:id/toggle-status', authorize('SUPER_ADMIN'), async (req, res) => {
  const user = await prisma.user.findUniqueOrThrow({ where: { id: String(req.params.id) } });
  const updated = await prisma.user.update({
    where: { id: String(req.params.id) },
    data: { isVerified: !user.isVerified }
  });
  res.json(updated);
});

// Get Audit Logs
r.get('/audit-logs', authorize('SUPER_ADMIN', 'ICDS_OFFICIAL', 'CDPO', 'SUPERVISOR'), async (_req, res) => {
  const logs = await prisma.auditLog.findMany({
    take: 50,
    include: {
      user: {
        select: {
          name: true,
          role: true,
          email: true
        }
      }
    },
    orderBy: { createdAt: 'desc' }
  });

  res.json(logs);
});

export default r;
