import { Router } from 'express';
import { prisma } from '../lib/prisma.js';
import { authenticate, authorize } from '../middleware/auth.js';
import { AuthRequest } from '../types.js';
import { z } from 'zod';

const r = Router();
r.use(authenticate);

r.get('/alerts', async (_req, res) =>
  res.json(
    await prisma.alert.findMany({
      where: { isResolved: false },
      include: { beneficiary: true },
      orderBy: [{ level: 'desc' }, { createdAt: 'desc' }]
    })
  )
);

r.patch('/alerts/:id/resolve', authorize('SUPER_ADMIN', 'WORKER', 'SUPERVISOR', 'CDPO'), async (req, res) =>
  res.json(await prisma.alert.update({ where: { id: String(req.params.id) }, data: { isResolved: true } }))
);

r.get('/inventory', async (req: AuthRequest, res) =>
  res.json(
    await prisma.inventoryItem.findMany({
      where: req.user!.centerId ? { centerId: req.user!.centerId } : {},
      orderBy: { quantity: 'asc' }
    })
  )
);

// Add Inventory Stock: WORKER & SUPER_ADMIN Only
r.post('/inventory', authorize('SUPER_ADMIN', 'WORKER'), async (req: AuthRequest, res) => {
  const d = z
    .object({
      name: z.string(),
      category: z.string(),
      quantity: z.number().int().nonnegative(),
      unit: z.string(),
      minQuantity: z.number().int().nonnegative()
    })
    .parse(req.body);
  res.status(201).json(await prisma.inventoryItem.create({ data: { ...d, centerId: req.user!.centerId || 'c-001' } }));
});

r.get('/analytics/overview', async (req: AuthRequest, res) => {
  const centerId = req.user!.centerId || undefined;
  const where = centerId ? { centerId, isDeleted: false } : { isDeleted: false };
  const [byRisk, byType, lowStock] = await Promise.all([
    prisma.beneficiary.groupBy({ by: ['riskLevel'], where, _count: true }),
    prisma.beneficiary.groupBy({ by: ['type'], where, _count: true }),
    prisma.inventoryItem.findMany({ where: centerId ? { centerId } : {}, orderBy: { quantity: 'asc' } })
  ]);
  res.json({
    riskDistribution: byRisk.map(x => ({ name: x.riskLevel, value: x._count })),
    beneficiaries: byType.map(x => ({ name: x.type.replace('_', ' '), value: x._count })),
    lowStock: lowStock.filter(x => x.quantity <= x.minQuantity),
    trend: [
      { month: 'Feb', attendance: 76, nutrition: 82 },
      { month: 'Mar', attendance: 79, nutrition: 84 },
      { month: 'Apr', attendance: 81, nutrition: 83 },
      { month: 'May', attendance: 77, nutrition: 86 },
      { month: 'Jun', attendance: 84, nutrition: 88 },
      { month: 'Jul', attendance: 86, nutrition: 90 }
    ]
  });
});

r.get('/reports/beneficiaries.csv', async (req: AuthRequest, res) => {
  const type = req.query.type as string | undefined;
  const riskLevel = req.query.riskLevel as string | undefined;
  const q = req.query.q as string | undefined;

  const where: any = {
    isDeleted: false,
    ...(req.user!.centerId ? { centerId: req.user!.centerId } : {}),
    ...(type ? { type } : {}),
    ...(riskLevel ? { riskLevel } : {}),
    ...(q ? { OR: [{ name: { contains: q } }, { registrationNo: { contains: q } }, { village: { contains: q } }] } : {})
  };

  const rows = await prisma.beneficiary.findMany({ where, orderBy: { updatedAt: 'desc' } });
  const csv = [
    'Registration No,Name,Type,DOB,Village,Gram Panchayat,Nutrition Status,Risk Level,Phone',
    ...rows.map(b =>
      [
        b.registrationNo,
        b.name,
        b.type,
        new Date(b.dob).toISOString().split('T')[0],
        b.village,
        b.gramPanchayat,
        b.nutritionStatus,
        b.riskLevel,
        b.phone || ''
      ]
        .map(v => `"${v}"`)
        .join(',')
    )
  ].join('\n');

  const filename = type ? `care-connect-${type.toLowerCase()}-beneficiaries.csv` : 'care-connect-beneficiaries.csv';
  res.setHeader('Content-Type', 'text/csv');
  res.attachment(filename);
  res.send(csv);
});

r.get('/attendance', async (req: AuthRequest, res) => {
  const centerId = req.user!.centerId || undefined;
  const dateStr = (req.query.date as string) || new Date().toISOString().split('T')[0];
  const dateObj = new Date(dateStr);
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
      attendance: {
        where: {
          date: dateObj
        }
      }
    },
    orderBy: { name: 'asc' }
  });

  const formatted = children.map(c => ({
    id: c.id,
    registrationNo: c.registrationNo,
    name: c.name,
    village: c.village,
    status: c.attendance[0]?.status || 'PRESENT'
  }));

  res.json({ date: dateStr, children: formatted });
});

// Mark Attendance: WORKER & SUPER_ADMIN Only
r.post('/attendance/mark', authorize('SUPER_ADMIN', 'WORKER'), async (req: AuthRequest, res) => {
  const schema = z.object({
    date: z.string(),
    records: z.array(
      z.object({
        beneficiaryId: z.string(),
        status: z.enum(['PRESENT', 'ABSENT'])
      })
    )
  });

  const { date, records } = schema.parse(req.body);
  const dateObj = new Date(date);

  let updatedCount = 0;
  for (const item of records) {
    await prisma.attendance.upsert({
      where: {
        beneficiaryId_date: {
          beneficiaryId: item.beneficiaryId,
          date: dateObj
        }
      },
      update: { status: item.status },
      create: {
        beneficiaryId: item.beneficiaryId,
        date: dateObj,
        status: item.status
      }
    });
    updatedCount++;
  }

  res.json({ message: `Successfully saved attendance for ${updatedCount} children.`, date });
});

r.get('/notifications', async (req: AuthRequest, res) =>
  res.json(await prisma.notification.findMany({ where: { userId: req.user!.id }, orderBy: { createdAt: 'desc' } }))
);

export default r;
