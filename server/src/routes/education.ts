import { Router } from 'express';
import { prisma } from '../lib/prisma.js';
import { authenticate, authorize } from '../middleware/auth.js';
import { AuthRequest } from '../types.js';
import { z } from 'zod';

const r = Router();
r.use(authenticate);

// Get educational assessments for children
r.get('/', async (req: AuthRequest, res) => {
  const centerId = req.user!.centerId || undefined;
  const isParent = req.user!.role === 'PARENT';

  const children = await prisma.beneficiary.findMany({
    where: {
      type: 'CHILD',
      isDeleted: false,
      ...(centerId ? { centerId } : {}),
      ...(isParent
        ? { OR: [{ phone: (req.user as any).phone || '9876543210' }, { parentName: (req.user as any).name }] }
        : {})
    },
    include: {
      learningAssessments: {
        orderBy: { assessedAt: 'desc' },
        take: 5
      }
    },
    orderBy: { updatedAt: 'desc' }
  });

  res.json(children);
});

// Add new educational assessment for a child: WORKER & SUPER_ADMIN Only
r.post('/:id/assessment', authorize('SUPER_ADMIN', 'WORKER'), async (req: AuthRequest, res) => {
  const id = String(req.params.id);
  const schema = z.object({
    alphabet: z.number().int().min(0).max(100),
    numbers: z.number().int().min(0).max(100),
    colors: z.number().int().min(0).max(100),
    shapes: z.number().int().min(0).max(100),
    motorSkills: z.number().int().min(0).max(100),
    communication: z.number().int().min(0).max(100),
    notes: z.string().optional()
  });

  const data = schema.parse(req.body);
  const assessment = await prisma.learningAssessment.create({
    data: {
      beneficiaryId: id,
      ...data
    }
  });

  const avg = Math.round(
    (data.alphabet + data.numbers + data.colors + data.shapes + data.motorSkills + data.communication) / 6
  );

  if (avg < 45) {
    await prisma.alert.create({
      data: {
        beneficiaryId: id,
        type: 'PENDING_REPORT',
        level: 'MODERATE',
        title: 'Preschool Learning Delay Flagged',
        message: `Learning assessment average score is ${avg}%. Focus on motor skills and letter recognition needed.`,
        recommendation: 'Engage child in daily interactive storytelling and play-way learning activities.'
      }
    });
  }

  res.status(201).json({ assessment, averageScore: avg });
});

export default r;
