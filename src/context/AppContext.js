import React, { createContext, useContext, useState } from 'react';

/* ─────────────────────────────────────────
   RISK CLASSIFICATION
   Mirrors: Random Forest Classifier logic
───────────────────────────────────────── */
export function classifyRisk(zone, dailyHours) {
  if (zone === 'Urban' && dailyHours >= 8) return 'High';
  if (zone === 'Urban' && dailyHours >= 4) return 'Medium';
  return 'Low';
}

export function premiumForRisk(riskTier) {
  if (riskTier === 'High') return 100;
  if (riskTier === 'Medium') return 50;
  return 20;
}

/* ─────────────────────────────────────────
   INCOME IMPACT SCORING
   Mirrors: Random Forest Regressor output
───────────────────────────────────────── */
export function computeImpact(baseline, actual) {
  const drop = ((baseline - actual) / baseline) * 100;
  let classification = 'Low Impact';
  let payout = 0;

  if (drop >= 75) {
    classification = 'High Impact';
    payout = (baseline - actual) * 0.80;
  } else if (drop >= 40) {
    classification = 'Medium Impact';
    payout = (baseline - actual) * (drop / 100);
  }
  // drop < 40 → Low Impact, payout = 0

  return { drop: parseFloat(drop.toFixed(1)), classification, payout: Math.round(payout) };
}

/* ─────────────────────────────────────────
   MOCK DATA
───────────────────────────────────────── */
export const MOCK_USER = {
  name: 'Rajan Kumar',
  id: 'GIG-2024-04821',
  city: 'Chennai',
  platform: 'Swiggy',
  zone: 'Urban',
  dailyHours: 10,
  riskTier: 'Medium',   // will be recomputed
  weeklyPremium: 50,
  baselineIncome: 520,
  upi: 'rajan****@oksbi',
  joinedDate: '12 Sep 2023',
};

export const TRIGGERS = [
  {
    id: 'rain',
    name: 'Heavy Rain',
    icon: '🌧',
    threshold: 'Rainfall > 55 mm/hr',
    source: 'IMD / OpenWeatherMap',
    minDuration: '2 hours',
    currentValue: '62 mm/hr',
    description: 'Active in your zone',
  },
  {
    id: 'heat',
    name: 'Extreme Heat',
    icon: '🌡',
    threshold: 'Temperature > 42°C',
    source: 'Weather API',
    minDuration: '3 hours',
    currentValue: '38°C',
    description: 'Monitoring',
  },
  {
    id: 'aqi',
    name: 'Air Pollution',
    icon: '💨',
    threshold: 'AQI > 300 (PM2.5)',
    source: 'CPCB / IQAir',
    minDuration: '2 hours',
    currentValue: 'AQI 187',
    description: 'Elevated levels',
  },
  {
    id: 'curfew',
    name: 'Curfew / Restriction',
    icon: '🚧',
    threshold: 'Authority order (binary)',
    source: 'News API + manual flag',
    minDuration: 'Any',
    currentValue: 'No order',
    description: 'No active orders',
  },
  {
    id: 'traffic',
    name: 'Traffic Disruption',
    icon: '🚦',
    threshold: 'Zone speed < 5 km/hr',
    source: 'Google Maps API',
    minDuration: '90 min',
    currentValue: '12 km/hr',
    description: 'Normal flow',
  },
];

export const ACTIVE_CLAIM = {
  id: 'CLM-005',
  trigger: 'Heavy Rain',
  triggerId: 'rain',
  timestamp: '18 Mar 2024, 14:32',
  expectedIncome: 520,
  actualIncome: 140,
  status: 'Evaluating',
  fraudChecks: [
    { label: 'GPS Zone Check', status: 'Passed' },
    { label: 'Sensor Continuity', status: 'Passed' },
    { label: 'Order Activity Match', status: 'Passed' },
    { label: 'Anomaly Detection', status: 'Pending' },
  ],
};

export const CLAIMS_HISTORY = [
  { id: 'CLM-001', date: '12 Mar 2024', trigger: 'Heavy Rain', expected: 520, actual: 130, status: 'Paid' },
  { id: 'CLM-002', date: '28 Feb 2024', trigger: 'Air Pollution', expected: 520, actual: 240, status: 'Paid' },
  { id: 'CLM-003', date: '14 Feb 2024', trigger: 'Traffic', expected: 520, actual: 380, status: 'No Payout' },
  { id: 'CLM-004', date: '02 Feb 2024', trigger: 'Heavy Rain', expected: 520, actual: 90, status: 'Paid' },
];

export const PREMIUM_HISTORY = [
  { date: '18 Mar 2024', amount: 50, status: 'Deducted' },
  { date: '11 Mar 2024', amount: 50, status: 'Deducted' },
  { date: '04 Mar 2024', amount: 50, status: 'Deducted' },
  { date: '26 Feb 2024', amount: 50, status: 'Deducted' },
];

export const LIVE_CONDITIONS = {
  weather: { label: 'Weather', value: '62 mm/hr', sub: 'Heavy Rain Active', severity: 'red' },
  aqi: { label: 'AQI', value: '187', sub: 'PM2.5 Elevated', severity: 'amber' },
  traffic: { label: 'Traffic', value: '12 km/hr', sub: 'Moderate Flow', severity: 'amber' },
};

/* ─────────────────────────────────────────
   CONTEXT
───────────────────────────────────────── */
const AppContext = createContext(null);

export function AppProvider({ children }) {
  const [user, setUser] = useState(null);
  const [activeTrigger, setActiveTrigger] = useState('rain'); // default: Chennai rain
  const [activeClaim] = useState(ACTIVE_CLAIM);

  function login(email, password) {
    if (email === 'rajan@demo.com' && password === 'rajan123') {
      const riskTier = classifyRisk(MOCK_USER.zone, MOCK_USER.dailyHours);
      const weeklyPremium = premiumForRisk(riskTier);
      setUser({ ...MOCK_USER, riskTier, weeklyPremium });
      return true;
    }
    return false;
  }

  function logout() {
    setUser(null);
    setActiveTrigger('rain');
  }

  function toggleTrigger(triggerId) {
    setActiveTrigger(prev => (prev === triggerId ? null : triggerId));
  }

  return (
    <AppContext.Provider value={{ user, login, logout, activeTrigger, toggleTrigger, activeClaim }}>
      {children}
    </AppContext.Provider>
  );
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used inside AppProvider');
  return ctx;
}
