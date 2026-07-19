import { Router } from 'express';
import { prisma } from '../lib/prisma.js';
import { authenticate, authorize } from '../middleware/auth.js';
import { z } from 'zod';
import { calculateChildRisk } from '../lib/risk-engine.js';

const r = Router();
r.use(authenticate);

// Get all risk rules
r.get('/', async (_req, res) => {
  const rules = await prisma.riskRule.findMany({ orderBy: { key: 'asc' } });
  res.json(rules);
});

// Update risk rules
r.put('/', authorize('SUPER_ADMIN', 'ICDS_OFFICIAL', 'CDPO', 'SUPERVISOR'), async (req, res) => {
  const schema = z.array(z.object({
    id: z.string(),
    weight: z.number().min(0).max(100),
    threshold: z.number(),
    enabled: z.boolean(),
    description: z.string()
  }));

  const rules = schema.parse(req.body);
  for (const item of rules) {
    await prisma.riskRule.update({
      where: { id: item.id },
      data: {
        weight: item.weight,
        threshold: item.threshold,
        enabled: item.enabled,
        description: item.description
      }
    });
  }

  res.json({ message: 'Risk rules updated successfully' });
});

// Trigger recalculation of risk scores for all children
r.post('/recalculate', authorize('SUPER_ADMIN', 'ICDS_OFFICIAL', 'CDPO', 'SUPERVISOR', 'WORKER'), async (req, res) => {
  const children = await prisma.beneficiary.findMany({
    where: { type: 'CHILD', isDeleted: false },
    select: { id: true }
  });

  let updated = 0;
  for (const child of children) {
    const risk = await calculateChildRisk(child.id);
    await prisma.beneficiary.update({
      where: { id: child.id },
      data: { riskLevel: risk.level as any }
    });
    updated++;
  }

  res.json({ message: `Recalculated risk scores for ${updated} beneficiaries.`, updated });
});

export default r;
