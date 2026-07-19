import { Router } from 'express';
import { prisma } from '../lib/prisma.js';
import { authenticate } from '../middleware/auth.js';

const r = Router();
r.use(authenticate);

// Get GIS centers, Gram Panchayats, Villages and Risk statistics for Map View
r.get('/centres', async (_req, res) => {
  const centers = await prisma.center.findMany({
    include: {
      _count: {
        select: {
          beneficiaries: true,
          users: true,
          inventory: true
        }
      },
      beneficiaries: {
        where: { isDeleted: false },
        select: {
          id: true,
          type: true,
          riskLevel: true,
          nutritionStatus: true
        }
      }
    }
  });

  const formatted = centers.map(c => {
    const highRiskCount = c.beneficiaries.filter(b => ['HIGH', 'CRITICAL'].includes(b.riskLevel)).length;
    const moderateRiskCount = c.beneficiaries.filter(b => b.riskLevel === 'MODERATE').length;
    const childCount = c.beneficiaries.filter(b => b.type === 'CHILD').length;
    const pregnantCount = c.beneficiaries.filter(b => b.type === 'PREGNANT_WOMAN').length;

    return {
      id: c.id,
      code: c.code,
      name: c.name,
      village: c.village,
      gramPanchayat: c.gramPanchayat,
      district: c.district,
      state: c.state,
      latitude: c.latitude || 22.7196,
      longitude: c.longitude || 88.4847,
      totalBeneficiaries: c._count.beneficiaries,
      children: childCount,
      pregnantWomen: pregnantCount,
      highRiskCount,
      moderateRiskCount,
      centerPerformanceScore: Math.min(100, Math.max(50, 100 - (highRiskCount * 8)))
    };
  });

  res.json(formatted);
});

export default r;
