// src/utils/storage.js
// Handles saving and loading all app data using AsyncStorage

import AsyncStorage from '@react-native-async-storage/async-storage';

const KEY = 'daily_command_v1';

// Default empty state
export const DEFAULT_STATE = {
  name: '',
  goals: [],
  days: {},
  reminders: [],
  nid: 1,
  rid: 1,
};

// Save the full state object
export async function saveState(state) {
  try {
    await AsyncStorage.setItem(KEY, JSON.stringify(state));
  } catch (e) {
    console.warn('Failed to save state:', e);
  }
}

// Load the full state object
export async function loadState() {
  try {
    const raw = await AsyncStorage.getItem(KEY);
    if (raw) return { ...DEFAULT_STATE, ...JSON.parse(raw) };
  } catch (e) {
    console.warn('Failed to load state:', e);
  }
  return { ...DEFAULT_STATE };
}

// Get today's date string YYYY-MM-DD
export function todayStr() {
  return new Date().toISOString().split('T')[0];
}

// Get or create a day object for a given date string
export function getOrCreateDay(state, dateStr, slots) {
  if (!state.days[dateStr]) {
    return {
      ...state,
      days: {
        ...state.days,
        [dateStr]: {
          blocks: slots.map((_, i) => ({
            index: i,
            task: '',
            category: '',
            done: false,
            reminder: null,
          })),
          notes: '',
        },
      },
    };
  }
  return state;
}

// Format a date string for display
export function formatDate(dateStr) {
  const [y, m, d] = dateStr.split('-');
  return new Date(y, m - 1, d).toLocaleDateString('en-GB', {
    weekday: 'long', day: 'numeric', month: 'long', year: 'numeric',
  });
}

// Shift a date string by N days
export function shiftDate(dateStr, days) {
  const [y, m, d] = dateStr.split('-').map(Number);
  const dt = new Date(y, m - 1, d);
  dt.setDate(dt.getDate() + days);
  return dt.toISOString().split('T')[0];
}

// Calculate current streak (consecutive days with at least one completed block)
export function calcStreak(days) {
  let count = 0;
  const dt = new Date();
  for (let i = 0; i < 365; i++) {
    const s = dt.toISOString().split('T')[0];
    const day = days[s];
    if (day && day.blocks.some(b => b.done)) {
      count++;
      dt.setDate(dt.getDate() - 1);
    } else if (i === 0) {
      dt.setDate(dt.getDate() - 1);
    } else break;
  }
  return count;
}
