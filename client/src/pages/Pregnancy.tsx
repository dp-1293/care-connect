import { useState, useEffect } from 'react';
import api from '../api';
import { Baby, Plus, AlertTriangle, Activity, CheckCircle2, Lock } from 'lucide-react';
import { useOutletContext } from 'react-router-dom';

export default function Pregnancy() {
  const { role } = (useOutletContext() as any) || { role: 'WORKER' };
  const canLogAnc = ['HEALTHCARE_WORKER', 'WORKER', 'SUPERVISOR', 'CDPO', 'SUPER_ADMIN'].includes(role);

  const [list, setList] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedWoman, setSelectedWoman] = useState<any>(null);
  const [showModal, setShowModal] = useState(false);
  const [form, setForm] = useState({
    trimester: 2,
    bloodPressure: '120/80',
    hemoglobin: 11.2,
    weight: 58,
    highRisk: false,
    hospital: 'Barasat District Hospital',
    doctorNotes: ''
  });

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const res = await api.get('/pregnancy');
      setList(res.data);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  const handleAddAnc = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!canLogAnc) {
      alert('Unauthorized: Only Healthcare Workers (ANM/ASHA) and Anganwadi Workers can log ANC visits.');
      return;
    }
    if (!selectedWoman) return;
    try {
      await api.post(`/pregnancy/${selectedWoman.id}/anc`, form);
      setShowModal(false);
      fetchData();
    } catch (err) {
      alert('Failed to save ANC record');
    }
  };

  if (loading) {
    return <div className="page"><p>Loading Maternal & Pregnancy Records...</p></div>;
  }

  const highRiskCount = list.filter(w => w.riskLevel === 'HIGH' || w.riskLevel === 'CRITICAL').length;

  return (
    <div className="page">
      <div className="page-heading">
        <div>
          <h2>Maternal & Pregnancy Care Module</h2>
          <p>Integrated Antenatal Care (ANC) monitoring, anemia tracking, EDD, and high-risk pregnancy management.</p>
        </div>
      </div>

      <div className="stats-grid">
        <div className="stat-card">
          <div className="stat-info">
            <p>Total Registered Pregnant Women</p>
            <h3>{list.length}</h3>
            <small className="up">✓ Active Monitoring</small>
          </div>
          <div className="stat-icon primary"><Baby size={22} /></div>
        </div>

        <div className="stat-card">
          <div className="stat-info">
            <p>High Risk Pregnancies</p>
            <h3>{highRiskCount}</h3>
            <small className="danger">⚠️ Urgent Medical Focus</small>
          </div>
          <div className="stat-icon danger"><AlertTriangle size={22} /></div>
        </div>

        <div className="stat-card">
          <div className="stat-info">
            <p>Average Hemoglobin Level</p>
            <h3>10.4 g/dL</h3>
            <small className="up">IFA Supplementation Active</small>
          </div>
          <div className="stat-icon warning"><Activity size={22} /></div>
        </div>

        <div className="stat-card">
          <div className="stat-info">
            <p>ANC Visit Compliance</p>
            <h3>92%</h3>
            <small className="up">✓ On Schedule</small>
          </div>
          <div className="stat-icon"><CheckCircle2 size={22} /></div>
        </div>
      </div>

      <div className="panel">
        <div className="panel-header">
          <h3>Registered Pregnant Beneficiaries & ANC Logs</h3>
          {!canLogAnc && (
            <span className="badge teal" style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
              <Lock size={12} /> Read-Only View ({role.replace('_', ' ')})
            </span>
          )}
        </div>

        <div className="table-panel" style={{ border: 'none' }}>
          <table>
            <thead>
              <tr>
                <th>Beneficiary Name</th>
                <th>Registration No</th>
                <th>Village</th>
                <th>Risk Level</th>
                <th>Latest BP / Hb</th>
                <th>Trimester</th>
                {canLogAnc && <th>Actions</th>}
              </tr>
            </thead>
            <tbody>
              {list.map(w => {
                const lastAnc = w.ancVisits?.[0];
                return (
                  <tr key={w.id}>
                    <td>
                      <div className="person-cell">
                        <div className="avatar" style={{ backgroundColor: 'var(--primary-light)', color: 'var(--primary)' }}>
                          {w.name.slice(0, 2).toUpperCase()}
                        </div>
                        <div>
                          <b>{w.name}</b>
                          <small>Phone: {w.phone || 'N/A'}</small>
                        </div>
                      </div>
                    </td>
                    <td><b>{w.registrationNo}</b></td>
                    <td>{w.village}</td>
                    <td>
                      <span className={`badge ${w.riskLevel.toLowerCase()}`}>
                        {w.riskLevel}
                      </span>
                    </td>
                    <td>
                      {lastAnc ? (
                        <span>
                          BP: <b>{lastAnc.bloodPressure || 'N/A'}</b> | Hb: <b>{lastAnc.hemoglobin ? `${lastAnc.hemoglobin} g/dL` : 'N/A'}</b>
                        </span>
                      ) : (
                        <span style={{ color: 'var(--text-muted)' }}>No ANC Logged</span>
                      )}
                    </td>
                    <td>
                      <b>Trimester {lastAnc?.trimester || 1}</b>
                    </td>
                    {canLogAnc && (
                      <td>
                        <button
                          className="btn-secondary"
                          style={{ padding: '6px 12px', fontSize: '12px' }}
                          onClick={() => {
                            setSelectedWoman(w);
                            setShowModal(true);
                          }}
                        >
                          <Plus size={14} /> Log ANC Visit
                        </button>
                      </td>
                    )}
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {showModal && selectedWoman && canLogAnc && (
        <div className="modal-overlay">
          <div className="modal-content">
            <div className="modal-header">
              <h3>Log ANC Visit for {selectedWoman.name}</h3>
              <button className="close-btn" onClick={() => setShowModal(false)}>✕</button>
            </div>
            <form onSubmit={handleAddAnc}>
              <div className="form-grid">
                <div className="form-group">
                  <label>Trimester</label>
                  <select
                    value={form.trimester}
                    onChange={e => setForm({ ...form, trimester: Number(e.target.value) })}
                  >
                    <option value={1}>Trimester 1 (1-12 weeks)</option>
                    <option value={2}>Trimester 2 (13-27 weeks)</option>
                    <option value={3}>Trimester 3 (28-40 weeks)</option>
                  </select>
                </div>

                <div className="form-group">
                  <label>Blood Pressure (mmHg)</label>
                  <input
                    type="text"
                    value={form.bloodPressure}
                    onChange={e => setForm({ ...form, bloodPressure: e.target.value })}
                    placeholder="e.g. 120/80"
                  />
                </div>

                <div className="form-group">
                  <label>Hemoglobin (g/dL)</label>
                  <input
                    type="number"
                    step="0.1"
                    value={form.hemoglobin}
                    onChange={e => setForm({ ...form, hemoglobin: Number(e.target.value) })}
                  />
                </div>

                <div className="form-group">
                  <label>Weight (kg)</label>
                  <input
                    type="number"
                    step="0.5"
                    value={form.weight}
                    onChange={e => setForm({ ...form, weight: Number(e.target.value) })}
                  />
                </div>

                <div className="form-group full">
                  <label>Referral Hospital / Sub-Center</label>
                  <input
                    type="text"
                    value={form.hospital}
                    onChange={e => setForm({ ...form, hospital: e.target.value })}
                  />
                </div>

                <div className="form-group full">
                  <label>Doctor / ANM Clinical Notes</label>
                  <textarea
                    rows={3}
                    value={form.doctorNotes}
                    onChange={e => setForm({ ...form, doctorNotes: e.target.value })}
                    placeholder="Enter any complications, IFA dosage, or next follow up date..."
                  />
                </div>

                <div className="form-group full">
                  <label style={{ flexDirection: 'row', alignItems: 'center', gap: '8px' }}>
                    <input
                      type="checkbox"
                      checked={form.highRisk}
                      onChange={e => setForm({ ...form, highRisk: e.target.checked })}
                    />
                    Flag as High Risk Pregnancy
                  </label>
                </div>
              </div>

              <div style={{ display: 'flex', gap: '12px', justifyContent: 'flex-end' }}>
                <button type="button" className="btn-secondary" onClick={() => setShowModal(false)}>
                  Cancel
                </button>
                <button type="submit" className="btn-primary">
                  Save ANC Record
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
