"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const client_1 = require("@prisma/client");
const bcrypt_1 = require("bcrypt");
const db = new client_1.PrismaClient();
async function main() {
    const hash = await bcrypt_1.default.hash('CareConnect@123', 12);
    const center = await db.center.upsert({ where: { code: 'AWC-KOL-001' }, update: {}, create: { name: 'Sundargram Anganwadi Centre', code: 'AWC-KOL-001', village: 'Sundargram', gramPanchayat: 'Barasat', district: 'North 24 Parganas', state: 'West Bengal', latitude: 22.7196, longitude: 88.4847 } });
    const users = [
        ['admin@careconnect.in', 'Asha Mukherjee', client_1.Role.SUPER_ADMIN],
        ['icds@careconnect.in', 'Rajesh Sharma', client_1.Role.ICDS_OFFICIAL],
        ['cdpo@careconnect.in', 'Sunita Mitra', client_1.Role.CDPO],
        ['supervisor@careconnect.in', 'Kavita Das', client_1.Role.SUPERVISOR],
        ['worker@careconnect.in', 'Priya Das', client_1.Role.WORKER],
        ['health@careconnect.in', 'Dr. Ananya Roy', client_1.Role.HEALTHCARE_WORKER],
        ['parent@careconnect.in', 'Rina Mondal', client_1.Role.PARENT]
    ];
    for (const [email, name, role] of users)
        await db.user.upsert({
            where: { email },
            update: { passwordHash: hash },
            create: { email, name, role, passwordHash: hash, centerId: center.id, phone: '9876543210' }
        });
    const worker = await db.user.findUniqueOrThrow({ where: { email: 'worker@careconnect.in' } });
    const demo = [
        ['CC-CH-001', 'Aarav Mondal', client_1.BeneficiaryType.CHILD, new Date('2022-03-12'), client_1.Gender.MALE, 'Moderate'],
        ['CC-CH-002', 'Mithi Das', client_1.BeneficiaryType.CHILD, new Date('2021-08-02'), client_1.Gender.FEMALE, 'Severe'],
        ['CC-PW-001', 'Kavita Saha', client_1.BeneficiaryType.PREGNANT_WOMAN, new Date('1998-10-20'), client_1.Gender.FEMALE, 'High Risk'],
        ['CC-LM-001', 'Nandini Pal', client_1.BeneficiaryType.LACTATING_MOTHER, new Date('1997-02-15'), client_1.Gender.FEMALE, 'Normal']
    ];
    for (const [registrationNo, name, type, dob, gender, nutritionStatus] of demo) {
        const b = await db.beneficiary.upsert({ where: { registrationNo }, update: {}, create: { registrationNo, name, type, dob, gender, nutritionStatus, riskLevel: nutritionStatus === 'Severe' ? client_1.RiskLevel.HIGH : nutritionStatus === 'High Risk' ? client_1.RiskLevel.HIGH : client_1.RiskLevel.LOW, parentName: 'Rina Mondal', phone: '9876543210', village: 'Sundargram', gramPanchayat: 'Barasat', centerId: center.id, createdById: worker.id } });
        if (type === client_1.BeneficiaryType.CHILD) {
            await db.growthRecord.create({ data: { beneficiaryId: b.id, weight: name === 'Mithi Das' ? 10.1 : 13.4, height: name === 'Mithi Das' ? 91 : 97, muac: name === 'Mithi Das' ? 11.2 : 13.8, nutritionStatus } });
            await db.learningAssessment.create({ data: { beneficiaryId: b.id, alphabet: name === 'Mithi Das' ? 32 : 82, numbers: name === 'Mithi Das' ? 25 : 75, colors: 60, shapes: 65, motorSkills: 70, communication: 65 } });
            await db.vaccination.create({ data: { beneficiaryId: b.id, vaccine: 'DPT Booster', dueDate: new Date('2026-06-15'), status: name === 'Mithi Das' ? 'OVERDUE' : 'DUE' } });
            for (let i = 1; i <= 15; i++)
                await db.attendance.upsert({ where: { beneficiaryId_date: { beneficiaryId: b.id, date: new Date(2026, 6, i) } }, update: {}, create: { beneficiaryId: b.id, date: new Date(2026, 6, i), status: i % 5 === 0 ? client_1.AttendanceStatus.ABSENT : client_1.AttendanceStatus.PRESENT } });
        }
        else if (type === client_1.BeneficiaryType.PREGNANT_WOMAN)
            await db.ancVisit.create({ data: { beneficiaryId: b.id, trimester: 2, bloodPressure: '145/95', hemoglobin: 9.2, weight: 56, highRisk: true, hospital: 'Barasat District Hospital', doctorNotes: 'Monitor BP weekly' } });
    }
    const mithi = await db.beneficiary.findUniqueOrThrow({ where: { registrationNo: 'CC-CH-002' } });
    await db.alert.upsert({ where: { id: 'seed-high-risk' }, update: {}, create: { id: 'seed-high-risk', beneficiaryId: mithi.id, type: client_1.AlertType.HIGH_RISK_CHILD, level: client_1.RiskLevel.HIGH, title: 'High nutrition risk', message: 'Mithi has low MUAC and below-expected weight.', recommendation: 'Schedule immediate nutrition counselling and weekly growth monitoring.' } });
    for (const [name, category, quantity, minQuantity] of [['Take Home Ration', 'Nutrition', 8, 15], ['Iron Folic Acid Tablets', 'Medicine', 240, 100], ['Growth Monitoring Cards', 'Supplies', 30, 20]])
        await db.inventoryItem.create({ data: { centerId: center.id, name, category, quantity, minQuantity } }).catch(() => { });
    for (const [key, weight, threshold, description] of [['LOW_MUAC', 40, 11.5, 'MUAC below 11.5 cm'], ['LOW_ATTENDANCE', 25, 60, 'Attendance below 60%'], ['LOW_LEARNING', 20, 45, 'Learning average below 45%'], ['MISSED_VACCINATION', 15, 0, 'Vaccination due date passed']])
        await db.riskRule.upsert({ where: { key }, update: { weight, threshold, description }, create: { key, weight, threshold, description } });
}
main().then(() => db.$disconnect()).catch(e => { console.error(e); db.$disconnect(); process.exit(1); });
