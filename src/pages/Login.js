import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useApp } from '../context/AppContext';

export default function Login() {
  const { login } = useApp();
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  function autofill() {
    setEmail('rajan@demo.com');
    setPassword('rajan123');
    setError('');
  }

  async function handleSubmit(e) {
    e.preventDefault();
    if (loading) return;
    setError('');
    setLoading(true);
    await new Promise(r => setTimeout(r, 900));
    const ok = login(email, password);
    if (ok) {
      navigate('/home');
    } else {
      setError('Invalid credentials. Try the demo account.');
      setLoading(false);
    }
  }

  return (
    <div className="app-shell page-login" style={{ position: 'relative', overflow: 'hidden' }}>
      {/* Background gradient blobs */}
      <div style={{
        position: 'absolute', top: '-80px', right: '-60px',
        width: '280px', height: '280px', borderRadius: '50%',
        background: 'radial-gradient(circle, rgba(37,99,235,0.18) 0%, transparent 70%)',
        pointerEvents: 'none',
      }} />
      <div style={{
        position: 'absolute', bottom: '120px', left: '-80px',
        width: '240px', height: '240px', borderRadius: '50%',
        background: 'radial-gradient(circle, rgba(56,189,248,0.10) 0%, transparent 70%)',
        pointerEvents: 'none',
      }} />

      {/* Top space */}
      <div style={{ flex: 1, minHeight: '72px' }} />

      {/* Content */}
      <div style={{ padding: '0 24px', zIndex: 1 }}>
        {/* Logo */}
        <div className="fade-up-1" style={{ marginBottom: '36px' }}>
          <div className="login-logo-wrapper">
            <div className="login-logo-icon">
              <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/>
              </svg>
            </div>
            <span style={{ fontSize: '28px', fontWeight: '800', letterSpacing: '-0.5px', color: 'var(--text-primary)' }}>
              GigPhare
            </span>
          </div>
          <p style={{ fontSize: '15px', color: 'var(--text-secondary)', marginLeft: '2px', marginTop: '4px' }}>
            Your income, protected.
          </p>
          <div className="accent-line" style={{ marginTop: '16px', width: '60px' }} />
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="fade-up-2">
          <div style={{ marginBottom: '12px' }}>
            <label style={{ fontSize: '12px', fontWeight: '600', color: 'var(--text-secondary)', display: 'block', marginBottom: '6px', letterSpacing: '0.04em', textTransform: 'uppercase' }}>
              Email
            </label>
            <input
              className="input-field"
              type="email"
              placeholder="you@example.com"
              value={email}
              onChange={e => { setEmail(e.target.value); setError(''); }}
              autoComplete="email"
            />
          </div>

          <div style={{ marginBottom: '20px' }}>
            <label style={{ fontSize: '12px', fontWeight: '600', color: 'var(--text-secondary)', display: 'block', marginBottom: '6px', letterSpacing: '0.04em', textTransform: 'uppercase' }}>
              Password
            </label>
            <input
              className="input-field"
              type="password"
              placeholder="••••••••"
              value={password}
              onChange={e => { setPassword(e.target.value); setError(''); }}
              autoComplete="current-password"
            />
          </div>

          {error && (
            <div style={{
              marginBottom: '16px', padding: '11px 14px',
              background: 'rgba(239,68,68,0.08)', border: '1px solid rgba(239,68,68,0.25)',
              borderRadius: '8px', fontSize: '13px', color: 'var(--red)', fontWeight: '500',
            }}>
              {error}
            </div>
          )}

          <button className="btn-primary" type="submit" disabled={loading}>
            {loading ? (
              <span style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px' }}>
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" style={{ animation: 'spin 0.8s linear infinite' }}>
                  <path d="M12 2v4M12 18v4M4.93 4.93l2.83 2.83M16.24 16.24l2.83 2.83M2 12h4M18 12h4M4.93 19.07l2.83-2.83M16.24 7.76l2.83-2.83"/>
                </svg>
                Signing in...
              </span>
            ) : 'Sign In'}
          </button>
        </form>

        {/* Demo box */}
        <div className="fade-up-3" style={{ marginTop: '24px' }}>
          <div style={{
            background: 'rgba(37,99,235,0.07)',
            border: '1px solid rgba(37,99,235,0.2)',
            borderRadius: '12px',
            padding: '14px 16px',
          }}>
            <div style={{ fontSize: '11px', fontWeight: '700', letterSpacing: '0.08em', textTransform: 'uppercase', color: 'var(--accent-bright)', marginBottom: '8px' }}>
              Demo Account
            </div>
            <div style={{ display: 'flex', gap: '16px', marginBottom: '12px' }}>
              <div>
                <div style={{ fontSize: '11px', color: 'var(--text-muted)', marginBottom: '2px' }}>Email</div>
                <div className="mono" style={{ fontSize: '13px', color: 'var(--text-secondary)' }}>rajan@demo.com</div>
              </div>
              <div>
                <div style={{ fontSize: '11px', color: 'var(--text-muted)', marginBottom: '2px' }}>Password</div>
                <div className="mono" style={{ fontSize: '13px', color: 'var(--text-secondary)' }}>rajan123</div>
              </div>
            </div>
            <button className="btn-outline" onClick={autofill}>
              Auto-fill demo account
            </button>
          </div>
        </div>
      </div>

      <div style={{ flex: 2 }} />

      <style>{`
        @keyframes spin { to { transform: rotate(360deg); } }
      `}</style>
    </div>
  );
}
