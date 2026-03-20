import React from 'react';
import { useApp, TRIGGERS, computeImpact } from '../context/AppContext';

const IMPACT_TABLE = [
  { label: 'High Impact', range: 'Drop ≥ 75%', rule: '80% of lost income', color: 'var(--red)', bg: 'var(--red-soft)' },
  { label: 'Medium Impact', range: 'Drop 40–74%', rule: 'drop% × lost income', color: 'var(--amber)', bg: 'var(--amber-soft)' },
  { label: 'Low Impact', range: 'Drop < 40%', rule: 'No payout', color: 'var(--text-muted)', bg: 'rgba(71,85,105,0.1)' },
];

const ML_MODELS = [
  { name: 'Risk Classification', model: 'Random Forest Classifier', desc: 'Assigns rider risk tier from zone & activity data.' },
  { name: 'Income Prediction', model: 'Random Forest Regressor', desc: 'Forecasts expected daily income from historical patterns.' },
  { name: 'Premium Optimization', model: 'Gradient Boosting', desc: 'Dynamically adjusts premium based on risk signals.' },
  { name: 'Fraud Detection', model: 'Isolation Forest', desc: 'Detects anomalies in GPS and sensor patterns.' },
];

export default function Coverage() {
  const { user, activeTrigger, toggleTrigger } = useApp();
  if (!user) return null;

  const maxPayout = Math.round(user.baselineIncome * 0.8);

  return (
    <div className="page">
      <div className="page-header fade-up-1">
        <div className="page-title">Coverage</div>
        <div style={{ fontSize: '13px', color: 'var(--text-secondary)', marginTop: '3px' }}>Plan details & parametric triggers</div>
      </div>

      <div style={{ padding: '16px 20px', display: 'flex', flexDirection: 'column', gap: '14px' }}>

        {/* Current plan */}
        <div className="card fade-up-2">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '14px' }}>
            <div>
              <div className="section-label" style={{ marginBottom: '4px' }}>Current Plan</div>
              <div style={{ fontSize: '17px', fontWeight: '700' }}>{user.riskTier} Risk Plan</div>
            </div>
            <div className="mono" style={{ fontSize: '24px', fontWeight: '600', color: 'var(--highlight)', textAlign: 'right' }}>
              ₹{user.weeklyPremium}
              <div style={{ fontSize: '11px', color: 'var(--text-muted)', fontFamily: 'var(--font-ui)', fontWeight: '400' }}>per week</div>
            </div>
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
            {[
              { label: 'Daily Income Baseline', value: `₹${user.baselineIncome}` },
              { label: 'Max Payout / Day', value: `₹${maxPayout}` },
              { label: 'Payout Cap', value: '80% of income drop' },
            ].map(row => (
              <div key={row.label} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '8px 0', borderBottom: '1px solid var(--border)' }}>
                <span style={{ fontSize: '13px', color: 'var(--text-secondary)' }}>{row.label}</span>
                <span className="mono" style={{ fontSize: '13px', color: 'var(--text-primary)', fontWeight: '500' }}>{row.value}</span>
              </div>
            ))}
            <div style={{ fontSize: '11px', color: 'var(--text-muted)', marginTop: '4px', lineHeight: '1.5' }}>
              The 80% payout cap prevents moral hazard — riders retain incentive to earn even during disruptions.
            </div>
          </div>
        </div>

        {/* Impact scoring table */}
        <div className="fade-up-3">
          <div className="section-label">Impact Score → Payout Logic</div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
            {IMPACT_TABLE.map(row => (
              <div key={row.label} style={{
                background: row.bg, border: `1px solid ${row.color}30`,
                borderLeft: `3px solid ${row.color}`,
                borderRadius: '10px', padding: '12px 14px',
              }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '4px' }}>
                  <span style={{ fontSize: '13px', fontWeight: '600', color: row.color }}>{row.label}</span>
                  <span className="mono" style={{ fontSize: '12px', color: 'var(--text-secondary)' }}>{row.range}</span>
                </div>
                <div style={{ fontSize: '12px', color: 'var(--text-secondary)' }}>Payout: <span style={{ color: row.color, fontWeight: '500' }}>{row.rule}</span></div>
              </div>
            ))}
          </div>
        </div>

        {/* Parametric triggers */}
        <div className="fade-up-4">
          <div className="section-label">Parametric Triggers</div>
          <div style={{ fontSize: '12px', color: 'var(--text-muted)', marginBottom: '10px' }}>
            Tap a trigger to toggle active state. Active triggers update the Home dashboard.
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
            {TRIGGERS.map(trigger => {
              const isActive = activeTrigger === trigger.id;
              return (
                <div
                  key={trigger.id}
                  className="card trigger-card"
                  onClick={() => toggleTrigger(trigger.id)}
                  style={{
                    border: isActive ? '1px solid rgba(239,68,68,0.4)' : '1px solid var(--border)',
                    background: isActive ? 'rgba(239,68,68,0.05)' : 'var(--bg-card)',
                  }}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '10px' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                      <span style={{ fontSize: '22px' }}>{trigger.icon}</span>
                      <div>
                        <div style={{ fontSize: '14px', fontWeight: '600', color: 'var(--text-primary)' }}>{trigger.name}</div>
                        <div style={{ fontSize: '11px', color: 'var(--text-muted)', marginTop: '1px' }}>{trigger.description}</div>
                      </div>
                    </div>
                    {isActive ? (
                      <span className="pill pill-red">Active</span>
                    ) : (
                      <span className="pill pill-muted">Monitoring</span>
                    )}
                  </div>
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px' }}>
                    <div className="card-inset">
                      <div style={{ fontSize: '10px', color: 'var(--text-muted)', marginBottom: '3px', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Threshold</div>
                      <div style={{ fontSize: '12px', color: 'var(--text-secondary)', fontWeight: '500' }}>{trigger.threshold}</div>
                    </div>
                    <div className="card-inset">
                      <div style={{ fontSize: '10px', color: 'var(--text-muted)', marginBottom: '3px', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Current</div>
                      <div className="mono" style={{ fontSize: '12px', color: isActive ? 'var(--red)' : 'var(--text-secondary)', fontWeight: '500' }}>{trigger.currentValue}</div>
                    </div>
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: '8px' }}>
                    <div style={{ fontSize: '11px', color: 'var(--text-muted)' }}>Source: <span style={{ color: 'var(--text-secondary)' }}>{trigger.source}</span></div>
                    <div style={{ fontSize: '11px', color: 'var(--text-muted)' }}>Min: <span style={{ color: 'var(--text-secondary)' }}>{trigger.minDuration}</span></div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* ML Models */}
        <div className="fade-up-5">
          <div className="section-label">AI / ML Engine</div>
          <div style={{ fontSize: '12px', color: 'var(--text-muted)', marginBottom: '10px' }}>
            Underlying models powering automated decision-making.
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' }}>
            {ML_MODELS.map(m => (
              <div key={m.name} className="card coming-soon-card" style={{ position: 'relative' }}>
                <div className="coming-soon-badge">Soon</div>
                <div style={{ fontSize: '13px', fontWeight: '600', color: 'var(--text-primary)', marginBottom: '4px' }}>{m.name}</div>
                <div className="mono" style={{ fontSize: '10px', color: 'var(--highlight)', marginBottom: '6px' }}>{m.model}</div>
                <div style={{ fontSize: '11px', color: 'var(--text-muted)', lineHeight: '1.4' }}>{m.desc}</div>
              </div>
            ))}
          </div>
        </div>

      </div>
    </div>
  );
}
