import { useState } from 'react';
import { Settings as SettingsIcon, Save, Bell, Shield, Database, Smartphone } from 'lucide-react';

export default function Settings() {
  const [saved, setSaved] = useState(false);
  const [config, setConfig] = useState({
    emailAlerts: true,
    smsAlerts: true,
    whatsappAlerts: true,
    autoRecalculateRisk: true,
    defaultLanguage: 'en',
    centerCode: 'AWC-KOL-001'
  });

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    setSaved(true);
    setTimeout(() => setSaved(false), 3000);
  };

  return (
    <div className="page">
      <div className="page-heading">
        <div>
          <h2>System Settings & Preferences</h2>
          <p>Configure notifications, notification channels, risk engine defaults, and system integrations.</p>
        </div>
      </div>

      {saved && (
        <div style={{ padding: '12px 16px', borderRadius: '8px', backgroundColor: 'var(--success-light)', color: 'var(--success)', marginBottom: '20px', fontWeight: 600 }}>
          ✓ Settings saved successfully.
        </div>
      )}

      <form onSubmit={handleSave}>
        <div className="grid-2" style={{ marginBottom: '24px' }}>
          <div className="panel">
            <div className="panel-header">
              <h3>Notification Channels Architecture</h3>
            </div>
            <div style={{ display: 'grid', gap: '16px' }}>
              <label style={{ display: 'flex', alignItems: 'center', gap: '10px', fontSize: '13.5px' }}>
                <input
                  type="checkbox"
                  checked={config.emailAlerts}
                  onChange={e => setConfig({ ...config, emailAlerts: e.target.checked })}
                />
                In-App & Email Risk Notifications
              </label>

              <label style={{ display: 'flex', alignItems: 'center', gap: '10px', fontSize: '13.5px' }}>
                <input
                  type="checkbox"
                  checked={config.smsAlerts}
                  onChange={e => setConfig({ ...config, smsAlerts: e.target.checked })}
                />
                SMS Gateway Integration (CDAC / NIC SMS Architecture)
              </label>

              <label style={{ display: 'flex', alignItems: 'center', gap: '10px', fontSize: '13.5px' }}>
                <input
                  type="checkbox"
                  checked={config.whatsappAlerts}
                  onChange={e => setConfig({ ...config, whatsappAlerts: e.target.checked })}
                />
                WhatsApp Business API Notification Dispatcher
              </label>
            </div>
          </div>

          <div className="panel">
            <div className="panel-header">
              <h3>Decision Support Automation</h3>
            </div>
            <div style={{ display: 'grid', gap: '16px' }}>
              <label style={{ display: 'flex', alignItems: 'center', gap: '10px', fontSize: '13.5px' }}>
                <input
                  type="checkbox"
                  checked={config.autoRecalculateRisk}
                  onChange={e => setConfig({ ...config, autoRecalculateRisk: e.target.checked })}
                />
                Auto-trigger Risk Recalculation on new Growth/ANC logs
              </label>

              <div className="form-group">
                <label>Default Interface Language</label>
                <select
                  value={config.defaultLanguage}
                  onChange={e => setConfig({ ...config, defaultLanguage: e.target.value })}
                >
                  <option value="en">English</option>
                  <option value="bn">Bengali (বাংলা)</option>
                  <option value="hi">Hindi (हिंदी)</option>
                </select>
              </div>
            </div>
          </div>
        </div>

        <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
          <button type="submit" className="btn-primary">
            <Save size={16} /> Save Configuration
          </button>
        </div>
      </form>
    </div>
  );
}
