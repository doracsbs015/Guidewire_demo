import React, { useEffect, useState } from 'react';
import { useApp, TRIGGERS, LIVE_CONDITIONS, computeImpact } from '../context/AppContext';

function RiskBadge({ tier }) {
  const map = {
    High: 'pill-red',
    Medium: 'pill-amber',
    Low: 'pill-green',
  };
  return <span className={`pill ${map[tier] || 'pill-muted'}`}>{tier} Risk</span>;
}

function ConditionCard({ label, value, sub, severity }) {
  const colors = {
    red: 'var(--red)',
    amber: 'var(--amber)',
    green: 'var(--green)',
  };
  return (
    <div className="card" style={{ padding: '12px', textAlign: 'center' }}>
      <div style={{ fontSize: '11px', color: 'var(--text-muted)', marginBottom: '6px', textTransform: 'uppercase', letterSpacing: '0.05em', fontWeight: '600' }}>{label}</div>
      <div className="mono" style={{ fontSize: '18px', fontWeight: '500', color: colors[severity] || 'var(--text-primary)', marginBottom: '3px' }}>{value}</div>
      <div style={{ fontSize: '10px', color: colors[severity] || 'var(--text-secondary)', fontWeight: '500' }}>{sub}</div>
    </div>
  );
}

function ImpactBar({ value, animate }) {
  const [filled, setFilled] = useState(false);
  useEffect(() => {
    const t = setTimeout(() => setFilled(animate), 400);
    return () => clearTimeout(t);
  }, [animate]);

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '6px' }}>
        <span style={{ fontSize: '12px', color: 'var(--text-muted)', fontWeight: '500' }}>Impact Score</span>
        <span className="mono" style={{ fontSize: '14px', color: 'var(--red)', fontWeight: '500' }}>{value}%</span>
      </div>
      <div className="impact-bar-track">
        <div
          className="impact-bar-fill"
          style={{ '--target-width': `${value}%`, width: filled ? `${value}%` : '0%' }}
        />
      </div>
    </div>
  );
}

