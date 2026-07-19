import { useState, useEffect } from 'react';
import api from '../api';
import { ShieldAlert, RefreshCw, Sliders, Lock } from 'lucide-react';
import { useOutletContext } from 'react-router-dom';

export default function RiskEngine() {
  const { role } = (useOutletContext() as any) || { role: 'WORKER' };
  const canEditRules = ['SUPERVISOR', 'CDPO', 'ICDS_OFFICIAL', 'SUPER_ADMIN'].includes(role);

  const [rules, setRules] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [recalculating, setRecalculating] = useState(false);
  const [message, setMessage] = useState('');

  useEffect(() => {
    fetchRules();
  }, []);

  const fetchRules = async () => {
    try {
      const res = await api.get('/risk-rules');
      setRules(res.data);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  const handleRuleChange = (index: number, field: string, value: any) => {
    if (!canEditRules) return;
    const updated = [...rules];
    updated[index][field] = value;
    setRules(updated);
  };

  const handleSave = async () => {
    if (!canEditRules) {
      alert('Unauthorized: Only Supervisors, CDPO Officers, and Admins can update Risk Engine rules.');
      return;
    }
    setSaving(true);
    setMessage('');
    try {
      await api.put('/risk-rules', rules);
      setMessage('✅ Configurable weighted risk rules updated successfully.');
    } catch (err) {
      setMessage('❌ Failed to update rules.');
    } finally {
      setSaving(false);
    }
  };

  const handleRecalculate = async () => {
    setRecalculating(true);
    setMessage('');
    try {
      const res = await api.post('/risk-rules/recalculate');
      setMessage(`⚡ ${res.data.message}`);
    } catch (err) {
      setMessage('❌ Error triggering risk engine recalculation.');
    } finally {
      setRecalculating(false);
    }
  };

  if (loading) {
    return <div className="page"><p>Loading Decision Support Risk Engine...</p></div>;
  }

  return (
    <div className="page">
      <div className="page-heading">
        <div>
          <h2>Decision Support & Risk Intelligence Engine</h2>
          <p>Configurable weighted risk scoring algorithm evaluating Child Nutrition, Attendance, Learning Delays, and Missed Vaccinations.</p>
        </div>

        <div style={{ display: 'flex', gap: '12px' }}>
          <button className="btn-secondary" onClick={handleRecalculate} disabled={recalculating}>
            <RefreshCw size={16} className={recalculating ? 'spin' : ''} />
            {recalculating ? 'Recalculating...' : 'Recalculate All Scores'}
          </button>
          {canEditRules && (
            <button className="btn-primary" onClick={handleSave} disabled={saving}>
              <Sliders size={16} />
              {saving ? 'Saving...' : 'Save Weighted Rules'}
            </button>
          )}
        </div>
      </div>

      {message && (
        <div style={{ padding: '12px 16px', borderRadius: '8px', backgroundColor: 'var(--teal-light)', color: 'var(--teal)', marginBottom: '20px', fontWeight: 600, fontSize: '13px' }}>
          {message}
        </div>
      )}

      <div className="panel" style={{ marginBottom: '24px' }}>
        <div className="panel-header">
          <h3>Weighted Risk Evaluation Matrix</h3>
          {!canEditRules && (
            <span className="badge teal" style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
              <Lock size={12} /> Read-Only View ({role.replace('_', ' ')})
            </span>
          )}
        </div>

        <div style={{ display: 'grid', gap: '16px' }}>
          {rules.map((rule, idx) => (
            <div
              key={rule.id}
              style={{
                display: 'grid',
                gridTemplateColumns: '2fr 1fr 1fr 1fr 100px',
                gap: '16px',
                alignItems: 'center',
                padding: '16px',
                borderRadius: 'var(--radius)',
                backgroundColor: 'var(--bg-main)',
                border: '1px solid var(--border-color)'
              }}
            >
              <div>
                <b style={{ fontSize: '14px', display: 'block' }}>{rule.key}</b>
                <span style={{ fontSize: '12px', color: 'var(--text-muted)' }}>{rule.description}</span>
              </div>

              <div className="form-group">
                <label>Weight Points (0-100)</label>
                <input
                  type="number"
                  value={rule.weight}
                  disabled={!canEditRules}
                  onChange={e => handleRuleChange(idx, 'weight', Number(e.target.value))}
                />
              </div>

              <div className="form-group">
                <label>Threshold Cutoff</label>
                <input
                  type="number"
                  step="0.1"
                  value={rule.threshold}
                  disabled={!canEditRules}
                  onChange={e => handleRuleChange(idx, 'threshold', Number(e.target.value))}
                />
              </div>

              <div className="form-group">
                <label>Rule Status</label>
                <select
                  value={rule.enabled ? 'true' : 'false'}
                  disabled={!canEditRules}
                  onChange={e => handleRuleChange(idx, 'enabled', e.target.value === 'true')}
                >
                  <option value="true">Active</option>
                  <option value="false">Disabled</option>
                </select>
              </div>

              <div style={{ textAlign: 'center' }}>
                <span className={`badge ${rule.weight >= 30 ? 'high' : 'moderate'}`}>
                  +{rule.weight} PTS
                </span>
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className="grid-2">
        <div className="panel">
          <div className="panel-header">
            <h3>Decision Engine Scoring Scale</h3>
          </div>
          <div style={{ display: 'grid', gap: '12px', fontSize: '13px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', padding: '10px', borderRadius: '8px', backgroundColor: 'var(--danger-light)', color: 'var(--danger)' }}>
              <b>CRITICAL RISK (Score ≥ 70)</b>
              <span>Immediate Medical & Nutrition Intervention</span>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', padding: '10px', borderRadius: '8px', backgroundColor: 'var(--danger-light)', color: '#c2410c' }}>
              <b>HIGH RISK (Score 40 - 69)</b>
              <span>Weekly Follow-up & IFA / Nutrition Counselling</span>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', padding: '10px', borderRadius: '8px', backgroundColor: 'var(--warning-light)', color: 'var(--warning)' }}>
              <b>MODERATE RISK (Score 20 - 39)</b>
              <span>Bi-weekly Growth Check & Attendance Reminders</span>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', padding: '10px', borderRadius: '8px', backgroundColor: 'var(--success-light)', color: 'var(--success)' }}>
              <b>LOW RISK (Score 0 - 19)</b>
              <span>Routine Anganwadi Monitoring</span>
            </div>
          </div>
        </div>

        <div className="panel">
          <div className="panel-header">
            <h3>Automated Recommendations Logic</h3>
          </div>
          <ul style={{ paddingLeft: '20px', fontSize: '13px', lineHeight: '1.7', color: 'var(--text-muted)' }}>
            <li><b>MUAC &lt; 11.5 cm:</b> Triggers SAM (Severe Acute Malnutrition) alert & NRC Referral recommendation.</li>
            <li><b>Attendance &lt; 60%:</b> Automatically notifies Supervisor & Home Visit recommendation logged.</li>
            <li><b>Preschool Score &lt; 45%:</b> Recommends story-telling and active play learning kit.</li>
            <li><b>Overdue Vaccine:</b> Alerts ANM/ASHA healthcare worker for doorstep vaccination drive.</li>
          </ul>
        </div>
      </div>
    </div>
  );
}
