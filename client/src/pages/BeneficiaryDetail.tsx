import { useParams, Link, useOutletContext, useNavigate } from 'react-router-dom';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import api from '../api';
import { ArrowLeft, HeartPulse, ShieldAlert, Plus, Trash2 } from 'lucide-react';
import { useState } from 'react';

export default function BeneficiaryDetail() {
  const { role } = (useOutletContext() as any) || { role: 'WORKER' };
  const canAddGrowth = ['WORKER', 'SUPERVISOR', 'CDPO', 'SUPER_ADMIN'].includes(role);
  const { id } = useParams();
  const nav = useNavigate();
  const qc = useQueryClient();
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState<any>({ weight: '', height: '', muac: '', nutritionStatus: 'Normal' });

  const { data: b, isLoading } = useQuery({
    queryKey: ['beneficiary', id],
    queryFn: () => api.get(`/beneficiaries/${id}`).then((x: any) => x.data)
  });

  const { data: risk } = useQuery({
    queryKey: ['risk', id],
    queryFn: () => api.get(`/beneficiaries/${id}/risk`).then((x: any) => x.data),
    enabled: b?.type === 'CHILD'
  });

  const add = useMutation({
    mutationFn: () =>
      api.post(`/beneficiaries/${id}/growth`, {
        ...form,
        weight: Number(form.weight),
        height: form.height ? Number(form.height) : undefined,
        muac: form.muac ? Number(form.muac) : undefined
      }),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['beneficiary', id] });
      qc.invalidateQueries({ queryKey: ['risk', id] });
      setOpen(false);
    }
  });

  const remove = useMutation({
    mutationFn: () => api.delete(`/beneficiaries/${id}`),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['beneficiaries'] });
      nav('/beneficiaries');
    }
  });

  const handleDelete = () => {
    if (window.confirm(`Are you sure you want to permanently delete record for "${b?.name}"?`)) {
      remove.mutate();
    }
  };

  if (isLoading) {
    return (
      <div className="page">
        <div className="skeleton big" />
      </div>
    );
  }

  const growth = b.growthRecords?.[0];

  return (
    <div className="page">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
        <Link to="/beneficiaries" style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', color: 'var(--primary)', fontWeight: 600, fontSize: '13px' }}>
          <ArrowLeft size={16} /> Back to Beneficiaries
        </Link>
        {role === 'SUPER_ADMIN' && (
          <button
            onClick={handleDelete}
            className="btn-secondary"
            style={{ color: 'var(--danger)', borderColor: 'var(--danger-light)', fontSize: '12px' }}
          >
            <Trash2 size={14} /> Remove Beneficiary Record
          </button>
        )}
      </div>

      <section
        style={{
          background: 'linear-gradient(135deg, #0f3834, #1b5952)',
          color: '#fff',
          borderRadius: 'var(--radius)',
          padding: '24px',
          display: 'flex',
          gap: '20px',
          alignItems: 'center',
          marginBottom: '24px',
          boxShadow: 'var(--shadow-md)'
        }}
      >
        <div className="avatar" style={{ width: '64px', height: '64px', fontSize: '22px', backgroundColor: 'var(--primary)', color: '#fff' }}>
          {b.name.split(' ').map((x: string) => x[0]).join('')}
        </div>
        <div style={{ flex: 1 }}>
          <p style={{ fontSize: '11px', fontWeight: 700, color: 'var(--teal-light)', letterSpacing: '0.08em', textTransform: 'uppercase' }}>
            {b.registrationNo} • {b.type.replaceAll('_', ' ')}
          </p>
          <h2 style={{ fontFamily: "'Playfair Display', serif", fontSize: '28px', margin: '4px 0' }}>{b.name}</h2>
          <p style={{ fontSize: '13px', color: 'rgba(255,255,255,0.8)' }}>
            {b.village}, {b.gramPanchayat} • Caregiver: <b>{b.parentName || 'Not recorded'}</b>
          </p>
        </div>
        <span className={`badge ${b.riskLevel.toLowerCase()}`} style={{ fontSize: '12px', padding: '6px 14px' }}>
          {b.riskLevel} RISK
        </span>
      </section>

      <section className="grid-2">
        <article className="panel">
          <div className="panel-header">
            <div>
              <h3>Care Overview</h3>
              <p>Beneficiary master record</p>
            </div>
            <HeartPulse color="var(--primary)" />
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px', fontSize: '13px' }}>
            <div>
              <small style={{ fontSize: '11px', color: 'var(--text-muted)' }}>Nutrition Status</small>
              <b style={{ display: 'block', marginTop: '2px' }}>{b.nutritionStatus}</b>
            </div>
            <div>
              <small style={{ fontSize: '11px', color: 'var(--text-muted)' }}>Blood Group</small>
              <b style={{ display: 'block', marginTop: '2px' }}>{b.bloodGroup || 'A+'}</b>
            </div>
            <div>
              <small style={{ fontSize: '11px', color: 'var(--text-muted)' }}>Mobile Number</small>
              <b style={{ display: 'block', marginTop: '2px' }}>{b.phone || '9876543210'}</b>
            </div>
            <div>
              <small style={{ fontSize: '11px', color: 'var(--text-muted)' }}>Village / Address</small>
              <b style={{ display: 'block', marginTop: '2px' }}>{b.address || b.village}</b>
            </div>
          </div>
        </article>

        {b.type === 'CHILD' && (
          <article className="panel">
            <div className="panel-header">
              <div>
                <h3>Risk Intelligence Engine</h3>
                <p>Calculated Score & Recommendation</p>
              </div>
              <ShieldAlert color="var(--danger)" />
            </div>
            <div style={{ fontSize: '13px' }}>
              <div style={{ display: 'flex', alignItems: 'baseline', gap: '6px', marginBottom: '8px' }}>
                <b style={{ fontSize: '36px', color: 'var(--danger)' }}>{risk?.score || 0}</b>
                <span style={{ color: 'var(--text-muted)', fontSize: '14px' }}>/ 100 Risk Score</span>
              </div>
              <p style={{ fontWeight: 600, color: 'var(--text-main)', marginBottom: '6px' }}>
                {risk?.factors?.length ? risk.factors.join(' • ') : 'No active risk factors'}
              </p>
              <small style={{ color: 'var(--text-muted)', display: 'block', backgroundColor: 'var(--bg-main)', padding: '10px', borderRadius: '8px' }}>
                💡 {risk?.recommendation}
              </small>
            </div>
          </article>
        )}

        <article className="panel">
          <div className="panel-header">
            <div>
              <h3>Latest Measurement</h3>
              <p>Growth monitoring history</p>
            </div>
            {b.type === 'CHILD' && canAddGrowth && (
              <button className="btn-secondary" style={{ padding: '6px 12px', fontSize: '12px' }} onClick={() => setOpen(true)}>
                <Plus size={14} /> Add Check
              </button>
            )}
          </div>
          {growth ? (
            <div style={{ display: 'flex', gap: '24px' }}>
              <div>
                <b style={{ fontSize: '22px', color: 'var(--primary)', display: 'block' }}>{growth.weight} kg</b>
                <small style={{ fontSize: '11px', color: 'var(--text-muted)' }}>Weight</small>
              </div>
              <div>
                <b style={{ fontSize: '22px', color: 'var(--teal)', display: 'block' }}>{growth.height || '–'} cm</b>
                <small style={{ fontSize: '11px', color: 'var(--text-muted)' }}>Height</small>
              </div>
              <div>
                <b style={{ fontSize: '22px', color: 'var(--warning)', display: 'block' }}>{growth.muac || '–'} cm</b>
                <small style={{ fontSize: '11px', color: 'var(--text-muted)' }}>MUAC</small>
              </div>
            </div>
          ) : (
            <p style={{ color: 'var(--text-muted)', fontSize: '13px' }}>No measurement recorded yet.</p>
          )}
        </article>

        <article className="panel">
          <div className="panel-header">
            <div>
              <h3>Vaccination Schedule</h3>
              <p>Immunisation follow-up</p>
            </div>
          </div>
          {b.vaccinations?.length ? (
            <div style={{ display: 'grid', gap: '10px' }}>
              {b.vaccinations.map((v: any) => (
                <div key={v.id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '8px 0', borderBottom: '1px solid var(--border-color)' }}>
                  <div>
                    <b style={{ fontSize: '13px', display: 'block' }}>{v.vaccine}</b>
                    <small style={{ fontSize: '11px', color: 'var(--text-muted)' }}>Due Date: {new Date(v.dueDate).toLocaleDateString()}</small>
                  </div>
                  <span className={`badge ${v.status === 'OVERDUE' ? 'high' : 'low'}`}>{v.status}</span>
                </div>
              ))}
            </div>
          ) : (
            <p style={{ color: 'var(--text-muted)', fontSize: '13px' }}>No vaccination records scheduled.</p>
          )}
        </article>
      </section>

      {open && canAddGrowth && (
        <div className="modal-overlay">
          <div className="modal-content" style={{ width: '450px' }}>
            <div className="modal-header">
              <h3>Record Growth Check</h3>
              <button className="close-btn" onClick={() => setOpen(false)}>✕</button>
            </div>
            <form onSubmit={e => { e.preventDefault(); add.mutate(); }}>
              <div className="form-grid">
                <div className="form-group">
                  <label>Weight (kg)*</label>
                  <input required type="number" step="0.1" value={form.weight} onChange={e => setForm({ ...form, weight: e.target.value })} />
                </div>
                <div className="form-group">
                  <label>Height (cm)</label>
                  <input type="number" step="0.1" value={form.height} onChange={e => setForm({ ...form, height: e.target.value })} />
                </div>
                <div className="form-group">
                  <label>MUAC (cm)</label>
                  <input type="number" step="0.1" value={form.muac} onChange={e => setForm({ ...form, muac: e.target.value })} />
                </div>
                <div className="form-group">
                  <label>Nutrition Status</label>
                  <select value={form.nutritionStatus} onChange={e => setForm({ ...form, nutritionStatus: e.target.value })}>
                    <option>Normal</option>
                    <option>Moderate</option>
                    <option>Severe</option>
                  </select>
                </div>
              </div>
              <div style={{ display: 'flex', gap: '12px', justifyContent: 'flex-end', marginTop: '20px' }}>
                <button type="button" className="btn-secondary" onClick={() => setOpen(false)}>Cancel</button>
                <button type="submit" className="btn-primary">Save & Recalculate Risk</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
