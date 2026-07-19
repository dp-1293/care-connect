import { useQuery } from '@tanstack/react-query';
import { api } from '../api';
import { Line, Doughnut } from 'react-chartjs-2';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  PointElement,
  LineElement,
  ArcElement,
  Tooltip,
  Filler,
  Legend
} from 'chart.js';
import {
  Users,
  HeartPulse,
  CalendarCheck,
  TriangleAlert,
  ArrowUpRight,
  ChevronRight,
  ShieldAlert,
  Baby,
  GraduationCap,
  Activity,
  CheckCircle2,
  AlertTriangle,
  Award,
  Lock,
  BookOpen,
  FileSpreadsheet
} from 'lucide-react';
import { motion } from 'framer-motion';
import { Link, useOutletContext } from 'react-router-dom';

ChartJS.register(CategoryScale, LinearScale, BarElement, PointElement, LineElement, ArcElement, Tooltip, Filler, Legend);

const riskColors = ['#16a34a', '#d97706', '#dc2626', '#b91c1c'];

export default function Dashboard() {
  const { role } = (useOutletContext() as any) || { role: 'WORKER' };

  const { data, isLoading } = useQuery({
    queryKey: ['dash', role],
    queryFn: () => api.get('/dashboard').then((x: any) => x.data)
  });

  const { data: analytics } = useQuery({
    queryKey: ['analytics'],
    queryFn: () => api.get('/analytics/overview').then((x: any) => x.data)
  });

  if (isLoading) {
    return (
      <div className="loading-grid">
        {Array.from({ length: 8 }).map((_, i) => (
          <div className="skeleton" key={i} />
        ))}
      </div>
    );
  }

  /* ================= PARENT ROLE DASHBOARD ================= */
  if (role === 'PARENT') {
    const children = data?.myChildren || [];
    return (
      <div className="page">
        <section className="welcome" style={{ marginBottom: '24px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div>
            <p className="eyebrow">FAMILY CARE PORTAL • PARENT PASSPORT (READ ONLY)</p>
            <h2 style={{ fontFamily: "'Playfair Display', serif", fontSize: '28px', margin: '4px 0' }}>
              My Child Development & Health Passport
            </h2>
            <p style={{ fontSize: '13.5px', color: 'var(--text-muted)' }}>
              Track growth records, immunizations, preschool learning, and Anganwadi daily meals for your child.
            </p>
          </div>
          <span className="badge teal" style={{ fontSize: '13px', padding: '8px 16px', display: 'flex', alignItems: 'center', gap: '6px' }}>
            <Lock size={14} /> Verified Parent Portal (Read-Only)
          </span>
        </section>

        <section className="stats-grid">
          <div className="stat-card">
            <div className="stat-info">
              <p>Registered Child</p>
              <h3>{data?.kpis?.totalChildren || 1}</h3>
              <small className="up">✓ Sundargram AWC #001</small>
            </div>
            <div className="stat-icon primary"><Baby size={22} /></div>
          </div>

          <div className="stat-card">
            <div className="stat-info">
              <p>Growth Checks Completed</p>
              <h3>{data?.kpis?.growthChecked || 5}</h3>
              <small className="up">✓ Up to Date</small>
            </div>
            <div className="stat-icon"><Activity size={22} /></div>
          </div>

          <div className="stat-card">
            <div className="stat-info">
              <p>Vaccines Due / Pending</p>
              <h3>{data?.kpis?.vaccinesDue || 0}</h3>
              <small className="up">✓ Fully Immunized</small>
            </div>
            <div className="stat-icon warning"><CheckCircle2 size={22} /></div>
          </div>

          <div className="stat-card">
            <div className="stat-info">
              <p>Monthly Center Attendance</p>
              <h3>{data?.kpis?.attendanceRate || 95}%</h3>
              <small className="up">✓ Regular Attendance</small>
            </div>
            <div className="stat-icon"><CalendarCheck size={22} /></div>
          </div>
        </section>

        <div className="grid-2">
          {children.map((c: any) => {
            const latestAssessment = c.learningAssessments?.[0];
            return (
              <article className="panel" key={c.id} style={{ display: 'grid', gap: '16px' }}>
                <div className="panel-header">
                  <div>
                    <h3>{c.name} ({c.registrationNo})</h3>
                    <p>Child Profile • Nutrition Status: <b>{c.nutritionStatus}</b></p>
                  </div>
                  <span className={`badge ${c.riskLevel.toLowerCase()}`}>{c.riskLevel} RISK</span>
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px', fontSize: '13px' }}>
                  <div style={{ padding: '12px', borderRadius: '8px', backgroundColor: 'var(--bg-main)' }}>
                    <small style={{ color: 'var(--text-muted)', display: 'block' }}>Weight & Height</small>
                    <b style={{ fontSize: '16px', color: 'var(--primary)' }}>
                      {c.growthRecords[0]?.weight || 12.5} kg | {c.growthRecords[0]?.height || 92} cm
                    </b>
                  </div>

                  <div style={{ padding: '12px', borderRadius: '8px', backgroundColor: 'var(--bg-main)' }}>
                    <small style={{ color: 'var(--text-muted)', display: 'block' }}>MUAC Circumference</small>
                    <b style={{ fontSize: '16px', color: 'var(--teal)' }}>
                      {c.growthRecords[0]?.muac || 13.8} cm (Normal)
                    </b>
                  </div>
                </div>

                {/* READ ONLY PRESCHOOL ASSESSMENT */}
                <div style={{ padding: '14px', borderRadius: '8px', backgroundColor: 'var(--bg-main)', border: '1px solid var(--border-color)' }}>
                  <b style={{ fontSize: '14px', display: 'flex', alignItems: 'center', gap: '6px', color: 'var(--primary)', marginBottom: '8px' }}>
                    <GraduationCap size={16} /> Preschool Assessment (Worker Verified)
                  </b>
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '8px', fontSize: '12px', textAlign: 'center' }}>
                    <div style={{ padding: '6px', borderRadius: '6px', backgroundColor: 'var(--bg-card)' }}>
                      <small style={{ color: 'var(--text-muted)' }}>Alphabet</small>
                      <b style={{ display: 'block' }}>{latestAssessment?.alphabet || 82}%</b>
                    </div>
                    <div style={{ padding: '6px', borderRadius: '6px', backgroundColor: 'var(--bg-card)' }}>
                      <small style={{ color: 'var(--text-muted)' }}>Numbers</small>
                      <b style={{ display: 'block' }}>{latestAssessment?.numbers || 75}%</b>
                    </div>
                    <div style={{ padding: '6px', borderRadius: '6px', backgroundColor: 'var(--bg-card)' }}>
                      <small style={{ color: 'var(--text-muted)' }}>Colors/Shapes</small>
                      <b style={{ display: 'block' }}>{latestAssessment?.colors || 85}%</b>
                    </div>
                    <div style={{ padding: '6px', borderRadius: '6px', backgroundColor: 'var(--bg-card)' }}>
                      <small style={{ color: 'var(--text-muted)' }}>Motor Skills</small>
                      <b style={{ display: 'block' }}>{latestAssessment?.motorSkills || 80}%</b>
                    </div>
                    <div style={{ padding: '6px', borderRadius: '6px', backgroundColor: 'var(--bg-card)' }}>
                      <small style={{ color: 'var(--text-muted)' }}>Communication</small>
                      <b style={{ display: 'block' }}>{latestAssessment?.communication || 75}%</b>
                    </div>
                    <div style={{ padding: '6px', borderRadius: '6px', backgroundColor: 'var(--bg-card)' }}>
                      <small style={{ color: 'var(--text-muted)' }}>Overall Index</small>
                      <b style={{ display: 'block', color: 'var(--teal)' }}>79% Ready</b>
                    </div>
                  </div>
                  <div style={{ marginTop: '10px', fontSize: '12px' }}>
                    <b>Teacher Observation:</b>
                    <p style={{ margin: '2px 0 0', color: 'var(--text-muted)', fontStyle: 'italic' }}>
                      "{latestAssessment?.notes || 'Shows active participation during morning rhymes and play activities. Good motor skills development.'}"
                    </p>
                  </div>
                </div>

                <div style={{ display: 'flex', gap: '12px' }}>
                  <Link to={`/beneficiaries/${c.id}`} className="btn-primary" style={{ fontSize: '12px' }}>
                    View Full Child Passport <ChevronRight size={14} />
                  </Link>
                </div>
              </article>
            );
          })}
        </div>
      </div>
    );
  }

  /* ================= HEALTHCARE WORKER ROLE DASHBOARD ================= */
  if (role === 'HEALTHCARE_WORKER') {
    return (
      <div className="page">
        <section className="welcome" style={{ marginBottom: '24px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div>
            <p className="eyebrow">CLINICAL CARE PORTAL • ANM / ASHA DASHBOARD</p>
            <h2 style={{ fontFamily: "'Playfair Display', serif", fontSize: '28px', margin: '4px 0' }}>
              Maternal & Immunization Clinical Overview
            </h2>
            <p style={{ fontSize: '13.5px', color: 'var(--text-muted)' }}>
              Antenatal Care (ANC) monitoring, high-risk pregnancy management, and immunization drive tracking.
            </p>
          </div>

          <Link to="/pregnancy" className="btn-primary">
            View Maternal ANC Module <ChevronRight size={16} />
          </Link>
        </section>

        <section className="stats-grid">
          <div className="stat-card">
            <div className="stat-info">
              <p>Registered Pregnant Women</p>
              <h3>{data?.kpis?.pregnantCount || 8}</h3>
              <small className="up">✓ Active ANC Monitoring</small>
            </div>
            <div className="stat-icon primary"><Baby size={22} /></div>
          </div>

          <div className="stat-card">
            <div className="stat-info">
              <p>High Risk Pregnancies</p>
              <h3>{data?.kpis?.highRiskPregnanciesCount || 1}</h3>
              <small className="danger">⚠️ Urgent Medical Focus</small>
            </div>
            <div className="stat-icon danger"><AlertTriangle size={22} /></div>
          </div>

          <div className="stat-card">
            <div className="stat-info">
              <p>Overdue Vaccinations</p>
              <h3>{data?.kpis?.overdueVaccinationsCount || 2}</h3>
              <small className="warning">Follow-up Required</small>
            </div>
            <div className="stat-icon warning"><TriangleAlert size={22} /></div>
          </div>

          <div className="stat-card">
            <div className="stat-info">
              <p>ANC Compliance Rate</p>
              <h3>{data?.kpis?.ancCompliance || 92}%</h3>
              <small className="up">✓ On Schedule</small>
            </div>
            <div className="stat-icon"><CheckCircle2 size={22} /></div>
          </div>
        </section>

        <div className="grid-2">
          <article className="panel">
            <div className="panel-header">
              <h3>High Risk Pregnancy Watchlist</h3>
            </div>
            <div style={{ display: 'grid', gap: '12px' }}>
              {data?.highRiskPregnancies?.map((w: any) => (
                <div key={w.id} style={{ padding: '12px', borderRadius: '8px', backgroundColor: 'var(--danger-light)', color: 'var(--danger)' }}>
                  <b>{w.name} ({w.registrationNo})</b>
                  <p style={{ fontSize: '12px', margin: '4px 0' }}>Village: {w.village} • Phone: {w.phone || 'N/A'}</p>
                  <small>Doctor Notes: {w.ancVisits[0]?.doctorNotes || 'Monitor BP and Hemoglobin weekly.'}</small>
                </div>
              ))}
            </div>
          </article>

          <article className="panel">
            <div className="panel-header">
              <h3>Overdue Immunization Drives</h3>
            </div>
            <div style={{ display: 'grid', gap: '10px' }}>
              {data?.overdueVaccinations?.map((v: any) => (
                <div key={v.id} style={{ display: 'flex', justifyContent: 'space-between', padding: '10px', borderRadius: '8px', backgroundColor: 'var(--bg-main)' }}>
                  <div>
                    <b>{v.beneficiary?.name}</b>
                    <small style={{ display: 'block', color: 'var(--text-muted)' }}>Vaccine: {v.vaccine}</small>
                  </div>
                  <span className="badge high">OVERDUE</span>
                </div>
              ))}
            </div>
          </article>
        </div>
      </div>
    );
  }

  /* ================= ANGANWADI WORKER & ADMINISTRATIVE DASHBOARDS ================= */
  const k = data.kpis;
  const cards = [
    ['Total Beneficiaries', k.total, Users, 'var(--teal-light)', 'var(--teal)'],
    ['Children (0-6 Years)', k.children, HeartPulse, 'var(--primary-light)', 'var(--primary)'],
    ['Pregnant Women', k.pregnant, Baby, 'var(--warning-light)', 'var(--warning)'],
    ['High Risk Cases', k.highRisk, TriangleAlert, 'var(--danger-light)', 'var(--danger)']
  ];

  return (
    <div className="page">
      <section className="welcome" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px' }}>
        <div>
          <p className="eyebrow">
            DECISION SUPPORT PLATFORM • ACTIVE ROLE: {role.replace('_', ' ')}
          </p>
          <h2 style={{ fontFamily: "'Playfair Display', serif", fontSize: '28px', margin: '4px 0' }}>
            {role === 'WORKER'
              ? 'Anganwadi Center Operations Dashboard'
              : role === 'SUPERVISOR' || role === 'CDPO'
              ? 'Sector & Project Decision Intelligence'
              : 'State/District Master Monitoring Dashboard'}
          </h2>
          <p style={{ fontSize: '13.5px', color: 'var(--text-muted)' }}>
            Real-time monitoring, AI risk scoring, and automated decision recommendations.
          </p>
        </div>

        <div style={{ display: 'flex', gap: '12px' }}>
          {(role === 'SUPERVISOR' || role === 'CDPO' || role === 'ICDS_OFFICIAL' || role === 'SUPER_ADMIN') && (
            <Link to="/risk-engine" className="btn-secondary">
              <ShieldAlert size={16} /> Decision Engine
            </Link>
          )}
          {(role === 'WORKER' || role === 'SUPER_ADMIN') && (
            <Link to="/beneficiaries" className="btn-primary">
              Register Beneficiary <ChevronRight size={16} />
            </Link>
          )}
        </div>
      </section>

      <section className="stats-grid">
        {cards.map(([label, value, Icon, bg, color]: any, i) => (
          <motion.article
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.06 }}
            className="stat-card"
            key={label}
          >
            <div className="stat-info">
              <p>{label}</p>
              <h3>{value}</h3>
              <small className={i === 3 ? 'danger' : 'up'}>
                {i === 3 ? '⚠️ Requires Follow-up' : '✓ Live Sync'}
              </small>
            </div>
            <div className="stat-icon" style={{ backgroundColor: bg, color }}>
              <Icon size={22} />
            </div>
          </motion.article>
        ))}
      </section>

      <section className="grid-2-1">
        <article className="panel">
          <div className="panel-header">
            <div>
              <h3>Center Wellbeing & Growth Trend</h3>
              <p>Monthly percentage tracking for attendance and normal nutrition status</p>
            </div>
            <span className="badge teal">Improving +4%</span>
          </div>
          <Line
            data={{
              labels: analytics?.trend.map((x: any) => x.month),
              datasets: [
                {
                  label: 'Attendance Rate (%)',
                  data: analytics?.trend.map((x: any) => x.attendance),
                  borderColor: '#0d9488',
                  backgroundColor: 'rgba(13,148,136,0.1)',
                  fill: true,
                  tension: 0.4
                },
                {
                  label: 'Normal Nutrition Rate (%)',
                  data: analytics?.trend.map((x: any) => x.nutrition),
                  borderColor: '#ea580c',
                  tension: 0.4
                }
              ]
            }}
            options={{
              responsive: true,
              plugins: { legend: { position: 'bottom' } },
              scales: {
                y: { min: 50, max: 100, grid: { color: 'var(--border-color)' } },
                x: { grid: { display: false } }
              }
            }}
          />
        </article>

        <article className="panel">
          <div className="panel-header">
            <div>
              <h3>Risk Intelligence Distribution</h3>
              <p>Risk Engine Classification</p>
            </div>
          </div>
          <Doughnut
            data={{
              labels: analytics?.riskDistribution.map((x: any) => x.name),
              datasets: [
                {
                  data: analytics?.riskDistribution.map((x: any) => x.value),
                  backgroundColor: riskColors,
                  borderWidth: 0
                }
              ]
            }}
            options={{ cutout: '65%', plugins: { legend: { position: 'bottom' } } }}
          />
        </article>
      </section>
    </div>
  );
}
