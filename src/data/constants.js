// src/data/constants.js
// All colours, category info, time slots, and shared config

export const THEME = {
  bg:       '#04080f',
  s1:       '#080e1c',
  s2:       '#0c1424',
  s3:       '#10192e',
  bd:       '#1a2540',
  bd2:      '#233060',
  txt:      '#e2e8f8',
  txt2:     '#8899bb',
  txt3:     '#3d4e70',
  acc:      '#22d3ee',
  acc2:     'rgba(34,211,238,0.12)',
  acc3:     'rgba(34,211,238,0.25)',
  done:     '#10b981',
  warn:     '#f59e0b',
  danger:   '#ef4444',
  short:    '#34d399',
  medium:   '#fb923c',
  long:     '#f87171',
};

export const CATEGORIES = {
  health:    { label: 'Health',    emoji: '💚', color: '#34d399', bg: 'rgba(52,211,153,0.1)' },
  family:    { label: 'Family',    emoji: '💗', color: '#f472b6', bg: 'rgba(244,114,182,0.1)' },
  finance:   { label: 'Finance',   emoji: '💛', color: '#fbbf24', bg: 'rgba(251,191,36,0.1)' },
  career:    { label: 'Career',    emoji: '💙', color: '#60a5fa', bg: 'rgba(96,165,250,0.1)' },
  knowledge: { label: 'Knowledge', emoji: '💜', color: '#a78bfa', bg: 'rgba(167,139,250,0.1)' },
  personal:  { label: 'Personal',  emoji: '🧡', color: '#fb923c', bg: 'rgba(251,146,60,0.1)' },
};

// Generate 32 half-hour time slots from 5:00 AM to 9:00 PM
export const TIME_SLOTS = (() => {
  const slots = [];
  let h = 5, m = 0;
  for (let i = 0; i < 32; i++) {
    const period = h < 12 ? 'AM' : 'PM';
    const h12 = h > 12 ? h - 12 : h === 0 ? 12 : h;
    slots.push({
      label: `${h12}:${m === 0 ? '00' : m} ${period}`,
      hour: h,
      min: m,
    });
    m += 30;
    if (m >= 60) { m = 0; h++; }
  }
  return slots;
})();
