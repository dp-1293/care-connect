import React from 'react';
import { Routes, Route, Navigate, useOutletContext, Link } from 'react-router-dom';
import Login from './pages/Login';
import Dashboard from './pages/Dashboard';
import Beneficiaries from './pages/Beneficiaries';
import BeneficiaryDetail from './pages/BeneficiaryDetail';
import Operations from './pages/Operations';
import Pregnancy from './pages/Pregnancy';
import Education from './pages/Education';
import RiskEngine from './pages/RiskEngine';
import Analytics from './pages/Analytics';
import MapsView from './pages/MapsView';
import AuditLogs from './pages/AuditLogs';
import Settings from './pages/Settings';
import Layout from './components/Layout';
import { ShieldAlert, ArrowLeft } from 'lucide-react';

function Protected() {
  return localStorage.getItem('cc_token') ? <Layout /> : <Navigate to="/login" replace />;
}

function PublicLogin() {
  return localStorage.getItem('cc_token') ? <Navigate to="/dashboard" replace /> : <Login />;
}

// Access Denied (403) Screen
function AccessDenied() {
  return (
    <div className="page" style={{ textAlign: 'center', paddingTop: '60px' }}>
      <div
        style={{
          display: 'inline-flex',
          padding: '20px',
          borderRadius: '50%',
          backgroundColor: 'var(--danger-light)',
          color: 'var(--danger)',
          marginBottom: '16px'
        }}
      >
        <ShieldAlert size={48} />
      </div>
      <h2 style={{ fontFamily: "'Playfair Display', serif", fontSize: '28px', color: 'var(--text-main)' }}>
        403 Access Denied
      </h2>
      <p style={{ color: 'var(--text-muted)', maxWidth: '450px', margin: '8px auto 24px' }}>
        You do not have permission to access this module with your assigned role. Please contact your system administrator or switch accounts.
      </p>
      <Link to="/dashboard" className="btn-primary">
        <ArrowLeft size={16} /> Return to Home Dashboard
      </Link>
    </div>
  );
}

// Role Guard Component
function RoleGuard({ allowedRoles, children }: { allowedRoles: string[]; children: React.ReactNode }) {
  const { role } = (useOutletContext() as any) || {};
  const currentRole = role || (() => {
    try {
      const u = JSON.parse(localStorage.getItem('cc_user') || '{}');
      return u.role || 'WORKER';
    } catch (e) {
      return 'WORKER';
    }
  })();

  if (!allowedRoles.includes(currentRole)) {
    return <AccessDenied />;
  }

  return children;
}

export default function App() {
  return (
    <Routes>
      <Route path="/login" element={<PublicLogin />} />
      <Route element={<Protected />}>
        <Route path="/dashboard" element={<Dashboard />} />
        <Route path="/" element={<Navigate to="/dashboard" replace />} />
        <Route path="/beneficiaries" element={<Beneficiaries />} />
        <Route path="/beneficiaries/:id" element={<BeneficiaryDetail />} />

        {/* Role Protected Routes */}
        <Route
          path="/pregnancy"
          element={
            <RoleGuard allowedRoles={['HEALTHCARE_WORKER', 'WORKER', 'SUPERVISOR', 'CDPO', 'ICDS_OFFICIAL', 'SUPER_ADMIN']}>
              <Pregnancy />
            </RoleGuard>
          }
        />
        <Route
          path="/education"
          element={
            <RoleGuard allowedRoles={['PARENT', 'WORKER', 'SUPERVISOR', 'CDPO', 'ICDS_OFFICIAL', 'SUPER_ADMIN']}>
              <Education />
            </RoleGuard>
          }
        />
        <Route
          path="/risk-engine"
          element={
            <RoleGuard allowedRoles={['SUPERVISOR', 'CDPO', 'ICDS_OFFICIAL', 'HEALTHCARE_WORKER', 'SUPER_ADMIN']}>
              <RiskEngine />
            </RoleGuard>
          }
        />
        <Route
          path="/operations"
          element={
            <RoleGuard allowedRoles={['WORKER', 'SUPERVISOR', 'CDPO', 'ICDS_OFFICIAL', 'SUPER_ADMIN']}>
              <Operations />
            </RoleGuard>
          }
        />
        <Route
          path="/analytics"
          element={
            <RoleGuard allowedRoles={['SUPERVISOR', 'CDPO', 'ICDS_OFFICIAL', 'SUPER_ADMIN']}>
              <Analytics />
            </RoleGuard>
          }
        />
        <Route
          path="/maps"
          element={
            <RoleGuard allowedRoles={['HEALTHCARE_WORKER', 'WORKER', 'SUPERVISOR', 'CDPO', 'ICDS_OFFICIAL', 'SUPER_ADMIN']}>
              <MapsView />
            </RoleGuard>
          }
        />
        <Route
          path="/audit-logs"
          element={
            <RoleGuard allowedRoles={['SUPERVISOR', 'CDPO', 'ICDS_OFFICIAL', 'SUPER_ADMIN']}>
              <AuditLogs />
            </RoleGuard>
          }
        />
        <Route
          path="/settings"
          element={
            <RoleGuard allowedRoles={['SUPER_ADMIN']}>
              <Settings />
            </RoleGuard>
          }
        />
      </Route>
      <Route path="*" element={<Navigate to="/login" replace />} />
    </Routes>
  );
}
