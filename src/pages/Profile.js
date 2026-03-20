import React from 'react';
import { useNavigate } from 'react-router-dom';
import { useApp, PREMIUM_HISTORY, CLAIMS_HISTORY, computeImpact } from '../context/AppContext';

function RiskBadge({ tier }) {
  const map = { High: 'pill-red', Medium: 'pill-amber', Low: 'pill-green' };
  return <span className={`pill ${map[tier] || 'pill-muted'}`}>{tier} Risk</span>;
}

const HOW_IT_WORKS = [
  {
    step: '01',
    title: 'No Claims Needed',
    desc: 'GigPhare monitors conditions automatically. You never need to file a manual claim — triggers fire on real data.',
  },
  {
    step: '02',
    title: 'Trigger Fires',
    desc: 'When a parametric event like heavy rain or AQI spike crosses the threshold, your claim is opened instantly.',
  },
  {
    step: '03',
    title: 'Payout in 2 Hours',
    desc: 'After fraud validation passes, the payout hits your UPI within 2 hours. No paperwork. No waiting.',
  },
];

export default function Profile() {
  const { user, logout } = useApp();
  const navigate = useNavigate();

  if (!user) return null;

  function handleLogout() {
    logout();
    navigate('/');
  }

  // Compute coverage stats
  const totalPremiums = PREMIUM_HISTORY.reduce((s, p) => s + p.amount, 0);
  const totalPayouts = CLAIMS_HISTORY.reduce((s, c) => {
    const ci = computeImpact(c.expected, c.actual);
    return s + (c.status === 'Paid' ? ci.payout : 0);
  }, 0);

  const DETAIL_ROWS = [
    { label: 'Platform', value: user.platform },
    { label: 'City', value: user.city },
    { label: 'Zone', value: user.zone },
    { label: 'Daily Hours', value: `${user.dailyHours} hrs` },
    { label: 'UPI ID', value: user.upi },
    { label: 'Income Baseline', value: `₹${user.baselineIncome}/day` },
  ];

  return (
    <div className="page">
      <div className="page-header fade-up-1">
        <div className="page-title">Profile</div>
      </div>

      <div style={{ padding: '16px 20px', display: 'flex', flexDirection: 'column', gap: '14px' }}>

        {/* Identity card */}
        <div className="card fade-up-2">
          <div style={{ display: 'flex', alignItems: 'center', gap: '14px', marginBottom: '14px' }}>
            <div className="avatar">{user.name[0]}</div>
            <div>
              <div style={{ fontSize: '18px', fontWeight: '700', letterSpacing: '-0.2px', marginBottom: '4px' }}>{user.name}</div>
              <div className="mono" style={{ fontSize: '12px', color: 'var(--text-muted)', marginBottom: '6px' }}>{user.id}</div>
              <RiskBadge tier={user.riskTier} />
            </div>
          </div>
          <div style={{ display: 'flex', gap: '16px' }}>
            <div style={{ fontSize: '12px', color: 'var(--text-muted)' }}>Joined <span style={{ color: 'var(--text-secondary)' }}>{user.joinedDate}</span></div>
          </div>
        </div>

        {/* Worker details */}
        <div className="card fade-up-3">
          <div className="section-label" style={{ marginBottom: '10px' }}>Worker Details</div>
          {DETAIL_ROWS.map(row => (
            <div key={row.label} className="data-row">
              <span style={{ fontSize: '13px', color: 'var(--text-secondary)' }}>{row.label}</span>
              <span className="mono" style={{ fontSize: '13px', color: 'var(--text-primary)', fontWeight: '500' }}>{row.value}</span>
            </div>
          ))}
        </div>

        {/* Coverage summary */}
        <div className="card fade-up-4">
          <div className="section-label" style={{ marginBottom: '12px' }}>Coverage Summary</div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '4px' }}>
            {[
              { label: 'Weeks\nCovered', value: '11', color: 'var(--highlight)' },
              { label: 'Premiums\nPaid', value: `₹${totalPremiums}`, color: 'var(--amber)' },
              { label: 'Total\nPayouts', value: `₹${totalPayouts}`, color: 'var(--green)' },
            ].map(s => (
              <div key={s.label} style={{ textAlign: 'center', padding: '6px 4px' }}>
                <div className="mono" style={{ fontSize: '17px', fontWeight: '600', color: s.color, marginBottom: '4px' }}>{s.value}</div>
                <div style={{ fontSize: '10px', color: 'var(--text-muted)', lineHeight: '1.3', whiteSpace: 'pre-line', fontWeight: '500' }}>{s.label}</div>
              </div>
            ))}
          </div>
        </div>

        {/* Premium history */}
        <div className="fade-up-5">
          <div className="section-label">Premium History</div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
            {PREMIUM_HISTORY.map((p, i) => (
              <div key={i} className="card" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '12px 16px' }}>
                <div>
                  <div style={{ fontSize: '13px', color: 'var(--text-primary)', fontWeight: '500' }}>Weekly Premium</div>
                  <div className="mono" style={{ fontSize: '12px', color: 'var(--text-muted)', marginTop: '2px' }}>{p.date}</div>
                </div>
                <div style={{ textAlign: 'right' }}>
                  <div className="mono" style={{ fontSize: '15px', fontWeight: '600', color: 'var(--amber)', marginBottom: '3px' }}>₹{p.amount}</div>
                  <span className="pill pill-green" style={{ fontSize: '10px' }}>Deducted</span>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* How GigPhare Works */}
        <div className="fade-up-6">
          <div className="section-label">How GigPhare Works</div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
            {HOW_IT_WORKS.map(item => (
              <div key={item.step} className="card" style={{ display: 'flex', gap: '14px', alignItems: 'flex-start' }}>
                <div className="mono" style={{
                  fontSize: '20px', fontWeight: '700', color: 'var(--accent-bright)',
                  opacity: 0.4, lineHeight: 1, flexShrink: 0, paddingTop: '2px',
                }}>
                  {item.step}
                </div>
                <div>
                  <div style={{ fontSize: '14px', fontWeight: '600', color: 'var(--text-primary)', marginBottom: '4px' }}>{item.title}</div>
                  <div style={{ fontSize: '13px', color: 'var(--text-secondary)', lineHeight: '1.5' }}>{item.desc}</div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Sign out */}
        <div className="fade-up-7" style={{ paddingBottom: '8px' }}>
          <button className="btn-danger" onClick={handleLogout}>Sign Out</button>
        </div>

      </div>
    </div>
  );
}
