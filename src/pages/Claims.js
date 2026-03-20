import React, { useEffect, useState } from 'react';
import { useApp, CLAIMS_HISTORY, computeImpact } from '../context/AppContext';

function ImpactBar({ value }) {
  const [filled, setFilled] = useState(false);
  useEffect(() => {
    const t = setTimeout(() => setFilled(true), 500);
    return () => clearTimeout(t);
  }, []);

  const color = value >= 75 ? 'var(--red)' : value >= 40 ? 'var(--amber)' : 'var(--green)';
  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '6px' }}>
        <span style={{ fontSize: '12px', color: 'var(--text-muted)', fontWeight: '500' }}>Impact Score</span>
        <span className="mono" style={{ fontSize: '14px', color, fontWeight: '500' }}>{value}%</span>
      </div>
      <div className="impact-bar-track">
        <div
          className="impact-bar-fill"
          style={{
            '--target-width': `${value}%`,
            width: filled ? `${value}%` : '0%',
            background: `linear-gradient(90deg, ${color}99, ${color})`,
          }}
        />
      </div>
    </div>
  );
}

function FraudCheck({ check, index }) {
  const [visible, setVisible] = useState(false);
  useEffect(() => {
    const t = setTimeout(() => setVisible(true), 400 + index * 300);
    return () => clearTimeout(t);
  }, [index]);

  const isPassed = check.status === 'Passed';
  const isPending = check.status === 'Pending';

  return (
    <div className={`fraud-check-item${visible ? ' visible' : ''}`}>
      <div style={{
        width: '28px', height: '28px', borderRadius: '50%', flexShrink: 0,
        background: isPassed ? 'rgba(16,185,129,0.12)' : isPending ? 'rgba(245,158,11,0.12)' : 'rgba(239,68,68,0.12)',
        border: `1.5px solid ${isPassed ? 'var(--green)' : isPending ? 'var(--amber)' : 'var(--red)'}30`,
        display: 'flex', alignItems: 'center', justifyContent: 'center',
      }}>
        {isPassed ? (
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="var(--green)" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
            <polyline points="20 6 9 17 4 12"/>
          </svg>
        ) : isPending ? (
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="var(--amber)" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <circle cx="12" cy="12" r="10"/>
            <polyline points="12 6 12 12 16 14"/>
          </svg>
        ) : (
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="var(--red)" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
            <line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/>
          </svg>
        )}
      </div>
      <div style={{ flex: 1 }}>
        <div style={{ fontSize: '13px', fontWeight: '500', color: 'var(--text-primary)' }}>{check.label}</div>
      </div>
      <span className={`pill ${isPassed ? 'pill-green' : isPending ? 'pill-amber' : 'pill-red'}`}>
        {check.status}
      </span>
    </div>
  );
}

