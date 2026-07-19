import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import api from '../api';
import { useState } from 'react';
import { Link, useOutletContext } from 'react-router-dom';
import { Search, Plus, Download, Trash2 } from 'lucide-react';

export default function Beneficiaries() {
  const { role } = (useOutletContext() as any) || { role: 'WORKER' };
  const canRegister = ['WORKER', 'SUPERVISOR', 'CDPO', 'SUPER_ADMIN'].includes(role);

  const [q, setQ] = useState('');
  const [typeFilter, setTypeFilter] = useState('');
  const [show, setShow] = useState(false);
  const [form, setForm] = useState<any>({
    name: '',
    type: 'CHILD',
    dob: '2023-01-01',
    gender: 'FEMALE',
    village: 'Sundargram',
    gramPanchayat: 'Barasat',
    phone: '',
    parentName: ''
  });

  const qc = useQueryClient();

  const { data, isLoading } = useQuery({
    queryKey: ['beneficiaries', q, typeFilter],
    queryFn: () => api.get('/beneficiaries', { params: { q, type: typeFilter || undefined } }).then((x: any) => x.data)
  });

  const add = useMutation({
    mutationFn: () => api.post('/beneficiaries', form),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['beneficiaries'] });
      setShow(false);
    }
  });

  const remove = useMutation({
    mutationFn: (id: string) => api.delete(`/beneficiaries/${id}`),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['beneficiaries'] });
    }
  });

  const handleDelete = (id: string, name: string) => {
    if (window.confirm(`Are you sure you want to permanently remove beneficiary "${name}"? This action can only be performed by a Super Admin.`)) {
      remove.mutate(id);
    }
  };

  const handleExportCsv = async () => {
    try {
      const r = await api.get('/reports/beneficiaries.csv', {
        params: { type: typeFilter || undefined, q: q || undefined },
        responseType: 'blob'
      });
      const url = URL.createObjectURL(r.data);
      const a = document.createElement('a');
      a.href = url;
      a.download = typeFilter ? `care-connect-${typeFilter.toLowerCase()}-beneficiaries.csv` : 'care-connect-beneficiaries.csv';
      a.click();
      URL.revokeObjectURL(url);
    } catch (err) {
      alert('Failed to download report');
    }
  };

  return (
    <div className="page">
      <section className="page-heading">
        <div>
          <h2>Beneficiaries Directory</h2>
          <p>Comprehensive register of children (0-6y), pregnant women, and lactating mothers under Anganwadi care.</p>
        </div>

        <div style={{ display: 'flex', gap: '12px' }}>
          <button className="btn-secondary" onClick={handleExportCsv}>
            <Download size={16} /> Export CSV
          </button>
          {canRegister && (
            <button className="btn-primary" onClick={() => setShow(true)}>
              <Plus size={16} /> Register Beneficiary
            </button>
          )}
        </div>
      </section>

      <div className="table-panel">
        <div className="table-toolbar">
          <div className="search-box">
            <Search size={18} color="var(--text-muted)" />
            <input
              placeholder="Search by beneficiary name, registration no, village..."
              value={q}
              onChange={e => setQ(e.target.value)}
            />
          </div>

          <select
            value={typeFilter}
            onChange={e => setTypeFilter(e.target.value)}
            className="filter-select"
          >
            <option value="">All Category Types</option>
            <option value="CHILD">Children (0-6 Years)</option>
            <option value="PREGNANT_WOMAN">Pregnant Women</option>
            <option value="LACTATING_MOTHER">Lactating Mothers</option>
          </select>
        </div>

        {isLoading ? (
          <div className="skeleton big" />
        ) : (
          <table>
            <thead>
              <tr>
                <th>Beneficiary Name</th>
                <th>Registration No</th>
                <th>Category</th>
                <th>Village</th>
                <th>Nutrition Status</th>
                <th>Risk Level</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {data?.data.map((b: any) => (
                <tr key={b.id}>
                  <td>
                    <div className="person-cell">
                      <div className="avatar">
                        {b.name.split(' ').map((x: string) => x[0]).join('')}
                      </div>
                      <div>
                        <b>{b.name}</b>
                        <small>Parent/Guardian: {b.parentName || 'Recorded'}</small>
                      </div>
                    </div>
                  </td>
                  <td><b>{b.registrationNo}</b></td>
                  <td>{b.type.replaceAll('_', ' ')}</td>
                  <td>{b.village}</td>
                  <td>
                    <span className="badge teal">{b.nutritionStatus}</span>
                  </td>
                  <td>
                    <span className={`badge ${b.riskLevel.toLowerCase()}`}>
                      {b.riskLevel}
                    </span>
                  </td>
                  <td>
                    <div style={{ display: 'flex', gap: '6px', alignItems: 'center' }}>
                      <Link to={`/beneficiaries/${b.id}`} className="btn-secondary" style={{ padding: '4px 10px', fontSize: '12px' }}>
                        View Profile
                      </Link>
                      {role === 'SUPER_ADMIN' && (
                        <button
                          className="btn-secondary"
                          style={{ padding: '5px 8px', fontSize: '12px', color: 'var(--danger)', borderColor: 'var(--danger-light)' }}
                          onClick={() => handleDelete(b.id, b.name)}
                          title="Remove Beneficiary (Super Admin Only)"
                        >
                          <Trash2 size={14} />
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      {show && canRegister && (
        <div className="modal-overlay">
          <div className="modal-content">
            <div className="modal-header">
              <h3>Register New Beneficiary</h3>
              <button className="close-btn" onClick={() => setShow(false)}>✕</button>
            </div>
            <form onSubmit={e => { e.preventDefault(); add.mutate(); }}>
              <div className="form-grid">
                <div className="form-group">
                  <label>Full Name*</label>
                  <input required type="text" value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} />
                </div>

                <div className="form-group">
                  <label>Category Type*</label>
                  <select value={form.type} onChange={e => setForm({ ...form, type: e.target.value })}>
                    <option value="CHILD">Child (0-6 Years)</option>
                    <option value="PREGNANT_WOMAN">Pregnant Woman</option>
                    <option value="LACTATING_MOTHER">Lactating Mother</option>
                  </select>
                </div>

                <div className="form-group">
                  <label>Date of Birth*</label>
                  <input required type="date" value={form.dob} onChange={e => setForm({ ...form, dob: e.target.value })} />
                </div>

                <div className="form-group">
                  <label>Gender</label>
                  <select value={form.gender} onChange={e => setForm({ ...form, gender: e.target.value })}>
                    <option value="FEMALE">Female</option>
                    <option value="MALE">Male</option>
                    <option value="OTHER">Other</option>
                  </select>
                </div>

                <div className="form-group">
                  <label>Village*</label>
                  <input required type="text" value={form.village} onChange={e => setForm({ ...form, village: e.target.value })} />
                </div>

                <div className="form-group">
                  <label>Gram Panchayat*</label>
                  <input required type="text" value={form.gramPanchayat} onChange={e => setForm({ ...form, gramPanchayat: e.target.value })} />
                </div>

                <div className="form-group">
                  <label>Parent / Guardian Name</label>
                  <input type="text" value={form.parentName} onChange={e => setForm({ ...form, parentName: e.target.value })} />
                </div>

                <div className="form-group">
                  <label>Mobile Contact</label>
                  <input type="text" value={form.phone} onChange={e => setForm({ ...form, phone: e.target.value })} />
                </div>
              </div>

              <div style={{ display: 'flex', gap: '12px', justifyContent: 'flex-end', marginTop: '20px' }}>
                <button type="button" className="btn-secondary" onClick={() => setShow(false)}>Cancel</button>
                <button type="submit" className="btn-primary" disabled={add.isPending}>
                  {add.isPending ? 'Saving...' : 'Create Care Profile'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
