import { Router } from 'express';
import { prisma } from '../lib/prisma.js';
import { authenticate, authorize } from '../middleware/auth.js';
import { AuthRequest } from '../types.js';
import { z } from 'zod';

const r = Router();
r.use(authenticate);

// Get list of pregnant women and their ANC summary
r.get('/', async (req: AuthRequest, res) => {
  const centerId = req.user!.centerId || undefined;
  const isParent = req.user!.role === 'PARENT';

  const pregnantWomen = await prisma.beneficiary.findMany({
    where: {
      type: 'PREGNANT_WOMAN',
      isDeleted: false,
      ...(centerId ? { centerId } : {}),
      ...(isParent
        ? { OR: [{ phone: (req.user as any).phone || '9876543210' }, { parentName: (req.user as any).name }] }
        : {})
    },
    include: {
      ancVisits: {
        orderBy: { visitDate: 'desc' }
      }
    },
    orderBy: { updatedAt: 'desc' }
  });

  res.json(pregnantWomen);
});

// Add ANC Visit / Medical Record: HEALTHCARE_WORKER & SUPER_ADMIN Only
r.post('/:id/anc', authorize('SUPER_ADMIN', 'HEALTHCARE_WORKER'), async (req: AuthRequest, res) => {
  const id = String(req.params.id);
  const schema = z.object({
    trimester: z.number().int().min(1).max(3),
    bloodPressure: z.string().optional(),
    hemoglobin: z.number().optional(),
    weight: z.number().optional(),
    highRisk: z.boolean().default(false),
    medicine: z.string().optional(),
    doctorNotes: z.string().optional()
  });

  const data = schema.parse(req.body);
  const visit = await prisma.ancVisit.create({
    data: {
      beneficiaryId: id,
      ...data
    }
  });

  if (data.highRisk || (data.hemoglobin && data.hemoglobin < 9.0)) {
    await prisma.beneficiary.update({
      where: { id },
      data: { riskLevel: 'HIGH' }
    });

    await prisma.alert.create({
      data: {
        beneficiaryId: id,
        type: 'HIGH_RISK_PREGNANCY',
        level: 'HIGH',
        title: 'High-Risk Pregnancy Flagged',
        message: `High risk ANC check recorded. Blood pressure: ${data.bloodPressure || 'N/A'}, Hb: ${data.hemoglobin || 'N/A'} g/dL.`,
        recommendation: 'Schedule immediate clinical referral to District Hospital / Sub-Center Doctor.'
      }
    });
  }

  res.status(201).json(visit);
});

export default r;
