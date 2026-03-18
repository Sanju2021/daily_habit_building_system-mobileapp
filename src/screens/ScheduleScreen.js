// src/screens/ScheduleScreen.js

import React, { useState, useContext } from 'react';
import {
  View, Text, FlatList, TextInput, TouchableOpacity,
  StyleSheet, StatusBar, Modal,
} from 'react-native';
import { AppContext } from '../../App';
import { THEME, TIME_SLOTS, CATEGORIES } from '../data/constants';
import { formatDate, shiftDate, todayStr, getOrCreateDay } from '../utils/storage';

export default function ScheduleScreen() {
  const { state, setState, saveAll } = useContext(AppContext);
  const [showCatModal, setShowCatModal] = useState(false);
  const [editingBlock, setEditingBlock] = useState(null); // index

  const dateStr = state.currentDate || todayStr();
  const isToday = dateStr === todayStr();

  // Ensure day exists
  const freshState = getOrCreateDay(state, dateStr, TIME_SLOTS);
  const day = freshState.days[dateStr];
  const blocks = day.blocks;

  function changeDate(n) {
    const nd = shiftDate(dateStr, n);
    const ns = getOrCreateDay({ ...state, currentDate: nd }, nd, TIME_SLOTS);
    setState(ns);
    saveAll(ns);
  }

  function updateBlock(index, field, value) {
    const newBlocks = blocks.map((b, i) =>
      i === index ? { ...b, [field]: value } : b
    );
    const newState = {
      ...state,
      days: {
        ...state.days,
        [dateStr]: { ...day, blocks: newBlocks },
      },
    };
    setState(newState);
    saveAll(newState);
  }

  function toggleDone(index) {
    updateBlock(index, 'done', !blocks[index].done);
  }

  const now = new Date();
  const doneCount = blocks.filter(b => b.done).length;

  function greeting() {
    const h = now.getHours();
    if (h < 12) return `Good morning ☀️, ${state.name}!`;
    if (h < 17) return `Good afternoon 🌤️, ${state.name}!`;
    return `Good evening 🌙, ${state.name}!`;
  }

  function renderBlock({ item: block, index }) {
    const slot = TIME_SLOTS[index];
    const isHour = slot.min === 0;
    const isCurrent = isToday &&
      now.getHours() === slot.hour &&
      (slot.min === 0 ? now.getMinutes() < 30 : now.getMinutes() >= 30);
    const cat = block.category ? CATEGORIES[block.category] : null;

    return (
      <View style={[
        styles.row,
        block.done && styles.rowDone,
        isCurrent && styles.rowCurrent,
      ]}>
        {/* Time */}
        <View style={[
          styles.timeCol,
          cat && { borderLeftColor: cat.color, borderLeftWidth: 2 },
        ]}>
          <Text style={[
            styles.timeText,
            isHour && styles.timeHour,
            isCurrent && styles.timeCurrent,
          ]}>
            {slot.label}
          </Text>
        </View>

        {/* Task input */}
        <TextInput
          style={[styles.taskInput, block.done && styles.taskDone]}
          placeholder="—"
          placeholderTextColor={THEME.txt3}
          value={block.task}
          onChangeText={v => updateBlock(index, 'task', v)}
          returnKeyType="done"
        />

        {/* Category dot */}
        <TouchableOpacity
          style={[styles.catDot, cat && { backgroundColor: cat.bg, borderColor: cat.color }]}
          onPress={() => { setEditingBlock(index); setShowCatModal(true); }}
        >
          <Text style={{ fontSize: 10 }}>{cat ? cat.emoji : '+'}</Text>
        </TouchableOpacity>

        {/* Done checkbox */}
        <TouchableOpacity
          style={[styles.checkbox, block.done && styles.checkboxDone]}
          onPress={() => toggleDone(index)}
        >
          {block.done && <Text style={styles.checkmark}>✓</Text>}
        </TouchableOpacity>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor={THEME.bg} />

      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.greeting}>{greeting()}</Text>
        <View style={styles.dateRow}>
          <TouchableOpacity onPress={() => changeDate(-1)} style={styles.dateBtn}>
            <Text style={styles.dateBtnTxt}>‹</Text>
          </TouchableOpacity>
          <Text style={styles.dateText}>{formatDate(dateStr)}</Text>
          <TouchableOpacity onPress={() => changeDate(1)} style={styles.dateBtn}>
            <Text style={styles.dateBtnTxt}>›</Text>
          </TouchableOpacity>
        </View>
        {/* Progress bar */}
        <View style={styles.progWrap}>
          <View style={[styles.progFill, { width: `${Math.round(doneCount / 32 * 100)}%` }]} />
        </View>
        <Text style={styles.progLabel}>{doneCount} / 32 blocks completed</Text>
      </View>

      {/* Column headers */}
      <View style={styles.colHeaders}>
        <Text style={[styles.colHd, { width: 72 }]}>TIME</Text>
        <Text style={[styles.colHd, { flex: 1 }]}>TASK</Text>
        <Text style={[styles.colHd, { width: 34 }]}>CAT</Text>
        <Text style={[styles.colHd, { width: 34, textAlign: 'center' }]}>✓</Text>
      </View>

      {/* Blocks list */}
      <FlatList
        data={blocks}
        keyExtractor={(_, i) => String(i)}
        renderItem={renderBlock}
        showsVerticalScrollIndicator={false}
        style={styles.list}
      />

      {/* Category picker modal */}
      <Modal visible={showCatModal} transparent animationType="slide">
        <TouchableOpacity
          style={styles.modalBg}
          activeOpacity={1}
          onPress={() => setShowCatModal(false)}
        >
          <View style={styles.catSheet}>
            <Text style={styles.catSheetTitle}>Choose Category</Text>
            {[{ key: '', label: 'None', emoji: '✕', color: THEME.txt3, bg: THEME.s2 },
              ...Object.entries(CATEGORIES).map(([k, v]) => ({ key: k, label: v.label, emoji: v.emoji, color: v.color, bg: v.bg }))
            ].map(item => (
              <TouchableOpacity
                key={item.key}
                style={[styles.catOption, { backgroundColor: item.bg, borderColor: item.color }]}
                onPress={() => {
                  if (editingBlock !== null) updateBlock(editingBlock, 'category', item.key);
                  setShowCatModal(false);
                }}
              >
                <Text style={styles.catOptionEmoji}>{item.emoji}</Text>
                <Text style={[styles.catOptionLabel, { color: item.color }]}>{item.label}</Text>
              </TouchableOpacity>
            ))}
          </View>
        </TouchableOpacity>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: THEME.bg },
  header: { padding: 16, borderBottomWidth: 1, borderBottomColor: THEME.bd, backgroundColor: THEME.s1 },
  greeting: { fontSize: 13, color: THEME.txt2, marginBottom: 8, fontWeight: '500' },
  dateRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', marginBottom: 10 },
  dateBtn: { padding: 8 },
  dateBtnTxt: { color: THEME.acc, fontSize: 22, fontWeight: '300' },
  dateText: { fontSize: 13, color: THEME.txt, fontWeight: '600', flex: 1, textAlign: 'center' },
  progWrap: { height: 4, backgroundColor: THEME.bd, borderRadius: 4, overflow: 'hidden', marginBottom: 4 },
  progFill: { height: '100%', backgroundColor: THEME.acc, borderRadius: 4 },
  progLabel: { fontSize: 10, color: THEME.txt3, textAlign: 'right', fontFamily: 'monospace' },
  colHeaders: { flexDirection: 'row', paddingHorizontal: 12, paddingVertical: 6, backgroundColor: THEME.s1, borderBottomWidth: 1, borderBottomColor: THEME.bd },
  colHd: { fontSize: 8, color: THEME.txt3, fontWeight: '700', letterSpacing: 1.2 },
  list: { flex: 1 },
  row: { flexDirection: 'row', alignItems: 'center', paddingVertical: 4, paddingHorizontal: 12, borderBottomWidth: 1, borderBottomColor: 'rgba(26,37,64,0.5)' },
  rowDone: { opacity: 0.45 },
  rowCurrent: { backgroundColor: 'rgba(34,211,238,0.04)' },
  timeCol: { width: 72, paddingLeft: 6, paddingRight: 4 },
  timeText: { fontSize: 10, color: THEME.txt2, fontFamily: 'monospace' },
  timeHour: { color: THEME.acc, fontWeight: '700' },
  timeCurrent: { color: THEME.acc },
  taskInput: { flex: 1, color: THEME.txt, fontSize: 12, padding: 4, paddingVertical: 6 },
  taskDone: { textDecorationLine: 'line-through', color: THEME.txt3 },
  catDot: { width: 26, height: 26, borderRadius: 6, alignItems: 'center', justifyContent: 'center', borderWidth: 1, borderColor: THEME.bd2, marginHorizontal: 4 },
  checkbox: { width: 20, height: 20, borderRadius: 4, borderWidth: 1.5, borderColor: THEME.bd2, alignItems: 'center', justifyContent: 'center' },
  checkboxDone: { backgroundColor: THEME.done, borderColor: THEME.done },
  checkmark: { color: '#fff', fontSize: 11, fontWeight: '700' },
  modalBg: { flex: 1, backgroundColor: 'rgba(0,0,0,0.7)', justifyContent: 'flex-end' },
  catSheet: { backgroundColor: THEME.s1, borderTopLeftRadius: 20, borderTopRightRadius: 20, padding: 20, paddingBottom: 36 },
  catSheetTitle: { color: THEME.txt2, fontSize: 11, letterSpacing: 1.5, fontWeight: '700', marginBottom: 16, textAlign: 'center' },
  catOption: { flexDirection: 'row', alignItems: 'center', padding: 12, borderRadius: 10, marginBottom: 8, borderWidth: 1 },
  catOptionEmoji: { fontSize: 18, marginRight: 12 },
  catOptionLabel: { fontSize: 14, fontWeight: '600' },
});
