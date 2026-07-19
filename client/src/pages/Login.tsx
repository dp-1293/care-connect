import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../api';
import { HeartHandshake, ArrowRight, ShieldCheck, Lock, Mail, Sparkles, UserCheck } from 'lucide-react';

export default function Login() {
  const [email, setEmail] = useState('worker@careconnect.in');
  const [password, setPassword] = useState('CareConnect@123');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const nav = useNavigate();

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError('');
    try {
      const { data } = await api.post('/auth/login', { email, password });
      localStorage.setItem('cc_token', data.accessToken);
      localStorage.setItem('cc_user', JSON.stringify(data.user));
      nav('/dashboard');
    } catch {
      setError('Invalid email or password. Please try again.');
    } finally {
      setBusy(false);
    }
  }

  const setDemoUser = (demoEmail: string) => {
    setEmail(demoEmail);
    setPassword('CareConnect@123');
  };

  return (
    <div className="login-wrapper">
      <div className="login-container">
        {/* Left Side Hero Banner */}
        <div className="login-hero">
          <div className="hero-top">
            <div className="hero-brand">
              <span className="brand-mark">✦</span>
              <div>
                <h2>Care <span>Connect</span></h2>
                <small>Government of India • ICDS Initiative</small>
              </div>
            </div>
          </div>

          <div className="hero-body">
            <span className="eyebrow-tag">SMART ANGANWADI PLATFORM</span>
            <h1>Connecting Care, Nutrition, and Well-being.</h1>
            <p>
              An intelligent monitoring and decision support system actively assisting Anganwadi Workers, Supervisors, CDPOs, and Parents.
            </p>

            <div className="sdg-grid">
          
              <div className="sdg-card">
                <span className="sdg-num">SDG 4</span>
                <b>Quality Education</b>
              </div>
            </div>
          </div>

          <div className="hero-footer">
            <p>© 2026 Care Connect • Integrated Child Development Services (ICDS)</p>
          </div>
        </div>

        {/* Right Side Form Card */}
        <div className="login-form-container">
          <form className="login-card" onSubmit={submit}>
            <div className="form-header">
              <h2>Welcome back</h2>
              <p>Sign in to your Care Connect workspace</p>
            </div>

            {error && <div className="error-alert">{error}</div>}

            <div className="form-group">
              <label>Email Address</label>
              <div className="input-with-icon">
                <Mail size={18} className="input-icon" />
                <input
                  type="email"
                  value={email}
                  onChange={e => setEmail(e.target.value)}
                  placeholder="Enter email address"
                  required
                />
              </div>
            </div>

            <div className="form-group">
              <label>Password</label>
              <div className="input-with-icon">
                <Lock size={18} className="input-icon" />
                <input
                  type="password"
                  value={password}
                  onChange={e => setPassword(e.target.value)}
                  placeholder="Enter password"
                  required
                />
              </div>
            </div>

            <button type="submit" className="submit-btn" disabled={busy}>
              {busy ? 'Signing in...' : 'Sign In to Dashboard'} <ArrowRight size={18} />
            </button>

            {/* Quick Demo Credentials Switcher */}
            <div className="demo-credentials-box">
              <p className="demo-title">⚡ Quick Demo Login Accounts (Click to test):</p>
              <div className="demo-buttons">
                <button type="button" onClick={() => setDemoUser('worker@careconnect.in')} className={email === 'worker@careconnect.in' ? 'active' : ''}>
                  👩‍⚕️ Worker
                </button>
                <button type="button" onClick={() => setDemoUser('supervisor@careconnect.in')} className={email === 'supervisor@careconnect.in' ? 'active' : ''}>
                  📋 Supervisor
                </button>
                <button type="button" onClick={() => setDemoUser('cdpo@careconnect.in')} className={email === 'cdpo@careconnect.in' ? 'active' : ''}>
                  💼 CDPO
                </button>
                <button type="button" onClick={() => setDemoUser('icds@careconnect.in')} className={email === 'icds@careconnect.in' ? 'active' : ''}>
                  🏛️ ICDS Official
                </button>
                <button type="button" onClick={() => setDemoUser('health@careconnect.in')} className={email === 'health@careconnect.in' ? 'active' : ''}>
                  🏥 ANM / ASHA
                </button>
                <button type="button" onClick={() => setDemoUser('parent@careconnect.in')} className={email === 'parent@careconnect.in' ? 'active' : ''}>
                  👪 Parent
                </button>
                <button type="button" onClick={() => setDemoUser('admin@careconnect.in')} className={email === 'admin@careconnect.in' ? 'active' : ''}>
                  ⚙️ Super Admin
                </button>
              </div>
            </div>

            
          </form>
        </div>
      </div>
    </div>
  );
}
