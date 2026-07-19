import { useState, useEffect } from 'react';
import api from '../api';
import MapComponent from '../components/MapComponent';
import { MapPin, Building2, AlertTriangle, Users } from 'lucide-react';

export default function MapsView() {
  const [centers, setCenters] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchCenters();
  }, []);

  const fetchCenters = async () => {
    try {
      const res = await api.get('/maps/centres');
      setCenters(res.data);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return <div className="page"><p>Loading GIS Anganwadi Map...</p></div>;
  }

  const totalBeneficiaries = centers.reduce((acc, c) => acc + c.totalBeneficiaries, 0);
  const totalHighRisk = centers.reduce((acc, c) => acc + c.highRiskCount, 0);

  return (
    <div className="page">
      <div className="page-heading">
        <div>
          <h2>GIS Anganwadi Center & Village Map</h2>
          <p>Geographic Information System view showing Anganwadi Centers, Gram Panchayats, Villages, and localized risk pins.</p>
        </div>
      </div>

      <div className="stats-grid" style={{ marginBottom: '20px' }}>
        <div className="stat-card">
          <div className="stat-info">
            <p>Mapped Anganwadi Centers</p>
            <h3>{centers.length}</h3>
            <small className="up">✓ Active Coordinates</small>
          </div>
          <div className="stat-icon primary"><Building2 size={22} /></div>
        </div>

        <div className="stat-card">
          <div className="stat-info">
            <p>Total Mapped Beneficiaries</p>
            <h3>{totalBeneficiaries}</h3>
            <small className="up">Across Gram Panchayats</small>
          </div>
          <div className="stat-icon"><Users size={22} /></div>
        </div>

        <div className="stat-card">
          <div className="stat-info">
            <p>High Risk Locations Flagged</p>
            <h3>{totalHighRisk}</h3>
            <small className="danger">⚠️ Targeted Focus</small>
          </div>
          <div className="stat-icon danger"><AlertTriangle size={22} /></div>
        </div>
      </div>

      <div className="panel" style={{ padding: '12px' }}>
        <MapComponent centers={centers} />
      </div>
    </div>
  );
}
