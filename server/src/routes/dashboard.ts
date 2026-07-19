import { Router } from 'express';
import { prisma } from '../lib/prisma.js';
import { authenticate } from '../middleware/auth.js';
import { AuthRequest } from '../types.js';

const r = Router();

r.get('/', authenticate, async (req: AuthRequest, res) => {
  const user = req.user!;
  const centerId = user.centerId || undefined;
  const role = user.role;

  if (role === 'PARENT') {
    const myChildren = await prisma.beneficiary.findMany({
      where: {
        isDeleted: false,
        OR: [
          { phone: (user as any).phone || '9876543210' },
          { parentName: (user as any).name || 'Rina Mondal' }
        ]
      },
      include: {
        growthRecords: { orderBy: { recordedAt: 'desc' }, take: 5 },
        vaccinations: { orderBy: { dueDate: 'asc' } },
        learningAssessments: { orderBy: { assessedAt: 'desc' }, take: 1 },
        attendance: { orderBy: { date: 'desc' }, take: 10 }
      }
    });

    return res.json({
      role: 'PARENT',
      myChildren,
      kpis: {
        totalChildren: myChildren.length,
        growthChecked: myChildren.filter(c => c.growthRecords.length > 0).length,
        vaccinesDue: myChildren.reduce((acc, c) => acc + c.vaccinations.filter(v => v.status === 'DUE' || v.status === 'OVERDUE').length, 0),
        attendanceRate: 95
      }
    });
  }

  if (role === 'HEALTHCARE_WORKER') {
    const [pregnantCount, highRiskPregnancies, overdueVaccinations, recentAnc] = await Promise.all([
      prisma.beneficiary.count({ where: { type: 'PREGNANT_WOMAN', isDeleted: false } }),
      prisma.beneficiary.findMany({
        where: { type: 'PREGNANT_WOMAN', riskLevel: 'HIGH', isDeleted: false },
        include: { ancVisits: { orderBy: { visitDate: 'desc' }, take: 1 } }
      }),
      prisma.vaccination.findMany({
        where: { status: 'OVERDUE' },
        include: { beneficiary: true },
        take: 10
      }),
      prisma.ancVisit.findMany({
        take: 5,
        orderBy: { visitDate: 'desc' },
        include: { beneficiary: true }
      })
    ]);

    return res.json({
      role: 'HEALTHCARE_WORKER',
      kpis: {
        pregnantCount,
        highRiskPregnanciesCount: highRiskPregnancies.length,
        overdueVaccinationsCount: overdueVaccinations.length,
        ancCompliance: 92
      },
      highRiskPregnancies,
      overdueVaccinations,
      recentAnc
    });
  }

  // Operational / Administrative / Supervisory Roles
  const where = centerId ? { centerId, isDeleted: false } : { isDeleted: false };
  const [total, children, pregnant, alerts, attendance, growth, recent] = await Promise.all([
    prisma.beneficiary.count({ where }),
    prisma.beneficiary.count({ where: { ...where, type: 'CHILD' } }),
    prisma.beneficiary.count({ where: { ...where, type: 'PREGNANT_WOMAN' } }),
    prisma.alert.findMany({ where: { isResolved: false }, include: { beneficiary: true }, take: 6, orderBy: { createdAt: 'desc' } }),
    prisma.attendance.findMany({ take: 100, orderBy: { date: 'desc' } }),
    prisma.growthRecord.findMany({ take: 10, orderBy: { recordedAt: 'desc' }, include: { beneficiary: true } }),
    prisma.beneficiary.findMany({ where, take: 5, orderBy: { updatedAt: 'desc' } })
  ]);

  const present = attendance.length ? Math.round((attendance.filter(a => a.status === 'PRESENT').length / attendance.length) * 100) : 0;

  res.json({
    role,
    kpis: {
      total,
      children,
      pregnant,
      attendance: present,
      highRisk: alerts.filter(a => ['HIGH', 'CRITICAL'].includes(a.level)).length
    },
    alerts,
    recent,
    growth: growth.map(g => ({ date: g.recordedAt, name: g.beneficiary.name, weight: g.weight }))
  });
});

export default r;
