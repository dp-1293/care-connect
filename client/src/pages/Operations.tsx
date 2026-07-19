import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import api from '../api';
import { AlertTriangle, Package, Download, CheckCircle2, Plus, CalendarCheck, Check, X, Lock } from 'lucide-react';
import { useState, useEffect } from 'react';
import { useOutletContext } from 'react-router-dom';

export default function Operations() {
  const { role } = (useOutletContext() as any) || { role: 'WORKER' };
  const canManageOps = ['WORKER', 'SUPERVISOR', 'CDPO', 'SUPER_ADMIN'].includes(role);

  const qc = useQueryClient();
  const [showItemModal, setShowItemModal] = useState(false);
  const [newItem, setNewItem] = useState({ name: '', category: 'Nutrition', quantity: 50, minQuantity: 20, unit: 'Kg' });

  // Attendance State
  const [attendanceDate, setAttendanceDate] = useState<string>(new Date().toISOString().split('T')[0]);
  const [attendanceList, setAttendanceList] = useState<any[]>([]);
  const [savingAttendance, setSavingAttendance] = useState(false);
  const [attendanceMsg, setAttendanceMsg] = useState('');

  const { data: alerts } = useQuery({
    queryKey: ['alerts'],
    queryFn: () => api.get('/alerts').then((x: any) => x.data)
  });

  const { data: items } = useQuery({
    queryKey: ['inventory'],
    queryFn: () => api.get('/inventory').then((x: any) => x.data)
  });

  const fetchAttendance = async (date: string) => {
    try {
      const res = await api.get('/attendance', { params: { date } });
      setAttendanceList(res.data.children || []);
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    fetchAttendance(attendanceDate);
  }, [attendanceDate]);

  const toggleAttendanceStatus = (childId: string) => {
    if (!canManageOps) return;
    setAttendanceList(prev =>
      prev.map(c => (c.id === childId ? { ...c, status: c.status === 'PRESENT' ? 'ABSENT' : 'PRESENT' } : c))
    );
  };

  const handleSaveAttendance = async () => {
    if (!canManageOps) {
      alert('Unauthorized: Only Anganwadi Workers and Supervisors can mark attendance.');
      return;
    }
    setSavingAttendance(true);
    setAttendanceMsg('');
    try {
      const records = attendanceList.map(c => ({ beneficiaryId: c.id, status: c.status }));
      await api.post('/attendance/mark', { date: attendanceDate, records });
      setAttendanceMsg('✓ Attendance register saved successfully!');
      qc.invalidateQueries({ queryKey: ['dash'] });
      setTimeout(() => setAttendanceMsg(''), 3000);
    } catch (err) {
      setAttendanceMsg('❌ Error saving attendance.');
    } finally {
      setSavingAttendance(false);
    }
  };

  const resolve = useMutation({
    mutationFn: (id: string) => api.patch(`/alerts/${id}/resolve`),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['alerts'] })
  });

  const addItem = useMutation({
    mutationFn: () => api.post('/inventory', newItem),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['inventory'] });
      setShowItemModal(false);
    }
  });

  const download = async () => {
    const r = await api.get('/reports/beneficiaries.csv', { responseType: 'blob' });
    const url = URL.createObjectURL(r.data);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'care-connect-beneficiaries.csv';
    a.click();
    URL.revokeObjectURL(url);
  };

  const presentCount = attendanceList.filter(c => c.status === 'PRESENT').length;
  const attendanceRate = attendanceList.length ? Math.round((presentCount / attendanceList.length) * 100) : 100;

  return (
    <div className="page">
      <section className="page-heading">
        <div>
          <h2>Anganwadi Center Operations & Attendance</h2>
          <p>Mark daily attendance, manage nutrition stock, and resolve priority alerts.</p>
        </div>

        <div style={{ display: 'flex', gap: '12px' }}>
          {canManageOps && (
            <button onClick={() => setShowItemModal(true)} className="btn-secondary">
              <Plus size={16} /> Add Inventory Item
            </button>
          )}
          <button onClick={download} className="btn-primary">
            <Download size={16} /> Export Beneficiaries Report
          </button>
        </div>
      </section>

      {/* DAILY ATTENDANCE REGISTER */}
      <section className="panel" style={{ marginBottom: '24px' }}>
        <div className="panel-header">
          <div>
            <h3>Daily Children Attendance & Meal Register</h3>
            <p>Mark daily attendance for enrolled children at Sundargram AWC #001</p>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
            <div className="form-group" style={{ flexDirection: 'row', alignItems: 'center', gap: '8px' }}>
              <label style={{ margin: 0 }}>Register Date:</label>
              <input
                type="date"
                value={attendanceDate}
                onChange={e => setAttendanceDate(e.target.value)}
                style={{ padding: '6px 10px', fontSize: '13px' }}
              />
            </div>
            <span className="badge teal" style={{ fontSize: '12px' }}>
              {presentCount} / {attendanceList.length} Present ({attendanceRate}%)
            </span>
          </div>
        </div>

        {attendanceMsg && (
          <div style={{ padding: '10px 14px', borderRadius: '8px', backgroundColor: 'var(--success-light)', color: 'var(--success)', marginBottom: '16px', fontWeight: 600, fontSize: '13px' }}>
            {attendanceMsg}
          </div>
        )}

        <div className="table-panel" style={{ border: 'none', marginBottom: '16px' }}>
          <table>
            <thead>
              <tr>
                <th>Child Name</th>
                <th>Registration No</th>
                <th>Village</th>
                <th>Attendance Status</th>
                {canManageOps && <th>Toggle Mark</th>}
              </tr>
            </thead>
            <tbody>
              {attendanceList.length > 0 ? (
                attendanceList.map(c => {
                  const isPresent = c.status === 'PRESENT';
                  return (
                    <tr key={c.id}>
                      <td>
                        <div className="person-cell">
                          <div className="avatar" style={{ backgroundColor: isPresent ? 'var(--teal-light)' : 'var(--danger-light)', color: isPresent ? 'var(--teal)' : 'var(--danger)' }}>
                            {c.name.slice(0, 2).toUpperCase()}
                          </div>
                          <b>{c.name}</b>
                        </div>
                      </td>
                      <td><b>{c.registrationNo}</b></td>
                      <td>{c.village}</td>
                      <td>
                        <span className={`badge ${isPresent ? 'low' : 'high'}`}>
                          {isPresent ? 'PRESENT' : 'ABSENT'}
                        </span>
                      </td>
                      {canManageOps && (
                        <td>
                          <button
                            className={isPresent ? 'btn-primary' : 'btn-secondary'}
                            style={{
                              padding: '5px 12px',
                              fontSize: '12px',
                              backgroundColor: isPresent ? 'var(--success)' : 'var(--danger)',
                              color: '#fff'
                            }}
                            onClick={() => toggleAttendanceStatus(c.id)}
                          >
                            {isPresent ? <Check size={14} /> : <X size={14} />}
                            {isPresent ? ' Mark Absent' : ' Mark Present'}
                          </button>
                        </td>
                      )}
                    </tr>
                  );
                })
              ) : (
                <tr>
                  <td colSpan={5} style={{ textAlign: 'center', color: 'var(--text-muted)', padding: '20px' }}>
                    No enrolled children found for attendance.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        {canManageOps && (
          <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
            <button className="btn-primary" onClick={handleSaveAttendance} disabled={savingAttendance || !attendanceList.length}>
              <CalendarCheck size={16} />
              {savingAttendance ? 'Saving...' : "Save Today's Attendance Register"}
            </button>
          </div>
        )}
      </section>

      <section className="grid-2">
        <article className="panel">
          <div className="panel-header">
            <div>
              <h3>Active Decision Alerts ({alerts?.length || 0})</h3>
              <p>Risk Engine flagged cases requiring immediate worker resolution</p>
            </div>
            <AlertTriangle color="var(--danger)" />
          </div>

          <div style={{ display: 'grid', gap: '12px' }}>
            {alerts?.length ? (
              alerts.map((a: any) => (
                <div key={a.id} className="alert-item" style={{ backgroundColor: 'var(--bg-main)', padding: '12px', borderRadius: '8px' }}>
                  <span className={`alert-dot ${a.level.toLowerCase()}`} />
                  <div style={{ flex: 1 }}>
                    <b style={{ fontSize: '13.5px', display: 'block' }}>{a.title}</b>
                    <p style={{ fontSize: '12px', color: 'var(--text-muted)', margin: '3px 0' }}>{a.message}</p>
                    <small style={{ color: 'var(--primary)', fontWeight: 600 }}>💡 {a.recommendation}</small>
                  </div>
                  {canManageOps && (
                    <button
                      className="btn-secondary"
                      style={{ padding: '6px', borderRadius: '50%' }}
                      onClick={() => resolve.mutate(a.id)}
                      title="Mark Resolved"
                    >
                      <CheckCircle2 size={18} color="var(--success)" />
                    </button>
                  )}
                </div>
              ))
            ) : (
              <p style={{ color: 'var(--text-muted)', fontSize: '13px' }}>No pending open alerts. All clear!</p>
            )}
          </div>
        </article>

        <article className="panel">
          <div className="panel-header">
            <div>
              <h3>Nutrition & Medicine Inventory Stock</h3>
              <p>Real-time stock levels & minimum threshold warnings</p>
            </div>
            <Package color="var(--primary)" />
          </div>

          <div style={{ display: 'grid', gap: '12px' }}>
            {items?.map((x: any) => {
              const isLow = x.quantity <= x.minQuantity;
              return (
                <div
                  key={x.id}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    padding: '12px',
                    borderRadius: '8px',
                    backgroundColor: 'var(--bg-main)',
                    border: '1px solid var(--border-color)'
                  }}
                >
                  <div>
                    <b style={{ fontSize: '14px', display: 'block' }}>{x.name}</b>
                    <small style={{ fontSize: '11px', color: 'var(--text-muted)' }}>Category: {x.category} • Min Required: {x.minQuantity}</small>
                  </div>
                  <div style={{ textAlign: 'right' }}>
                    <b style={{ fontSize: '20px', color: isLow ? 'var(--danger)' : 'var(--teal)' }}>
                      {x.quantity} <span style={{ fontSize: '12px' }}>{x.unit}</span>
                    </b>
                    {isLow && <span className="badge high" style={{ display: 'block', marginTop: '2px' }}>LOW STOCK</span>}
                  </div>
                </div>
              );
            })}
          </div>
        </article>
      </section>

      {showItemModal && canManageOps && (
        <div className="modal-overlay">
          <div className="modal-content" style={{ width: '450px' }}>
            <div className="modal-header">
              <h3>Add Inventory Item</h3>
              <button className="close-btn" onClick={() => setShowItemModal(false)}>✕</button>
            </div>
            <form onSubmit={e => { e.preventDefault(); addItem.mutate(); }}>
              <div className="form-grid">
                <div className="form-group full">
                  <label>Item Name*</label>
                  <input required type="text" value={newItem.name} onChange={e => setNewItem({ ...newItem, name: e.target.value })} placeholder="e.g. Amrutham Nutrimix" />
                </div>
                <div className="form-group">
                  <label>Category</label>
                  <select value={newItem.category} onChange={e => setNewItem({ ...newItem, category: e.target.value })}>
                    <option value="Nutrition">Nutrition / Take Home Ration</option>
                    <option value="Medicine">Medicine / IFA Tablets</option>
                    <option value="Supplies">Pre-School Supplies</option>
                  </select>
                </div>
                <div className="form-group">
                  <label>Quantity Unit</label>
                  <input type="text" value={newItem.unit} onChange={e => setNewItem({ ...newItem, unit: e.target.value })} placeholder="Kg / Packets / Tablets" />
                </div>
                <div className="form-group">
                  <label>Current Quantity</label>
                  <input type="number" value={newItem.quantity} onChange={e => setNewItem({ ...newItem, quantity: Number(e.target.value) })} />
                </div>
                <div className="form-group">
                  <label>Minimum Threshold</label>
                  <input type="number" value={newItem.minQuantity} onChange={e => setNewItem({ ...newItem, minQuantity: Number(e.target.value) })} />
                </div>
              </div>
              <div style={{ display: 'flex', gap: '12px', justifyContent: 'flex-end', marginTop: '20px' }}>
                <button type="button" className="btn-secondary" onClick={() => setShowItemModal(false)}>Cancel</button>
                <button type="submit" className="btn-primary">Save Item</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
