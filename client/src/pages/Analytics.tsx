import { useState, useEffect } from 'react';
import api from '../api';
import { BarChart3, Download, Printer, Filter, TrendingUp, Users, PieChart } from 'lucide-react';

export default function Analytics() {
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const res = await api.get('/analytics/overview');
      setData(res.data);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  const handleDownloadCsv = async () => {
    try {
      const r = await api.get('/reports/beneficiaries.csv', { responseType: 'blob' });
      const url = URL.createObjectURL(r.data);
      const a = document.createElement('a');
      a.href = url;
      a.download = 'care-connect-beneficiaries.csv';
      a.click();
      URL.revokeObjectURL(url);
    } catch (err) {
      alert('Failed to download report');
    }
  };

  const handlePrint = () => {
    window.print();
  };

  if (loading) {
    return <div className="page"><p>Loading Analytics & Visualizations...</p></div>;
  }

  return (
    <div className="page">
      <div className="page-heading">
        <div>
          <h2>Analytics & Decision Reports</h2>
          <p>Multi-dimensional analysis of Child Malnutrition, Attendance, Vaccination coverage, and Center Performance.</p>
        </div>

        <div style={{ display: 'flex', gap: '12px' }}>
          <button className="btn-secondary" onClick={handlePrint}>
            <Printer size={16} /> Print Report
          </button>
          <button className="btn-primary" onClick={handleDownloadCsv}>
            <Download size={16} /> Export Beneficiaries (CSV)
          </button>
        </div>
      </div>

      <div className="grid-2" style={{ marginBottom: '24px' }}>
        <div className="panel">
          <div className="panel-header">
            <h3>Malnutrition & Attendance Monthly Trend</h3>
            <p>Monthly percentage tracking for attendance and normal nutrition status</p>
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
            {data?.trend?.map((t: any) => (
              <div key={t.month}>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '12px', marginBottom: '4px' }}>
                  <b>{t.month} 2026</b>
                  <span>Attendance: {t.attendance}% | Normal Nutrition: {t.nutrition}%</span>
                </div>
                <div style={{ height: '8px', borderRadius: '4px', backgroundColor: 'var(--border-color)', overflow: 'hidden', display: 'flex' }}>
                  <div style={{ width: `${t.attendance}%`, backgroundColor: 'var(--teal)' }} />
                  <div style={{ width: `${t.nutrition - t.attendance}%`, backgroundColor: 'var(--primary)' }} />
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="panel">
          <div className="panel-header">
            <h3>Beneficiary Demographics & Risk Distribution</h3>
          </div>
          <div style={{ display: 'grid', gap: '14px' }}>
            {data?.riskDistribution?.map((r: any) => (
              <div key={r.name} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '12px', borderRadius: '8px', backgroundColor: 'var(--bg-main)' }}>
                <span className={`badge ${r.name.toLowerCase()}`}>{r.name} RISK</span>
                <b style={{ fontSize: '18px' }}>{r.value} Beneficiaries</b>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="panel">
        <div className="panel-header">
          <h3>Gram Panchayat & Village Comparison Summary</h3>
        </div>

        <div className="table-panel" style={{ border: 'none' }}>
          <table>
            <thead>
              <tr>
                <th>Gram Panchayat</th>
                <th>Village</th>
                <th>Anganwadi Center</th>
                <th>Total Children</th>
                <th>High Risk Count</th>
                <th>Vaccination Coverage</th>
                <th>Performance Index</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td><b>Barasat</b></td>
                <td>Sundargram</td>
                <td>Sundargram AWC #001</td>
                <td>42</td>
                <td><span className="badge high">2 HIGH</span></td>
                <td><b>94%</b></td>
                <td><span className="badge low">92 / 100</span></td>
              </tr>
              <tr>
                <td><b>Barasat</b></td>
                <td>Kazipara</td>
                <td>Kazipara AWC #002</td>
                <td>38</td>
                <td><span className="badge low">0 HIGH</span></td>
                <td><b>98%</b></td>
                <td><span className="badge low">96 / 100</span></td>
              </tr>
              <tr>
                <td><b>Rajarhat</b></td>
                <td>Duttapukur</td>
                <td>Duttapukur AWC #001</td>
                <td>51</td>
                <td><span className="badge moderate">1 HIGH</span></td>
                <td><b>89%</b></td>
                <td><span className="badge moderate">85 / 100</span></td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