export default function Home() {
  const { user, activeTrigger } = useApp();
  const [barAnimate, setBarAnimate] = useState(false);

  useEffect(() => {
    const t = setTimeout(() => setBarAnimate(true), 600);
    return () => clearTimeout(t);
  }, []);

  if (!user) return null;

  const activeTriggerData = TRIGGERS.find(t => t.id === activeTrigger);
  const impact = computeImpact(520, 140);

  const nextPremiumDate = 'Mon, 25 Mar 2024';

  return (
    <div className="page">
      {/* Header */}
      <div className="page-header fade-up-1">
        <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between' }}>
          <div>
            <div style={{ fontSize: '13px', color: 'var(--text-muted)', marginBottom: '3px' }}>Good afternoon,</div>
            <div style={{ fontSize: '22px', fontWeight: '700', letterSpacing: '-0.3px' }}>{user.name.split(' ')[0]}</div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginTop: '6px' }}>
              <RiskBadge tier={user.riskTier} />
              <span style={{ fontSize: '12px', color: 'var(--text-muted)' }}>{user.platform} · {user.city}</span>
            </div>
          </div>
          <div style={{
            width: '42px', height: '42px', borderRadius: '50%',
            background: 'linear-gradient(135deg, var(--accent) 0%, var(--highlight) 100%)',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            fontSize: '18px', fontWeight: '700', color: 'white', flexShrink: 0,
          }}>
            {user.name[0]}
          </div>
        </div>
      </div>

      <div style={{ padding: '16px 20px', display: 'flex', flexDirection: 'column', gap: '14px' }}>

        {/* Active trigger banner */}
        {activeTriggerData && (
          <div className="trigger-banner fade-up-2">
            <div className="pulse-dot" />
            <div>
              <div style={{ fontSize: '13px', fontWeight: '600', color: 'var(--red)', marginBottom: '3px' }}>
                {activeTriggerData.name} — Trigger Active
              </div>
              <div style={{ fontSize: '12px', color: 'var(--text-secondary)', marginBottom: '4px' }}>
                {activeTriggerData.currentValue} &mdash; threshold: {activeTriggerData.threshold}
              </div>
              <div style={{ fontSize: '11px', color: 'var(--text-muted)', fontStyle: 'italic' }}>
                Income impact being evaluated
              </div>
            </div>
          </div>
        )}

        {/* Coverage status */}
        <div className="card fade-up-3">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '12px' }}>
            <div>
              <div className="section-label" style={{ marginBottom: '4px' }}>Coverage Status</div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <span className="pill pill-green">Active</span>
                <span style={{ fontSize: '12px', color: 'var(--text-muted)' }}>Plan {user.riskTier}</span>
              </div>
            </div>
            <div style={{ textAlign: 'right' }}>
              <div className="mono" style={{ fontSize: '22px', fontWeight: '500', color: 'var(--highlight)' }}>₹{user.weeklyPremium}</div>
              <div style={{ fontSize: '11px', color: 'var(--text-muted)' }}>per week</div>
            </div>
          </div>
          <div className="divider" />
          <div style={{ display: 'flex', justifyContent: 'space-between' }}>
            <div>
              <div style={{ fontSize: '11px', color: 'var(--text-muted)', marginBottom: '3px' }}>Next Deduction</div>
              <div className="mono" style={{ fontSize: '13px', color: 'var(--text-secondary)' }}>{nextPremiumDate}</div>
            </div>
            <div style={{ textAlign: 'right' }}>
              <div style={{ fontSize: '11px', color: 'var(--text-muted)', marginBottom: '3px' }}>Daily Baseline</div>
              <div className="mono" style={{ fontSize: '13px', color: 'var(--text-secondary)' }}>₹{user.baselineIncome}</div>
            </div>
          </div>
        </div>

        {/* Live conditions */}
        <div className="fade-up-4">
          <div className="section-label">Live Conditions · Chennai</div>
          <div className="grid-3">
            {Object.values(LIVE_CONDITIONS).map(c => (
              <ConditionCard key={c.label} {...c} />
            ))}
          </div>
        </div>

        {/* Active claim */}
        <div className="card fade-up-5">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px' }}>
            <div>
              <div className="section-label" style={{ marginBottom: '2px' }}>Active Claim</div>
              <div className="mono" style={{ fontSize: '15px', fontWeight: '500', color: 'var(--text-primary)' }}>CLM-005</div>
            </div>
            <span className="pill pill-amber">Evaluating</span>
          </div>

          {/* Income comparison */}
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px', marginBottom: '12px' }}>
            <div className="card-inset">
              <div style={{ fontSize: '11px', color: 'var(--text-muted)', marginBottom: '4px' }}>Expected</div>
              <div className="mono" style={{ fontSize: '20px', fontWeight: '500', color: 'var(--green)' }}>₹520</div>
            </div>
            <div className="card-inset">
              <div style={{ fontSize: '11px', color: 'var(--text-muted)', marginBottom: '4px' }}>Actual</div>
              <div className="mono" style={{ fontSize: '20px', fontWeight: '500', color: 'var(--red)' }}>₹140</div>
            </div>
          </div>

          <ImpactBar value={impact.drop} animate={barAnimate} />

          <div className="divider" />

          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <div>
              <div style={{ fontSize: '11px', color: 'var(--text-muted)', marginBottom: '2px' }}>Classification</div>
              <span className="pill pill-red" style={{ fontSize: '12px' }}>{impact.classification}</span>
            </div>
            <div style={{ textAlign: 'right' }}>
              <div style={{ fontSize: '11px', color: 'var(--text-muted)', marginBottom: '2px' }}>Est. Payout</div>
              <div className="mono" style={{ fontSize: '20px', fontWeight: '600', color: 'var(--highlight)' }}>₹{impact.payout}</div>
            </div>
          </div>
        </div>

        {/* Stats row */}
        <div className="card fade-up-6">
          <div className="section-label" style={{ marginBottom: '12px' }}>This Period</div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '4px' }}>
            {[
              { label: 'Earned\nthis week', value: '₹2,840', color: 'var(--text-primary)' },
              { label: 'Disruption\ndays', value: '4', color: 'var(--amber)' },
              { label: 'Total\npayouts', value: '₹1,150', color: 'var(--highlight)' },
            ].map(s => (
              <div key={s.label} style={{ textAlign: 'center', padding: '6px 4px' }}>
                <div className="mono" style={{ fontSize: '18px', fontWeight: '600', color: s.color, marginBottom: '4px' }}>{s.value}</div>
                <div style={{ fontSize: '10px', color: 'var(--text-muted)', lineHeight: '1.3', whiteSpace: 'pre-line', fontWeight: '500' }}>{s.label}</div>
              </div>
            ))}
          </div>
        </div>

      </div>
    </div>
  );
}
