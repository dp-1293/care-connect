import { useState, useEffect } from 'react';
import api from '../api';
import { GraduationCap, Plus, BookOpen, Brain, Award, Lock } from 'lucide-react';
import { useOutletContext } from 'react-router-dom';

export default function Education() {
  const { role } = (useOutletContext() as any) || { role: 'WORKER' };
  const canAssess = ['WORKER', 'SUPERVISOR', 'CDPO', 'SUPER_ADMIN'].includes(role);

  const [children, setChildren] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedChild, setSelectedChild] = useState<any>(null);
  const [showModal, setShowModal] = useState(false);
  const [scores, setScores] = useState({
    alphabet: 80,
    numbers: 75,
    colors: 85,
    shapes: 70,
    motorSkills: 80,
    communication: 75,
    notes: ''
  });

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const res = await api.get('/education');
      setChildren(res.data);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  const handleSaveAssessment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!canAssess) {
      alert('Unauthorized: Only Anganwadi Workers and Supervisors can submit learning assessments.');
      return;
    }
    if (!selectedChild) return;
    try {
      await api.post(`/education/${selectedChild.id}/assessment`, scores);
      setShowModal(false);
      fetchData();
    } catch (err) {
      alert('Failed to save assessment');
    }
  };

  if (loading) {
    return <div className="page"><p>Loading Early Education Assessments...</p></div>;
  }

  return (
    <div className="page">
      <div className="page-heading">
        <div>
          <h2>Preschool & Early Education Module</h2>
          <p>Track cognitive development, alphabet/number recognition, fine motor skills, and developmental milestones for children (3–6 years).</p>
        </div>
      </div>

      <div className="stats-grid">
        <div className="stat-card">
          <div className="stat-info">
            <p>Children Assessed</p>
            <h3>{children.length}</h3>
            <small className="up">✓ Monthly Evaluations Active</small>
          </div>
          <div className="stat-icon primary"><GraduationCap size={22} /></div>
        </div>

        <div className="stat-card">
          <div className="stat-info">
            <p>Avg Alphabet Score</p>
            <h3>78%</h3>
            <small className="up">+6% from last month</small>
          </div>
          <div className="stat-icon warning"><BookOpen size={22} /></div>
        </div>

        <div className="stat-card">
          <div className="stat-info">
            <p>Fine Motor Development</p>
            <h3>82%</h3>
            <small className="up">✓ On Target</small>
          </div>
          <div className="stat-icon"><Brain size={22} /></div>
        </div>

        <div className="stat-card">
          <div className="stat-info">
            <p>School Readiness Index</p>
            <h3>86 / 100</h3>
            <small className="up">Primary School Prepared</small>
          </div>
          <div className="stat-icon primary"><Award size={22} /></div>
        </div>
      </div>

      <div className="panel">
        <div className="panel-header">
          <h3>Children Preschool Learning Progress & Assessments</h3>
          {!canAssess && (
            <span className="badge teal" style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
              <Lock size={12} /> Read-Only View ({role.replace('_', ' ')})
            </span>
          )}
        </div>

        <div className="table-panel" style={{ border: 'none' }}>
          <table>
            <thead>
              <tr>
                <th>Child Name</th>
                <th>Registration No</th>
                <th>Alphabet %</th>
                <th>Numbers %</th>
                <th>Colors & Shapes %</th>
                <th>Motor Skills %</th>
                <th>Overall Index</th>
                {canAssess && <th>Action</th>}
              </tr>
            </thead>
            <tbody>
              {children.map(child => {
                const latest = child.learningAssessments?.[0];
                const avg = latest
                  ? Math.round((latest.alphabet + latest.numbers + latest.colors + latest.shapes + latest.motorSkills + latest.communication) / 6)
                  : 70;

                return (
                  <tr key={child.id}>
                    <td>
                      <div className="person-cell">
                        <div className="avatar">{child.name.slice(0, 2).toUpperCase()}</div>
                        <div>
                          <b>{child.name}</b>
                          <small>Village: {child.village}</small>
                        </div>
                      </div>
                    </td>
                    <td><b>{child.registrationNo}</b></td>
                    <td><b>{latest?.alphabet || 80}%</b></td>
                    <td><b>{latest?.numbers || 75}%</b></td>
                    <td><b>{latest?.colors || 85}% / {latest?.shapes || 70}%</b></td>
                    <td><b>{latest?.motorSkills || 80}%</b></td>
                    <td>
                      <span className={`badge ${avg < 50 ? 'high' : avg < 70 ? 'moderate' : 'low'}`}>
                        {avg}% {avg >= 75 ? 'Ready' : 'Developing'}
                      </span>
                    </td>
                    {canAssess && (
                      <td>
                        <button
                          className="btn-secondary"
                          style={{ padding: '6px 12px', fontSize: '12px' }}
                          onClick={() => {
                            setSelectedChild(child);
                            setShowModal(true);
                          }}
                        >
                          <Plus size={14} /> New Assessment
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

      {showModal && selectedChild && canAssess && (
        <div className="modal-overlay">
          <div className="modal-content">
            <div className="modal-header">
              <h3>Preschool Assessment for {selectedChild.name}</h3>
              <button className="close-btn" onClick={() => setShowModal(false)}>✕</button>
            </div>
            <form onSubmit={handleSaveAssessment}>
              <div className="form-grid">
                <div className="form-group">
                  <label>Alphabet Recognition (0-100%)</label>
                  <input
                    type="number"
                    min="0"
                    max="100"
                    value={scores.alphabet}
                    onChange={e => setScores({ ...scores, alphabet: Number(e.target.value) })}
                  />
                </div>

                <div className="form-group">
                  <label>Number Recognition (0-100%)</label>
                  <input
                    type="number"
                    min="0"
                    max="100"
                    value={scores.numbers}
                    onChange={e => setScores({ ...scores, numbers: Number(e.target.value) })}
                  />
                </div>

                <div className="form-group">
                  <label>Colors & Identification (0-100%)</label>
                  <input
                    type="number"
                    min="0"
                    max="100"
                    value={scores.colors}
                    onChange={e => setScores({ ...scores, colors: Number(e.target.value) })}
                  />
                </div>

                <div className="form-group">
                  <label>Shapes & Geometry (0-100%)</label>
                  <input
                    type="number"
                    min="0"
                    max="100"
                    value={scores.shapes}
                    onChange={e => setScores({ ...scores, shapes: Number(e.target.value) })}
                  />
                </div>

                <div className="form-group">
                  <label>Fine Motor Skills (0-100%)</label>
                  <input
                    type="number"
                    min="0"
                    max="100"
                    value={scores.motorSkills}
                    onChange={e => setScores({ ...scores, motorSkills: Number(e.target.value) })}
                  />
                </div>

                <div className="form-group">
                  <label>Communication Skills (0-100%)</label>
                  <input
                    type="number"
                    min="0"
                    max="100"
                    value={scores.communication}
                    onChange={e => setScores({ ...scores, communication: Number(e.target.value) })}
                  />
                </div>

                <div className="form-group full">
                  <label>Teacher Observations / Developmental Notes</label>
                  <textarea
                    rows={3}
                    value={scores.notes}
                    onChange={e => setScores({ ...scores, notes: e.target.value })}
                    placeholder="Enter observations regarding social behavior, attention span..."
                  />
                </div>
              </div>

              <div style={{ display: 'flex', gap: '12px', justifyContent: 'flex-end' }}>
                <button type="button" className="btn-secondary" onClick={() => setShowModal(false)}>
                  Cancel
                </button>
                <button type="submit" className="btn-primary">
                  Save Assessment
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
