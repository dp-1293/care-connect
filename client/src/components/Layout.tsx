import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import {
  LayoutDashboard,
  Users,
  Package,
  LogOut,
  Bell,
  Menu,
  X,
  Baby,
  GraduationCap,
  ShieldAlert,
  BarChart3,
  MapPin,
  ShieldCheck,
  Moon,
  Sun,
  UserCheck,
  KeyRound
} from 'lucide-react';
import { useState, useEffect } from 'react';

interface NavItem {
  to: string;
  label: string;
  icon: any;
}

const allLinks: Record<string, NavItem> = {
  dashboard: { to: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  beneficiaries: { to: '/beneficiaries', label: 'Beneficiaries', icon: Users },
  pregnancy: { to: '/pregnancy', label: 'Maternal & ANC', icon: Baby },
  education: { to: '/education', label: 'Preschool Education', icon: GraduationCap },
  riskEngine: { to: '/risk-engine', label: 'Decision Engine', icon: ShieldAlert },
  operations: { to: '/operations', label: 'Operations & Attendance', icon: Package },
  analytics: { to: '/analytics', label: 'Analytics & Reports', icon: BarChart3 },
  maps: { to: '/maps', label: 'GIS Anganwadi Map', icon: MapPin },
  auditLogs: { to: '/audit-logs', label: 'Users & Audit Logs', icon: ShieldCheck }
};

// Role-based navigation permission matrix
const roleNavMatrix: Record<string, string[]> = {
  PARENT: ['dashboard', 'beneficiaries', 'education'],
  HEALTHCARE_WORKER: ['dashboard', 'beneficiaries', 'pregnancy', 'riskEngine', 'maps'],
  WORKER: ['dashboard', 'beneficiaries', 'pregnancy', 'education', 'operations', 'maps'],
  SUPERVISOR: ['dashboard', 'beneficiaries', 'pregnancy', 'education', 'riskEngine', 'operations', 'analytics', 'maps'],
  CDPO: ['dashboard', 'beneficiaries', 'pregnancy', 'education', 'riskEngine', 'operations', 'analytics', 'maps'],
  ICDS_OFFICIAL: ['dashboard', 'beneficiaries', 'pregnancy', 'education', 'riskEngine', 'analytics', 'maps'],
  SUPER_ADMIN: ['dashboard', 'beneficiaries', 'pregnancy', 'education', 'riskEngine', 'operations', 'analytics', 'maps', 'auditLogs']
};

const roleTitles: Record<string, string> = {
  WORKER: 'Anganwadi Worker',
  SUPERVISOR: 'Anganwadi Supervisor',
  CDPO: 'CDPO Officer',
  ICDS_OFFICIAL: 'ICDS State Official',
  HEALTHCARE_WORKER: 'ANM / ASHA Worker',
  PARENT: 'Parent / Caregiver',
  SUPER_ADMIN: 'System Super Admin'
};

export default function Layout() {
  const [open, setOpen] = useState(false);
  const [theme, setTheme] = useState<'light' | 'dark'>('light');
  const [user, setUser] = useState<any>(() => {
    const userStr = localStorage.getItem('cc_user');
    if (userStr) {
      try {
        return JSON.parse(userStr);
      } catch (e) {}
    }
    return { name: 'Priya Das', role: 'WORKER', email: 'worker@careconnect.in' };
  });

  const [showNotifications, setShowNotifications] = useState(false);
  const nav = useNavigate();

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
  }, [theme]);

  const toggleTheme = () => {
    setTheme(prev => (prev === 'light' ? 'dark' : 'light'));
  };

  const handleSwitchAccount = () => {
    localStorage.clear();
    nav('/login');
  };

  const userRole = user.role || 'WORKER';
  const allowedKeys = roleNavMatrix[userRole] || roleNavMatrix['WORKER'];
  const activeLinks = allowedKeys.map(k => allLinks[k]);

  return (
    <div className="shell">
      <aside className={open ? 'sidebar open' : 'sidebar'}>
        <div className="brand">
          <span className="brand-mark">✦</span>
          <div>
            <h2>
              Care <span>Connect</span>
            </h2>
            <small>Smart Anganwadi Decision Platform</small>
          </div>
          <button className="mobile-close" onClick={() => setOpen(false)}>
            <X size={20} />
          </button>
        </div>

        <nav>
          {activeLinks.map(({ to, label, icon: Icon }, i) => (
            <NavLink end={i === 0} to={to} key={label} onClick={() => setOpen(false)}>
              <Icon size={18} />
              {label}
            </NavLink>
          ))}
        </nav>

        <div className="sidebar-bottom">
          <div className="user-avatar">{userRole.slice(0, 2)}</div>
          <div className="user-info">
            <b>{user.name || 'Priya Das'}</b>
            <small>{roleTitles[userRole] || 'Verified User'}</small>
          </div>
          <button className="logout-btn" onClick={handleSwitchAccount} title="Sign out / Switch Role">
            <LogOut size={18} />
          </button>
        </div>
      </aside>

      <main>
        <header>
          <button className="menu" onClick={() => setOpen(true)}>
            <Menu size={22} />
          </button>
          <div>
            <p className="eyebrow">
              SUNDARGRAM AWC #001 • AUTHENTICATED AS:{' '}
              <span style={{ color: 'var(--primary)', fontWeight: 700 }}>{roleTitles[userRole]}</span>
            </p>
            <h1>Care Connect Platform</h1>
          </div>

          <div className="head-actions">
            {/* Secure Account / Role Switcher */}
            <button
              onClick={handleSwitchAccount}
              className="btn-secondary"
              style={{ fontSize: '12px', padding: '6px 12px' }}
              title="Re-authenticate with another account/role"
            >
              <KeyRound size={14} /> Switch Role / Account
            </button>

            <button className="theme-toggle" onClick={toggleTheme} title="Toggle Dark/Light Mode">
              {theme === 'light' ? <Moon size={18} /> : <Sun size={18} />}
            </button>

            <button
              className="icon-btn"
              onClick={() => setShowNotifications(!showNotifications)}
              title="Notifications"
            >
              <Bell size={19} />
              <span className="badge-dot" />
            </button>
          </div>
        </header>

        {showNotifications && (
          <div
            style={{
              position: 'absolute',
              top: '85px',
              right: '36px',
              width: '320px',
              backgroundColor: 'var(--bg-card)',
              border: '1px solid var(--border-color)',
              borderRadius: 'var(--radius)',
              boxShadow: 'var(--shadow-lg)',
              padding: '16px',
              zIndex: 100
            }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '12px' }}>
              <b style={{ fontSize: '14px' }}>Security & Role Alerts</b>
              <button style={{ fontSize: '11px', color: 'var(--primary)' }} onClick={() => setShowNotifications(false)}>
                Close
              </button>
            </div>
            <div style={{ display: 'grid', gap: '10px', fontSize: '12px' }}>
              <div style={{ padding: '8px', borderRadius: '8px', backgroundColor: 'var(--teal-light)', color: 'var(--teal)' }}>
                <b>🔒 Verified Role Session</b>
                <p style={{ fontSize: '11px', margin: '2px 0 0' }}>Session authenticated as {roleTitles[userRole]}.</p>
              </div>
              <div style={{ padding: '8px', borderRadius: '8px', backgroundColor: 'var(--warning-light)', color: 'var(--warning)' }}>
                <b>📦 Inventory Threshold Warning</b>
                <p style={{ fontSize: '11px', margin: '2px 0 0' }}>Take Home Ration stock below minimum requirement.</p>
              </div>
            </div>
          </div>
        )}

        <Outlet context={{ role: userRole, user }} />
      </main>
    </div>
  );
}
