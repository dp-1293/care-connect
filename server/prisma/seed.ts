import { PrismaClient, Role, BeneficiaryType, Gender, AttendanceStatus, RiskLevel, AlertType } from '@prisma/client';
import bcrypt from 'bcrypt';

const db = new PrismaClient();

async function main() {
  const hash = await bcrypt.hash('CareConnect@123', 12);
  const center = await db.center.upsert({
    where: { code: 'AWC-KOL-001' },
    update: {},
    create: {
      name: 'Sundargram Anganwadi Centre',
      code: 'AWC-KOL-001',
      village: 'Sundargram',
      gramPanchayat: 'Barasat',
      district: 'North 24 Parganas',
      state: 'West Bengal',
      latitude: 22.7196,
      longitude: 88.4847
    }
  });

  const users: Array<[string, string, Role]> = [
    ['admin@careconnect.in', 'Asha Mukherjee', Role.SUPER_ADMIN],
    ['icds@careconnect.in', 'Rajesh Sharma', Role.ICDS_OFFICIAL],
    ['cdpo@careconnect.in', 'Sunita Mitra', Role.CDPO],
    ['supervisor@careconnect.in', 'Kavita Das', Role.SUPERVISOR],
    ['worker@careconnect.in', 'Priya Das', Role.WORKER],
    ['health@careconnect.in', 'Dr. Ananya Roy', Role.HEALTHCARE_WORKER],
    ['parent@careconnect.in', 'Rina Mondal', Role.PARENT]
  ];

  for (const [email, name, role] of users) {
    await db.user.upsert({
      where: { email },
      update: { passwordHash: hash },
      create: { email, name, role, passwordHash: hash, centerId: center.id, phone: '9876543210' }
    });
  }

  const worker = await db.user.findUniqueOrThrow({ where: { email: 'worker@careconnect.in' } });
  const demo: Array<[string, string, BeneficiaryType, Date, Gender, string]> = [
    ['CC-CH-001', 'Aarav Mondal', BeneficiaryType.CHILD, new Date('2022-03-12'), Gender.MALE, 'Moderate'],
    ['CC-CH-002', 'Mithi Das', BeneficiaryType.CHILD, new Date('2021-08-02'), Gender.FEMALE, 'Severe'],
    ['CC-PW-001', 'Kavita Saha', BeneficiaryType.PREGNANT_WOMAN, new Date('1998-10-20'), Gender.FEMALE, 'High Risk'],
    ['CC-LM-001', 'Nandini Pal', BeneficiaryType.LACTATING_MOTHER, new Date('1997-02-15'), Gender.FEMALE, 'Normal']
  ];

  for (const [registrationNo, name, type, dob, gender, nutritionStatus] of demo) {
    const b = await db.beneficiary.upsert({
      where: { registrationNo },
      update: {},
      create: {
        registrationNo,
        name,
        type,
        dob,
        gender,
        nutritionStatus,
        riskLevel: nutritionStatus === 'Severe' || nutritionStatus === 'High Risk' ? RiskLevel.HIGH : RiskLevel.LOW,
        parentName: 'Rina Mondal',
        phone: '9876543210',
        village: 'Sundargram',
        gramPanchayat: 'Barasat',
        centerId: center.id,
        createdById: worker.id
      }
    });

    if (type === BeneficiaryType.CHILD) {
      await db.growthRecord.create({
        data: {
          beneficiaryId: b.id,
          weight: name === 'Mithi Das' ? 10.1 : 13.4,
          height: name === 'Mithi Das' ? 91 : 97,
          muac: name === 'Mithi Das' ? 11.2 : 13.8,
          nutritionStatus
        }
      });
      await db.learningAssessment.create({
        data: {
          beneficiaryId: b.id,
          alphabet: name === 'Mithi Das' ? 32 : 82,
          numbers: name === 'Mithi Das' ? 25 : 75,
          colors: 60,
          shapes: 65,
          motorSkills: 70,
          communication: 65
        }
      });
      await db.vaccination.create({
        data: {
          beneficiaryId: b.id,
          vaccine: 'DPT Booster',
          dueDate: new Date('2026-06-15'),
          status: name === 'Mithi Das' ? 'OVERDUE' : 'DUE'
        }
      });
      for (let i = 1; i <= 15; i++) {
        await db.attendance.upsert({
          where: { beneficiaryId_date: { beneficiaryId: b.id, date: new Date(2026, 6, i) } },
          update: {},
          create: {
            beneficiaryId: b.id,
            date: new Date(2026, 6, i),
            status: i % 5 === 0 ? AttendanceStatus.ABSENT : AttendanceStatus.PRESENT
          }
        });
      }
    } else if (type === BeneficiaryType.PREGNANT_WOMAN) {
      await db.ancVisit.create({
        data: {
          beneficiaryId: b.id,
          trimester: 2,
          bloodPressure: '145/95',
          hemoglobin: 9.2,
          weight: 56,
          highRisk: true,
          hospital: 'Barasat District Hospital',
          doctorNotes: 'Monitor BP weekly'
        }
      });
    }
  }

  const mithi = await db.beneficiary.findUniqueOrThrow({ where: { registrationNo: 'CC-CH-002' } });
  await db.alert.upsert({
    where: { id: 'seed-high-risk' },
    update: {},
    create: {
      id: 'seed-high-risk',
      beneficiaryId: mithi.id,
      type: AlertType.HIGH_RISK_CHILD,
      level: RiskLevel.HIGH,
      title: 'High nutrition risk',
      message: 'Mithi has low MUAC and below-expected weight.',
      recommendation: 'Schedule immediate nutrition counselling and weekly growth monitoring.'
    }
  });

  const inventory: Array<[string, string, number, number]> = [
    ['Take Home Ration', 'Nutrition', 8, 15],
    ['Iron Folic Acid Tablets', 'Medicine', 240, 100],
    ['Growth Monitoring Cards', 'Supplies', 30, 20]
  ];

  for (const [name, category, quantity, minQuantity] of inventory) {
    await db.inventoryItem
      .create({
        data: {
          centerId: center.id,
          name,
          category,
          quantity,
          minQuantity
        }
      })
      .catch(() => {});
  }

  const rules: Array<[string, number, number, string]> = [
    ['LOW_MUAC', 40, 11.5, 'MUAC below 11.5 cm'],
    ['LOW_ATTENDANCE', 25, 60, 'Attendance below 60%'],
    ['LOW_LEARNING', 20, 45, 'Learning average below 45%'],
    ['MISSED_VACCINATION', 15, 0, 'Vaccination due date passed']
  ];

  for (const [key, weight, threshold, description] of rules) {
    await db.riskRule.upsert({
      where: { key },
      update: { weight, threshold, description },
      create: { key, weight, threshold, description }
    });
  }
}

main()
  .then(() => db.$disconnect())
  .catch(e => {
    console.error(e);
    db.$disconnect();
    process.exit(1);
  });
