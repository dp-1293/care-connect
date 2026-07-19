import { Router } from 'express';
import { z } from 'zod';
import { prisma } from '../lib/prisma.js';
import { authenticate, authorize } from '../middleware/auth.js';
import { AuthRequest } from '../types.js';
import { calculateChildRisk } from '../lib/risk-engine.js';

const r = Router();

const schema = z.object({
  name: z.string().min(2),
  type: z.enum(['CHILD', 'PREGNANT_WOMAN', 'LACTATING_MOTHER']),
  dob: z.coerce.date(),
  gender: z.enum(['MALE', 'FEMALE', 'OTHER']).optional(),
  village: z.string().min(2),
  gramPanchayat: z.string().min(2),
  phone: z.string().optional(),
  parentName: z.string().optional(),
  address: z.string().optional(),
  aadhaar: z.string().optional()
});

r.get('/', authenticate, async (req: AuthRequest, res) => {
  const q = String(req.query.q || '');
  const type = req.query.type as any;
  const page = Math.max(1, Number(req.query.page) || 1);

  const isParent = req.user!.role === 'PARENT';
  const where: any = {
    isDeleted: false,
    ...(req.user!.centerId ? { centerId: req.user!.centerId } : {}),
    ...(type ? { type } : {}),
    ...(isParent
      ? { OR: [{ phone: (req.user as any).phone || '9876543210' }, { parentName: (req.user as any).name }] }
      : {}),
    ...(q ? { OR: [{ name: { contains: q } }, { registrationNo: { contains: q } }, { village: { contains: q } }] } : {})
  };

  const [data, total] = await Promise.all([
    prisma.beneficiary.findMany({
      where,
      skip: (page - 1) * 10,
      take: 10,
      orderBy: { updatedAt: 'desc' },
      include: { growthRecords: { orderBy: { recordedAt: 'desc' }, take: 1 } }
    }),
    prisma.beneficiary.count({ where })
  ]);

  res.json({ data, total, page, pages: Math.ceil(total / 10) });
});

// Create Beneficiary: Super Admin & Worker Only
r.post('/', authenticate, authorize('SUPER_ADMIN', 'WORKER'), async (req: AuthRequest, res) => {
  const d = schema.parse(req.body);
  const count = await prisma.beneficiary.count();
  const b = await prisma.beneficiary.create({
    data: {
      ...d,
      registrationNo: `CC-${d.type.slice(0, 2)}-${String(count + 1).padStart(4, '0')}`,
      centerId: req.user!.centerId || 'c-001',
      createdById: req.user!.id
    }
  });
  res.status(201).json(b);
});

r.get('/:id', authenticate, async (req: AuthRequest, res) => {
  const id = String(req.params.id);
  const b = await prisma.beneficiary.findUnique({
    where: { id },
    include: {
      growthRecords: { orderBy: { recordedAt: 'desc' } },
      attendance: { orderBy: { date: 'desc' }, take: 30 },
      vaccinations: true,
      learningAssessments: { orderBy: { assessedAt: 'desc' } },
      ancVisits: { orderBy: { visitDate: 'desc' } },
      alerts: { orderBy: { createdAt: 'desc' } }
    }
  });
  if (!b) return res.status(404).json({ message: 'Beneficiary not found' });

  // Ownership verification for PARENT role
  if (req.user!.role === 'PARENT') {
    const parentPhone = (req.user as any).phone || '9876543210';
    const parentName = (req.user as any).name || 'Rina Mondal';
    const isMine = b.phone === parentPhone || b.parentName === parentName;
    if (!isMine) {
      return res.status(403).json({ message: 'Access Denied: You are only authorized to view your own child.' });
    }
  }

  res.json(b);
});

// Record Growth Check: Super Admin & Worker Only
r.post('/:id/growth', authenticate, authorize('SUPER_ADMIN', 'WORKER'), async (req, res) => {
  const id = String(req.params.id);
  const d = z
    .object({
      weight: z.number().positive(),
      height: z.number().positive().optional(),
      muac: z.number().positive().optional(),
      nutritionStatus: z.string(),
      notes: z.string().optional()
    })
    .parse(req.body);

  const record = await prisma.growthRecord.create({
    data: {
      beneficiaryId: id,
      ...d,
      bmi: d.height ? Number((d.weight / (d.height / 100) ** 2).toFixed(1)) : undefined
    }
  });

  const risk = await calculateChildRisk(id);
  await prisma.beneficiary.update({
    where: { id },
    data: { riskLevel: risk.level as any, nutritionStatus: d.nutritionStatus }
  });

  res.status(201).json({ record, risk });
});

// Delete Child Record: Super Admin Only
r.delete('/:id', authenticate, authorize('SUPER_ADMIN'), async (req, res) => {
  const id = String(req.params.id);
  await prisma.beneficiary.update({ where: { id }, data: { isDeleted: true } });
  res.json({ message: 'Child record deleted successfully' });
});

r.get('/:id/risk', authenticate, async (req, res) => res.json(await calculateChildRisk(String(req.params.id))));

export default r;
