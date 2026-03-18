// src/screens/GoalsScreen.js

import React, { useState, useContext } from 'react';
import {
  View, Text, FlatList, TouchableOpacity, TextInput,
  StyleSheet, Modal, ScrollView, Alert,
} from 'react-native';
import { AppContext } from '../../App';
import { THEME, CATEGORIES } from '../data/constants';
import { HABIT_SCIENCE } from '../data/science';
import { getRandomQuote } from '../data/quotes';
import { todayStr } from '../utils/storage';

const TYPES = [
  { key: 'short',  label: '⚡ Short',  color: THEME.short },
  { key: 'medium', label: '🌱 Medium', color: THEME.medium },
  { key: 'long',   label: '🏆 Long',   color: THEME.long },
];

export default function GoalsScreen() {
  const { state, setState, saveAll } = useContext(AppContext);
  const [filterCat, setFilterCat] = useState('all');
  const [filterType, setFilterType] = useState('all');
  const [showModal, setShowModal] = useState(false);
  const [editId, setEditId] = useState(null);
  const [expanded, setExpanded] = useState({});

  // Form state
  const [form, setForm] = useState({ title: '', type: 'short', category: 'health', target: '', unit: '', current: '0', due: '' });

  const goals = state.goals.filter(g => {
    if (filterCat !== 'all' && g.category !== filterCat) return false;
    if (filterType !== 'all' && g.type !== filterType) return false;
    return true;
  });

  function openAdd() {
    setEditId(null);
    setForm({ title: '', type: 'short', category: 'health', target: '', unit: '', current: '0', due: '' });
    setShowModal(true);
  }

  function openEdit(goal) {
    setEditId(goal.id);
    setForm({ title: goal.title, type: goal.type, category: goal.category, target: String(goal.target || ''), unit: goal.unit || '', current: String(goal.current || 0), due: goal.due || '' });
    setShowModal(true);
  }

  function saveGoal() {
    if (!form.title.trim()) { Alert.alert('Please enter a goal title'); return; }
    const data = { title: form.title.trim(), type: form.type, category: form.category, target: Number(form.target) || 0, unit: form.unit, current: Number(form.current) || 0, due: form.due };
    let newGoals;
    if (editId !== null) {
      newGoals = state.goals.map(g => g.id === editId ? { ...g, ...data } : g);
    } else {
      newGoals = [...state.goals, { ...data, id: state.nid, done: false, consist: {}, created: todayStr() }];
    }
    const ns = { ...state, goals: newGoals, nid: editId !== null ? state.nid : state.nid + 1 };
    setState(ns); saveAll(ns); setShowModal(false);
  }

  function deleteGoal(id) {
    Alert.alert('Delete Goal', 'Are you sure?', [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Delete', style: 'destructive', onPress: () => {
        const ns = { ...state, goals: state.goals.filter(g => g.id !== id) };
        setState(ns); saveAll(ns);
      }},
    ]);
  }

  function toggleDone(id) {
    const ns = { ...state, goals: state.goals.map(g => g.id === id ? { ...g, done: !g.done } : g) };
    setState(ns); saveAll(ns);
  }

  function markToday(id) {
    const today = todayStr();
    const ns = {
      ...state,
      goals: state.goals.map(g => {
        if (g.id !== id) return g;
        const wasMarked = g.consist?.[today];
        return { ...g, consist: { ...g.consist, [today]: !wasMarked }, current: wasMarked ? Math.max(0, (g.current || 0) - 1) : (g.current || 0) + 1 };
      }),
    };
    setState(ns); saveAll(ns);
  }

  function updateProgress(id, val) {
    const ns = { ...state, goals: state.goals.map(g => g.id === id ? { ...g, current: Number(val) || 0 } : g) };
    setState(ns); saveAll(ns);
  }

  function renderGoal({ item: goal }) {
    const cat = CATEGORIES[goal.category] || CATEGORIES.personal;
    const pct = goal.target > 0 ? Math.min(100, Math.round(goal.current / goal.target * 100)) : 0;
    const typeColor = TYPES.find(t => t.key === goal.type)?.color || THEME.txt2;
    const isExp = !!expanded[goal.id];
    const tips = HABIT_SCIENCE[goal.category] || [];
    const q = getRandomQuote(goal.category);
    const todayMarked = goal.consist?.[todayStr()];

    return (
      <View style={[styles.card, isExp && styles.cardExpanded]}>
        {/* Card header */}
        <TouchableOpacity style={styles.cardHead} onPress={() => setExpanded(e => ({ ...e, [goal.id]: !e[goal.id] }))}>
          {/* Done toggle */}
          <TouchableOpacity
            style={[styles.gcheck, goal.done && styles.gcheckDone]}
            onPress={() => toggleDone(goal.id)}
          >
            {goal.done && <Text style={{ color: '#fff', fontSize: 10 }}>✓</Text>}
          </TouchableOpacity>

          <View style={{ flex: 1, marginLeft: 10 }}>
            {/* Badges */}
            <View style={styles.badges}>
              <View style={[styles.typeBadge, { borderColor: typeColor }]}>
                <Text style={[styles.typeBadgeTxt, { color: typeColor }]}>
                  {TYPES.find(t => t.key === goal.type)?.label}
                </Text>
              </View>
              <View style={[styles.catBadge, { backgroundColor: cat.bg, borderColor: cat.color }]}>
                <Text style={[styles.catBadgeTxt, { color: cat.color }]}>{cat.emoji} {cat.label}</Text>
              </View>
            </View>
            {/* Title */}
            <Text style={[styles.gTitle, goal.done && styles.gTitleDone]}>{goal.title}</Text>
            {/* Progress */}
            <View style={styles.progWrap}>
              <View style={[styles.progFill, { width: `${pct}%`, backgroundColor: cat.color }]} />
            </View>
            <View style={styles.progRow}>
              <Text style={styles.progTxt}>{goal.current} / {goal.target || '—'} {goal.unit}</Text>
              <Text style={[styles.progPct, { color: cat.color }]}>{pct}%</Text>
            </View>
          </View>

          <Text style={styles.arrow}>{isExp ? '▲' : '▼'}</Text>
        </TouchableOpacity>

        {/* Expanded body */}
        {isExp && (
          <View style={styles.cardBody}>
            {/* Progress update */}
            <Text style={styles.secLabel}>💡 UPDATE PROGRESS</Text>
            <View style={styles.progUpdateRow}>
              <TextInput
                style={styles.progInput}
                keyboardType="numeric"
                value={String(goal.current)}
                onChangeText={v => updateProgress(goal.id, v)}
              />
              <Text style={styles.progUnitTxt}>{goal.unit || 'units'} towards {goal.target || '?'}</Text>
            </View>

            {/* Mark today */}
            <TouchableOpacity
              style={[styles.markBtn, todayMarked && styles.markBtnDone]}
              onPress={() => markToday(goal.id)}
            >
              <Text style={[styles.markBtnTxt, todayMarked && { color: THEME.done }]}>
                {todayMarked ? '✅ Marked Today' : '+ Mark Today Done'}
              </Text>
            </TouchableOpacity>

            {/* Habit science */}
            <Text style={styles.secLabel}>🧪 HABIT SCIENCE</Text>
            {tips.map((tip, i) => (
              <View key={i} style={styles.tipRow}>
                <Text style={styles.tipIcon}>{tip.icon}</Text>
                <View style={{ flex: 1 }}>
                  <Text style={styles.tipTitle}>{tip.title}</Text>
                  <Text style={styles.tipTxt}>{tip.tip}</Text>
                </View>
              </View>
            ))}

            {/* Quote */}
            <Text style={styles.secLabel}>✨ MOTIVATION</Text>
            <View style={[styles.quoteBox, { borderLeftColor: cat.color }]}>
              <Text style={styles.quoteTxt}>"{q.q}"</Text>
              <Text style={styles.quoteAuth}>— {q.a}</Text>
            </View>

            {/* Actions */}
            <View style={styles.actions}>
              <TouchableOpacity style={styles.actBtn} onPress={() => openEdit(goal)}>
                <Text style={styles.actBtnTxt}>✏️ Edit</Text>
              </TouchableOpacity>
              <TouchableOpacity style={[styles.actBtn, styles.actBtnDanger]} onPress={() => deleteGoal(goal.id)}>
                <Text style={[styles.actBtnTxt, { color: THEME.danger }]}>🗑️ Delete</Text>
              </TouchableOpacity>
            </View>
          </View>
        )}
      </View>
    );
  }

  return (
    <View style={styles.container}>
      {/* Filter bar */}
      <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.filterBar}>
        {[{ key: 'all', label: 'All' }, ...Object.entries(CATEGORIES).map(([k, v]) => ({ key: k, label: `${v.emoji} ${v.label}` }))].map(f => (
          <TouchableOpacity key={f.key} style={[styles.ftab, filterCat === f.key && styles.ftabOn]} onPress={() => setFilterCat(f.key)}>
            <Text style={[styles.ftabTxt, filterCat === f.key && styles.ftabTxtOn]}>{f.label}</Text>
          </TouchableOpacity>
        ))}
      </ScrollView>

      <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.filterBar}>
        {[{ key: 'all', label: 'All Types' }, ...TYPES.map(t => ({ key: t.key, label: t.label }))].map(f => (
          <TouchableOpacity key={f.key} style={[styles.ftab, filterType === f.key && styles.ftabOn]} onPress={() => setFilterType(f.key)}>
            <Text style={[styles.ftabTxt, filterType === f.key && styles.ftabTxtOn]}>{f.label}</Text>
          </TouchableOpacity>
        ))}
      </ScrollView>

      {/* Goals list */}
      <FlatList
        data={goals}
        keyExtractor={g => String(g.id)}
        renderItem={renderGoal}
        contentContainerStyle={{ padding: 10, paddingBottom: 100 }}
        ListEmptyComponent={
          <View style={styles.empty}>
            <Text style={styles.emptyIcon}>🎯</Text>
            <Text style={styles.emptyTxt}>No goals yet.{'\n'}Tap + to add your first goal.</Text>
          </View>
        }
        showsVerticalScrollIndicator={false}
      />

      {/* FAB */}
      <TouchableOpacity style={styles.fab} onPress={openAdd} activeOpacity={0.85}>
        <Text style={styles.fabTxt}>＋</Text>
      </TouchableOpacity>

      {/* Goal form modal */}
      <Modal visible={showModal} animationType="slide" transparent>
        <View style={styles.modalBg}>
          <View style={styles.modalCard}>
            <View style={styles.modalHead}>
              <Text style={styles.modalTitle}>{editId !== null ? '✏️ Edit Goal' : '✨ New Goal'}</Text>
              <TouchableOpacity onPress={() => setShowModal(false)}><Text style={styles.modalClose}>✕</Text></TouchableOpacity>
            </View>
            <ScrollView showsVerticalScrollIndicator={false}>
              <Text style={styles.fLabel}>GOAL TITLE *</Text>
              <TextInput style={styles.fInput} placeholder="e.g. Run 5km every morning 🏃" placeholderTextColor={THEME.txt3} value={form.title} onChangeText={v => setForm(f => ({ ...f, title: v }))} />

              <Text style={styles.fLabel}>TYPE</Text>
              <View style={styles.segRow}>
                {TYPES.map(t => (
                  <TouchableOpacity key={t.key} style={[styles.seg, form.type === t.key && { backgroundColor: t.color + '22', borderColor: t.color }]} onPress={() => setForm(f => ({ ...f, type: t.key }))}>
                    <Text style={[styles.segTxt, form.type === t.key && { color: t.color }]}>{t.label}</Text>
                  </TouchableOpacity>
                ))}
              </View>

              <Text style={styles.fLabel}>CATEGORY</Text>
              <View style={styles.catGrid}>
                {Object.entries(CATEGORIES).map(([k, v]) => (
                  <TouchableOpacity key={k} style={[styles.catChip, form.category === k && { backgroundColor: v.bg, borderColor: v.color }]} onPress={() => setForm(f => ({ ...f, category: k }))}>
                    <Text style={[styles.catChipTxt, form.category === k && { color: v.color }]}>{v.emoji} {v.label}</Text>
                  </TouchableOpacity>
                ))}
              </View>

              <View style={styles.twoCol}>
                <View style={styles.twoColItem}>
                  <Text style={styles.fLabel}>TARGET</Text>
                  <TextInput style={styles.fInput} keyboardType="numeric" placeholder="e.g. 30" placeholderTextColor={THEME.txt3} value={form.target} onChangeText={v => setForm(f => ({ ...f, target: v }))} />
                </View>
                <View style={styles.twoColItem}>
                  <Text style={styles.fLabel}>UNIT</Text>
                  <TextInput style={styles.fInput} placeholder="days / kg…" placeholderTextColor={THEME.txt3} value={form.unit} onChangeText={v => setForm(f => ({ ...f, unit: v }))} />
                </View>
              </View>

              <Text style={styles.fLabel}>CURRENT PROGRESS</Text>
              <TextInput style={styles.fInput} keyboardType="numeric" placeholder="0" placeholderTextColor={THEME.txt3} value={form.current} onChangeText={v => setForm(f => ({ ...f, current: v }))} />

              <View style={styles.modalBtns}>
                <TouchableOpacity style={styles.savBtn} onPress={saveGoal}>
                  <Text style={styles.savBtnTxt}>Save Goal</Text>
                </TouchableOpacity>
                <TouchableOpacity style={styles.canBtn} onPress={() => setShowModal(false)}>
                  <Text style={styles.canBtnTxt}>Cancel</Text>
                </TouchableOpacity>
              </View>
            </ScrollView>
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: THEME.bg },
  filterBar: { backgroundColor: THEME.s1, borderBottomWidth: 1, borderBottomColor: THEME.bd, maxHeight: 46, paddingVertical: 6, paddingHorizontal: 10 },
  ftab: { paddingHorizontal: 12, paddingVertical: 5, borderRadius: 20, borderWidth: 1, borderColor: THEME.bd2, marginRight: 6 },
  ftabOn: { backgroundColor: THEME.acc2, borderColor: THEME.acc },
  ftabTxt: { fontSize: 11, color: THEME.txt3 },
  ftabTxtOn: { color: THEME.acc, fontWeight: '600' },
  card: { backgroundColor: THEME.s1, borderRadius: 12, borderWidth: 1, borderColor: THEME.bd, marginBottom: 8, overflow: 'hidden' },
  cardExpanded: { borderColor: THEME.bd2 },
  cardHead: { flexDirection: 'row', alignItems: 'flex-start', padding: 12 },
  gcheck: { width: 20, height: 20, borderRadius: 5, borderWidth: 1.5, borderColor: THEME.bd2, alignItems: 'center', justifyContent: 'center', marginTop: 2 },
  gcheckDone: { backgroundColor: THEME.done, borderColor: THEME.done },
  badges: { flexDirection: 'row', gap: 5, marginBottom: 5, flexWrap: 'wrap' },
  typeBadge: { borderWidth: 1, borderRadius: 4, paddingHorizontal: 6, paddingVertical: 2 },
  typeBadgeTxt: { fontSize: 9, fontWeight: '700', letterSpacing: 0.5 },
  catBadge: { borderWidth: 1, borderRadius: 10, paddingHorizontal: 7, paddingVertical: 2 },
  catBadgeTxt: { fontSize: 9, fontWeight: '600' },
  gTitle: { fontSize: 13, fontWeight: '600', color: THEME.txt, marginBottom: 8, lineHeight: 18 },
  gTitleDone: { textDecorationLine: 'line-through', color: THEME.txt3 },
  progWrap: { height: 4, backgroundColor: THEME.bd, borderRadius: 3, overflow: 'hidden', marginBottom: 3 },
  progFill: { height: '100%', borderRadius: 3 },
  progRow: { flexDirection: 'row', justifyContent: 'space-between' },
  progTxt: { fontSize: 9, color: THEME.txt3, fontFamily: 'monospace' },
  progPct: { fontSize: 9, fontWeight: '700', fontFamily: 'monospace' },
  arrow: { color: THEME.txt3, fontSize: 10, marginTop: 4 },
  cardBody: { paddingHorizontal: 12, paddingBottom: 12, borderTopWidth: 1, borderTopColor: THEME.bd, paddingTop: 12 },
  secLabel: { fontSize: 8, color: THEME.txt3, letterSpacing: 1.5, fontWeight: '700', marginBottom: 8, marginTop: 4 },
  progUpdateRow: { flexDirection: 'row', alignItems: 'center', backgroundColor: THEME.s2, borderRadius: 8, borderWidth: 1, borderColor: THEME.bd, padding: 10, marginBottom: 10 },
  progInput: { color: THEME.acc, fontSize: 18, fontWeight: '700', fontFamily: 'monospace', width: 70 },
  progUnitTxt: { color: THEME.txt3, fontSize: 11, flex: 1 },
  markBtn: { backgroundColor: THEME.s2, borderWidth: 1, borderColor: THEME.bd2, borderRadius: 8, padding: 10, alignItems: 'center', marginBottom: 14 },
  markBtnDone: { backgroundColor: 'rgba(16,185,129,0.1)', borderColor: THEME.done },
  markBtnTxt: { color: THEME.acc, fontSize: 12, fontWeight: '600' },
  tipRow: { flexDirection: 'row', alignItems: 'flex-start', gap: 10, backgroundColor: THEME.s2, borderLeftWidth: 3, borderLeftColor: THEME.acc, borderRadius: 6, padding: 10, marginBottom: 6 },
  tipIcon: { fontSize: 14, marginTop: 1 },
  tipTitle: { fontSize: 11, fontWeight: '700', color: THEME.txt, marginBottom: 2 },
  tipTxt: { fontSize: 11, color: THEME.txt2, lineHeight: 17 },
  quoteBox: { borderLeftWidth: 3, borderRadius: 6, backgroundColor: THEME.s2, padding: 12, marginBottom: 14 },
  quoteTxt: { fontSize: 12, color: THEME.txt2, fontStyle: 'italic', lineHeight: 19, marginBottom: 5 },
  quoteAuth: { fontSize: 10, color: THEME.txt3 },
  actions: { flexDirection: 'row', gap: 8 },
  actBtn: { flex: 1, borderWidth: 1, borderColor: THEME.bd2, borderRadius: 8, padding: 8, alignItems: 'center' },
  actBtnDanger: { borderColor: 'rgba(239,68,68,0.3)' },
  actBtnTxt: { fontSize: 12, color: THEME.txt2, fontWeight: '500' },
  empty: { alignItems: 'center', padding: 40 },
  emptyIcon: { fontSize: 40, marginBottom: 12 },
  emptyTxt: { color: THEME.txt3, fontSize: 13, textAlign: 'center', lineHeight: 20 },
  fab: { position: 'absolute', bottom: 20, right: 20, width: 56, height: 56, borderRadius: 28, backgroundColor: THEME.acc, alignItems: 'center', justifyContent: 'center', elevation: 8, shadowColor: THEME.acc, shadowOpacity: 0.4, shadowRadius: 12, shadowOffset: { width: 0, height: 4 } },
  fabTxt: { fontSize: 28, color: '#000', fontWeight: '300', marginTop: -3 },
  modalBg: { flex: 1, backgroundColor: 'rgba(0,0,0,0.8)', justifyContent: 'flex-end' },
  modalCard: { backgroundColor: THEME.s1, borderTopLeftRadius: 20, borderTopRightRadius: 20, padding: 24, maxHeight: '90%', borderTopWidth: 1, borderColor: THEME.bd2 },
  modalHead: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 },
  modalTitle: { fontSize: 19, fontWeight: '700', color: THEME.txt },
  modalClose: { color: THEME.txt3, fontSize: 16, padding: 4 },
  fLabel: { fontSize: 9, color: THEME.txt3, letterSpacing: 1.2, fontWeight: '700', marginBottom: 6 },
  fInput: { backgroundColor: THEME.s2, borderWidth: 1, borderColor: THEME.bd2, borderRadius: 8, color: THEME.txt, fontSize: 14, padding: 11, marginBottom: 14 },
  segRow: { flexDirection: 'row', gap: 6, marginBottom: 14 },
  seg: { flex: 1, borderWidth: 1, borderColor: THEME.bd2, borderRadius: 8, padding: 8, alignItems: 'center' },
  segTxt: { fontSize: 11, color: THEME.txt3, fontWeight: '600' },
  catGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 6, marginBottom: 14 },
  catChip: { borderWidth: 1, borderColor: THEME.bd2, borderRadius: 20, paddingHorizontal: 10, paddingVertical: 6 },
  catChipTxt: { fontSize: 11, color: THEME.txt3, fontWeight: '600' },
  twoCol: { flexDirection: 'row', gap: 10 },
  twoColItem: { flex: 1 },
  modalBtns: { flexDirection: 'row', gap: 10, marginTop: 6, marginBottom: 20 },
  savBtn: { flex: 1, backgroundColor: THEME.acc, borderRadius: 10, padding: 13, alignItems: 'center' },
  savBtnTxt: { color: '#000', fontWeight: '700', fontSize: 14 },
  canBtn: { flex: 1, borderWidth: 1, borderColor: THEME.bd2, borderRadius: 10, padding: 13, alignItems: 'center' },
  canBtnTxt: { color: THEME.txt2, fontSize: 14 },
});
