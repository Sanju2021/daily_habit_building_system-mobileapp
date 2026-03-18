// src/screens/LoginScreen.js

import React, { useState } from 'react';
import {
  View, Text, TextInput, TouchableOpacity,
  StyleSheet, KeyboardAvoidingView, Platform, StatusBar,
} from 'react-native';
import { THEME } from '../data/constants';

export default function LoginScreen({ onLogin }) {
  const [name, setName] = useState('');

  function handleLogin() {
    const trimmed = name.trim();
    if (!trimmed) return;
    onLogin(trimmed);
  }

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
    >
      <StatusBar barStyle="light-content" backgroundColor={THEME.bg} />

      <View style={styles.card}>
        {/* Emoji row */}
        <Text style={styles.emojis}>🎯 ✨ 🚀</Text>

        {/* Title */}
        <Text style={styles.title}>Daily Command</Text>
        <Text style={styles.subtitle}>
          Your personal system for building extraordinary habits
          and reaching ambitious goals — one block at a time.
        </Text>

        {/* Name input */}
        <Text style={styles.label}>WHAT'S YOUR NAME?</Text>
        <TextInput
          style={styles.input}
          placeholder="e.g. Sarah"
          placeholderTextColor={THEME.txt3}
          value={name}
          onChangeText={setName}
          onSubmitEditing={handleLogin}
          returnKeyType="done"
          autoFocus
          autoCapitalize="words"
        />

        {/* Button */}
        <TouchableOpacity
          style={[styles.btn, !name.trim() && styles.btnDisabled]}
          onPress={handleLogin}
          activeOpacity={0.8}
        >
          <Text style={styles.btnText}>Let's Build 🔥</Text>
        </TouchableOpacity>
      </View>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: THEME.bg,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 24,
  },
  card: {
    width: '100%',
    maxWidth: 400,
    backgroundColor: THEME.s1,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: THEME.bd2,
    padding: 32,
    alignItems: 'center',
  },
  emojis: {
    fontSize: 36,
    letterSpacing: 6,
    marginBottom: 20,
  },
  title: {
    fontWeight: '800',
    fontSize: 28,
    color: THEME.acc,
    marginBottom: 10,
    letterSpacing: -0.5,
  },
  subtitle: {
    fontSize: 13,
    color: THEME.txt2,
    textAlign: 'center',
    lineHeight: 20,
    marginBottom: 28,
  },
  label: {
    fontSize: 9,
    color: THEME.txt3,
    letterSpacing: 1.5,
    fontWeight: '700',
    alignSelf: 'flex-start',
    marginBottom: 6,
  },
  input: {
    width: '100%',
    backgroundColor: THEME.s2,
    borderWidth: 1,
    borderColor: THEME.bd2,
    borderRadius: 10,
    color: THEME.txt,
    fontSize: 16,
    padding: 14,
    marginBottom: 18,
  },
  btn: {
    width: '100%',
    backgroundColor: THEME.acc,
    borderRadius: 10,
    padding: 14,
    alignItems: 'center',
  },
  btnDisabled: {
    opacity: 0.4,
  },
  btnText: {
    color: '#000',
    fontWeight: '700',
    fontSize: 15,
  },
});
