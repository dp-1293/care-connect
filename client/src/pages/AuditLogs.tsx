import { useState, useEffect } from 'react';
import api from '../api';
import { ShieldCheck, UserCheck, Lock, Activity } from 'lucide-react';

export default function AuditLogs() {
  const [users, setUsers] = useState<any[]>([]);
  const [logs, setLogs] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const [uRes, lRes] = await Promise.all([
        api.get('/users'),
        api.get('/users/audit-logs')
      ]);
      setUsers(uRes.data);
      setLogs(lRes.data);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return <div className="page"><p>Loading User Roster & Security Audit Logs...</p></div>;
  }

  return (
    <div className="page">
      <div className="page-heading">
        <div>
          <h2>System Users & Security Audit Logs</h2>
          <p>Role-Based Access Control (RBAC), user permissions, and immutable security audit logs.</p>
        </div>
      </div>

      <div className="panel" style={{ marginBottom: '24px' }}>
        <div className="panel-header">
          <h3>Registered System Users & Role Assignments</h3>
        </div>

        <div className="table-panel" style={{ border: 'none' }}>
          <table>
            <thead>
              <tr>
                <th>User Name</th>
                <th>Email</th>
                <th>Role</th>
                <th>Center / Village</th>
                <th>Verification</th>
              </tr>
            </thead>
            <tbody>
              {users.map(u => (
                <tr key={u.id}>
                  <td>
                    <div className="person-cell">
                      <div className="avatar" style={{ backgroundColor: 'var(--teal-light)', color: 'var(--teal)' }}>
                        {u.name.slice(0, 2).toUpperCase()}
                      </div>
                      <div>
                        <b>{u.name}</b>
                        <small>Phone: {u.phone || 'N/A'}</small>
                      </div>
                    </div>
                  </td>
                  <td>{u.email}</td>
                  <td>
                    <span className="badge teal">{u.role}</span>
                  </td>
                  <td>{u.center ? `${u.center.name} (${u.center.village})` : 'System-Wide'}</td>
                  <td>
                    <span className="badge low">Verified</span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <div className="panel">
        <div className="panel-header">
          <h3>Security Audit Logs</h3>
        </div>

        <div className="table-panel" style={{ border: 'none' }}>
          <table>
            <thead>
              <tr>
                <th>Timestamp</th>
                <th>User</th>
                <th>Action</th>
                <th>Entity</th>
                <th>IP Address</th>
              </tr>
            </thead>
            <tbody>
              {logs.length > 0 ? (
                logs.map(log => (
                  <tr key={log.id}>
                    <td>{new Date(log.createdAt).toLocaleString()}</td>
                    <td><b>{log.user?.name}</b> ({log.user?.role})</td>
                    <td><b>{log.action}</b></td>
                    <td>{log.entity} {log.entityId ? `#${log.entityId.slice(0, 6)}` : ''}</td>
                    <td><code>{log.ipAddress || '127.0.0.1'}</code></td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={5} style={{ textAlign: 'center', color: 'var(--text-muted)', padding: '24px' }}>
                    No audit logs recorded yet. System activity is logged automatically during user operations.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