export default function Claims() {
  const { user, activeClaim } = useApp();
  if (!user) return null;

  const impact = computeImpact(activeClaim.expectedIncome, activeClaim.actualIncome);

  return (
    <div className="page">
      <div className="page-header fade-up-1">
        <div className="page-title">Claims</div>
        <div style={{ fontSize: '13px', color: 'var(--text-secondary)', marginTop: '3px' }}>Active & history</div>
      </div>

      <div style={{ padding: '16px 20px', display: 'flex', flexDirection: 'column', gap: '14px' }}>

        {/* Active claim */}
        <div className="card fade-up-2">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '12px' }}>
            <div>
              <div className="section-label" style={{ marginBottom: '3px' }}>Active Claim</div>
              <div className="mono" style={{ fontSize: '16px', fontWeight: '600' }}>{activeClaim.id}</div>
              <div style={{ fontSize: '12px', color: 'var(--text-muted)', marginTop: '2px' }}>{activeClaim.timestamp}</div>
            </div>
            <div style={{ textAlign: 'right' }}>
              <span className="pill pill-amber" style={{ display: 'block', marginBottom: '6px' }}>Evaluating</span>
              <div style={{ fontSize: '11px', color: 'var(--text-muted)' }}>{activeClaim.trigger}</div>
            </div>
          </div>

          {/* Income comparison */}
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px', marginBottom: '14px' }}>
            <div className="card-inset">
              <div style={{ fontSize: '11px', color: 'var(--text-muted)', marginBottom: '4px' }}>Expected Income</div>
              <div className="mono" style={{ fontSize: '22px', fontWeight: '600', color: 'var(--green)' }}>₹{activeClaim.expectedIncome}</div>
            </div>
            <div className="card-inset">
              <div style={{ fontSize: '11px', color: 'var(--text-muted)', marginBottom: '4px' }}>Actual Income</div>
              <div className="mono" style={{ fontSize: '22px', fontWeight: '600', color: 'var(--red)' }}>₹{activeClaim.actualIncome}</div>
            </div>
          </div>

          <ImpactBar value={impact.drop} />

          <div className="divider" />

          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <div>
              <div style={{ fontSize: '11px', color: 'var(--text-muted)', marginBottom: '3px' }}>Classification</div>
              <span className="pill pill-red">{impact.classification}</span>
            </div>
            <div style={{ textAlign: 'right' }}>
              <div style={{ fontSize: '11px', color: 'var(--text-muted)', marginBottom: '2px' }}>Estimated Payout</div>
              <div className="mono" style={{ fontSize: '24px', fontWeight: '700', color: 'var(--highlight)' }}>₹{impact.payout}</div>
            </div>
          </div>
        </div>

        {/* Fraud validation pipeline */}
        <div className="card fade-up-3">
          <div style={{ marginBottom: '12px' }}>
            <div className="section-label">Fraud Validation Pipeline</div>
            <div style={{ fontSize: '12px', color: 'var(--text-muted)' }}>Real-time multi-layer verification</div>
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
            {activeClaim.fraudChecks.map((check, i) => (
              <FraudCheck key={check.label} check={check} index={i} />
            ))}
          </div>
        </div>

        {/* AI Fraud Score - coming soon */}
        <div className="card coming-soon-card fade-up-4" style={{ position: 'relative' }}>
          <div className="coming-soon-badge">Coming Soon</div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
            <div style={{
              width: '44px', height: '44px', borderRadius: '10px',
              background: 'rgba(37,99,235,0.1)', display: 'flex', alignItems: 'center', justifyContent: 'center',
              flexShrink: 0,
            }}>
              <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="var(--accent-bright)" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                <circle cx="12" cy="12" r="10"/><path d="M9.09 9a3 3 0 015.83 1c0 2-3 3-3 3"/><line x1="12" y1="17" x2="12.01" y2="17"/>
              </svg>
            </div>
            <div>
              <div style={{ fontSize: '14px', fontWeight: '600', color: 'var(--text-primary)', marginBottom: '2px' }}>AI Fraud Score</div>
              <div className="mono" style={{ fontSize: '11px', color: 'var(--highlight)', marginBottom: '4px' }}>Isolation Forest model</div>
              <div style={{ fontSize: '12px', color: 'var(--text-muted)' }}>Anomaly scoring on GPS, sensor, and order patterns</div>
            </div>
          </div>
        </div>

        {/* Claims history */}
        <div className="fade-up-5">
          <div className="section-label">Claims History</div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
            {CLAIMS_HISTORY.map(claim => {
              const ci = computeImpact(claim.expected, claim.actual);
              const paid = claim.status === 'Paid';
              return (
                <div key={claim.id} className="card" style={{ padding: '14px 16px' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '10px' }}>
                    <div>
                      <div className="mono" style={{ fontSize: '14px', fontWeight: '600', color: 'var(--text-primary)' }}>{claim.id}</div>
                      <div style={{ fontSize: '11px', color: 'var(--text-muted)', marginTop: '2px' }}>{claim.date} · {claim.trigger}</div>
                    </div>
                    <span className={`pill ${paid ? 'pill-green' : 'pill-muted'}`}>{claim.status}</span>
                  </div>

                  <div style={{ display: 'flex', gap: '16px', marginBottom: '10px' }}>
                    <div>
                      <span style={{ fontSize: '11px', color: 'var(--text-muted)' }}>Expected </span>
                      <span className="mono" style={{ fontSize: '13px', color: 'var(--text-secondary)' }}>₹{claim.expected}</span>
                    </div>
                    <div>
                      <span style={{ fontSize: '11px', color: 'var(--text-muted)' }}>Actual </span>
                      <span className="mono" style={{ fontSize: '13px', color: 'var(--text-secondary)' }}>₹{claim.actual}</span>
                    </div>
                  </div>

                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <div style={{ fontSize: '12px', color: paid ? 'var(--amber)' : 'var(--text-muted)' }}>
                      <span className="mono">{ci.drop}%</span> drop · {ci.classification}
                    </div>
                    <div className="mono" style={{ fontSize: '15px', fontWeight: '600', color: paid ? 'var(--highlight)' : 'var(--text-muted)' }}>
                      {paid ? `₹${ci.payout}` : '—'}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

      </div>
    </div>
  );
}
