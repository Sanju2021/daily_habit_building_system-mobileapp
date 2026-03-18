// src/screens/OverviewScreen.js

import React, { useContext } from 'react';
import { View, Text, ScrollView, StyleSheet, TouchableOpacity } from 'react-native';
import { AppContext } from '../../App';
import { THEME, CATEGORIES } from '../data/constants';
import { getRandomQuote } from '../data/quotes';
import { todayStr, calcStreak } from '../utils/storage';

export default function OverviewScreen() {
  const { state } = useContext(AppContext);
  const today = todayStr();
  const day = state.days?.[today];
  const blocks = day?.blocks || [];
  const doneBlocks = blocks.filter(b => b.done).length;
  const rate = Math.round(doneBlocks / 32 * 100);
  const streak = calcStreak(state.days || {});
  const activeGoals = state.goals.filter(g => !g.done);
  const doneGoals = state.goals.filter(g => g.done);

  // Quote from first active goal's category, or default
  const topCat = activeGoals[0]?.category || 'all';
  const quote = getRandomQuote(topCat);
  const catInfo = CATEGORIES[topCat];

  // Weekly bar data
  const weekData = [];
  for (let i = 6; i >= 0; i--) {
    const dt = new Date(); dt.setDate(dt.getDate() - i);
    const ds = dt.toISOString().split('T')[0];
    const d = state.days?.[ds];
    const p = d ? Math.round(d.blocks.filter(b => b.done).length / 32 * 100) : 0;
    weekData.push({ label: dt.toLocaleDateString('en-GB', { weekday: 'short' }), pct: p, isToday: ds === today });
  }

  const maxBar = 80;

  return (
    <ScrollView style={styles.container} contentContainerStyle={{ padding: 16, paddingBottom: 60 }}>
      {/* Greeting */}
      <Text style={styles.userName}>👋 {state.name}</Text>

      {/* Stat cards */}
      <View style={styles.statsGrid}>
        <View style={[styles.statCard, { borderColor: THEME.acc }]}>
          <Text style={styles.statEmoji}>✅</Text>
          <Text style={styles.statVal}>{doneBlocks}</Text>
          <Text style={styles.statLbl}>blocks today</Text>
        </View>
        <View style={[styles.statCard, { borderColor: '#818cf8' }]}>
          <Text style={styles.statEmoji}>📊</Text>
          <Text style={[styles.statVal, { color: '#818cf8' }]}>{rate}%</Text>
          <Text style={styles.statLbl}>completion</Text>
        </View>
        <View style={[styles.statCard, { borderColor: THEME.warn }]}>
          <Text style={styles.statEmoji}>🔥</Text>
          <Text style={[styles.statVal, { color: THEME.warn }]}>{streak}</Text>
          <Text style={styles.statLbl}>day streak</Text>
        </View>
        <View style={[styles.statCard, { borderColor: THEME.done }]}>
          <Text style={styles.statEmoji}>🏆</Text>
          <Text style={[styles.statVal, { color: THEME.done }]}>{doneGoals.length}</Text>
          <Text style={styles.statLbl}>achieved</Text>
        </View>
      </View>

      {/* Motivation quote */}
      <View style={styles.section}>
        <Text style={styles.secTitle}>✨ Daily Inspiration</Text>
        <View style={[styles.quoteCard, catInfo && { borderLeftColor: catInfo.color }]}>
          {catInfo && (
            <View style={[styles.quoteCatBadge, { backgroundColor: catInfo.bg, borderColor: catInfo.color }]}>
              <Text style={[styles.quoteCatTxt, { color: catInfo.color }]}>{catInfo.emoji} {catInfo.label}</Text>
            </View>
          )}
          <Text style={styles.quoteText}>"{quote.q}"</Text>
          <Text style={styles.quoteAuth}>— {quote.a}</Text>
        </View>
      </View>

      {/* Weekly activity */}
      <View style={styles.section}>
        <Text style={styles.secTitle}>📈 Weekly Activity</Text>
        <View style={styles.weekBar}>
          {weekData.map((d, i) => (
            <View key={i} style={styles.weekCol}>
              <Text style={[styles.weekPct, d.isToday && { color: THEME.acc }]}>{d.pct}%</Text>
              <View style={styles.weekBarSlot}>
                <View style={[
                  styles.weekBarFill,
                  { height: Math.max(3, d.pct / 100 * maxBar), backgroundColor: d.isToday ? THEME.acc : THEME.bd2, opacity: d.pct > 0 ? 1 : 0.3 },
                ]} />
              </View>
              <Text style={[styles.weekLabel, d.isToday && { color: THEME.acc }]}>{d.label}</Text>
            </View>
          ))}
        </View>
      </View>

      {/* Goals by category */}
      <View style={styles.section}>
        <Text style={styles.secTitle}>🎯 Goals by Category</Text>
        {Object.entries(CATEGORIES).map(([k, cat]) => {
          const gs = activeGoals.filter(g => g.category === k);
          if (!gs.length) return null;
          const avg = Math.round(gs.reduce((s, g) => s + (g.target > 0 ? g.current / g.target * 100 : 0), 0) / gs.length);
          return (
            <View key={k} style={styles.catRow}>
              <Text style={styles.catRowEmoji}>{cat.emoji}</Text>
              <View style={{ flex: 1 }}>
                <View style={styles.catRowTop}>
                  <Text style={[styles.catRowName, { color: cat.color }]}>{cat.label}</Text>
                  <Text style={styles.catRowMeta}>{avg}% · {gs.length} goal{gs.length !== 1 ? 's' : ''}</Text>
                </View>
                <View style={styles.catProgWrap}>
                  <View style={[styles.catProgFill, { width: `${avg}%`, backgroundColor: cat.color }]} />
                </View>
              </View>
            </View>
          );
        })}
        {activeGoals.length === 0 && <Text style={styles.emptyTxt}>No active goals yet 🎯</Text>}
      </View>

      {/* Active goals summary */}
      <View style={styles.section}>
        <Text style={styles.secTitle}>📋 Active Goals ({activeGoals.length})</Text>
        {activeGoals.slice(0, 5).map(g => {
          const cat = CATEGORIES[g.category] || CATEGORIES.personal;
          const pct = g.target > 0 ? Math.min(100, Math.round(g.current / g.target * 100)) : 0;
          return (
            <View key={g.id} style={styles.miniGoal}>
              <Text style={styles.miniGoalEmoji}>{cat.emoji}</Text>
              <View style={{ flex: 1 }}>
                <Text style={styles.miniGoalTitle} numberOfLines={1}>{g.title}</Text>
                <View style={styles.miniProgWrap}>
                  <View style={[styles.miniProgFill, { width: `${pct}%`, backgroundColor: cat.color }]} />
                </View>
              </View>
              <Text style={[styles.miniPct, { color: cat.color }]}>{pct}%</Text>
            </View>
          );
        })}
        {activeGoals.length > 5 && <Text style={styles.moreTxt}>+{activeGoals.length - 5} more in Goals tab</Text>}
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: THEME.bg },
  userName: { fontSize: 18, fontWeight: '700', color: THEME.txt, marginBottom: 16 },
  statsGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginBottom: 20 },
  statCard: { flex: 1, minWidth: '45%', backgroundColor: THEME.s1, borderRadius: 12, borderWidth: 1, padding: 14, alignItems: 'center' },
  statEmoji: { fontSize: 20, marginBottom: 4 },
  statVal: { fontSize: 26, fontWeight: '700', color: THEME.acc, fontFamily: 'monospace' },
  statLbl: { fontSize: 10, color: THEME.txt3, marginTop: 2 },
  section: { marginBottom: 22 },
  secTitle: { fontSize: 13, fontWeight: '700', color: THEME.txt2, marginBottom: 10, letterSpacing: 0.3 },
  quoteCard: { backgroundColor: THEME.s1, borderRadius: 12, borderLeftWidth: 3, borderLeftColor: THEME.acc, borderWidth: 1, borderColor: THEME.bd, padding: 14 },
  quoteCatBadge: { alignSelf: 'flex-start', borderWidth: 1, borderRadius: 10, paddingHorizontal: 8, paddingVertical: 3, marginBottom: 8 },
  quoteCatTxt: { fontSize: 10, fontWeight: '600' },
  quoteText: { fontSize: 13, color: THEME.txt, fontStyle: 'italic', lineHeight: 20, marginBottom: 6 },
  quoteAuth: { fontSize: 10, color: THEME.txt3 },
  weekBar: { flexDirection: 'row', justifyContent: 'space-between', backgroundColor: THEME.s1, borderRadius: 12, padding: 14, borderWidth: 1, borderColor: THEME.bd },
  weekCol: { alignItems: 'center', flex: 1 },
  weekBarSlot: { height: 80, justifyContent: 'flex-end', width: '80%' },
  weekBarFill: { width: '100%', borderRadius: 3, minHeight: 3 },
  weekLabel: { fontSize: 8, color: THEME.txt3, marginTop: 4, fontFamily: 'monospace' },
  weekPct: { fontSize: 8, color: THEME.txt3, fontFamily: 'monospace', marginBottom: 2 },
  catRow: { flexDirection: 'row', alignItems: 'center', marginBottom: 10 },
  catRowEmoji: { fontSize: 16, marginRight: 10, width: 24 },
  catRowTop: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 4 },
  catRowName: { fontSize: 11, fontWeight: '600' },
  catRowMeta: { fontSize: 9, color: THEME.txt3, fontFamily: 'monospace' },
  catProgWrap: { height: 4, backgroundColor: THEME.bd, borderRadius: 3, overflow: 'hidden' },
  catProgFill: { height: '100%', borderRadius: 3 },
  miniGoal: { flexDirection: 'row', alignItems: 'center', gap: 10, backgroundColor: THEME.s1, borderRadius: 10, padding: 10, marginBottom: 6, borderWidth: 1, borderColor: THEME.bd },
  miniGoalEmoji: { fontSize: 16 },
  miniGoalTitle: { fontSize: 12, color: THEME.txt, fontWeight: '500', marginBottom: 4 },
  miniProgWrap: { height: 3, backgroundColor: THEME.bd, borderRadius: 3, overflow: 'hidden' },
  miniProgFill: { height: '100%', borderRadius: 3 },
  miniPct: { fontSize: 11, fontWeight: '700', fontFamily: 'monospace' },
  emptyTxt: { color: THEME.txt3, fontSize: 12, textAlign: 'center', padding: 20 },
  moreTxt: { color: THEME.txt3, fontSize: 11, textAlign: 'center', marginTop: 6 },
});
