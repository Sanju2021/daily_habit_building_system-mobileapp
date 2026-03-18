// App.js — Main entry point for Daily Command Mobile

import React, { useState, useEffect, createContext, useContext } from 'react';
import { View, Text, ActivityIndicator, StyleSheet } from 'react-native';
import { NavigationContainer } from '@react-navigation/native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { Ionicons } from '@expo/vector-icons';
import { StatusBar } from 'expo-status-bar';
import { GestureHandlerRootView } from 'react-native-gesture-handler';

import LoginScreen from './src/screens/LoginScreen';
import ScheduleScreen from './src/screens/ScheduleScreen';
import GoalsScreen from './src/screens/GoalsScreen';
import OverviewScreen from './src/screens/OverviewScreen';

import { loadState, saveState, todayStr } from './src/utils/storage';
import { THEME } from './src/data/constants';

// ── Global app context (shared state across all screens)
export const AppContext = createContext(null);

const Tab = createBottomTabNavigator();

export default function App() {
  const [state, setState] = useState(null);
  const [loading, setLoading] = useState(true);

  // Load persisted state on startup
  useEffect(() => {
    loadState().then(s => {
      setState({ ...s, currentDate: s.currentDate || todayStr() });
      setLoading(false);
    });
  }, []);

  // Save whenever state changes
  async function saveAll(newState) {
    await saveState(newState);
  }

  // Handle login
  function handleLogin(name) {
    const ns = { ...state, name };
    setState(ns);
    saveAll(ns);
  }

  if (loading) {
    return (
      <View style={styles.loading}>
        <ActivityIndicator color={THEME.acc} size="large" />
        <Text style={styles.loadingTxt}>Loading Daily Command…</Text>
      </View>
    );
  }

  // Show login screen until name is set
  if (!state?.name) {
    return (
      <AppContext.Provider value={{ state, setState, saveAll }}>
        <StatusBar style="light" />
        <LoginScreen onLogin={handleLogin} />
      </AppContext.Provider>
    );
  }

  // Main app with bottom tab navigation
  return (
    <AppContext.Provider value={{ state, setState, saveAll }}>
      <GestureHandlerRootView style={{ flex: 1 }}>
        <StatusBar style="light" />
        <NavigationContainer
          theme={{
            colors: {
              background: THEME.bg,
              card: THEME.s1,
              text: THEME.txt,
              border: THEME.bd,
              primary: THEME.acc,
              notification: THEME.acc,
            },
          }}
        >
          <Tab.Navigator
            screenOptions={({ route }) => ({
              headerStyle: { backgroundColor: THEME.s1, borderBottomWidth: 1, borderBottomColor: THEME.bd, elevation: 0, shadowOpacity: 0 },
              headerTitleStyle: { color: THEME.txt, fontWeight: '700', fontSize: 16 },
              tabBarStyle: { backgroundColor: THEME.s1, borderTopColor: THEME.bd, borderTopWidth: 1, height: 60, paddingBottom: 8 },
              tabBarActiveTintColor: THEME.acc,
              tabBarInactiveTintColor: THEME.txt3,
              tabBarLabelStyle: { fontSize: 10, fontWeight: '600' },
              tabBarIcon: ({ color, size, focused }) => {
                const icons = {
                  Schedule: focused ? 'time' : 'time-outline',
                  Goals:    focused ? 'trophy' : 'trophy-outline',
                  Overview: focused ? 'bar-chart' : 'bar-chart-outline',
                };
                return <Ionicons name={icons[route.name]} size={size} color={color} />;
              },
            })}
          >
            <Tab.Screen
              name="Schedule"
              component={ScheduleScreen}
              options={{ title: '⏱️ Schedule', tabBarLabel: 'Schedule' }}
            />
            <Tab.Screen
              name="Goals"
              component={GoalsScreen}
              options={{ title: '🎯 Goals', tabBarLabel: 'Goals' }}
            />
            <Tab.Screen
              name="Overview"
              component={OverviewScreen}
              options={{ title: '📊 Overview', tabBarLabel: 'Overview' }}
            />
          </Tab.Navigator>
        </NavigationContainer>
      </GestureHandlerRootView>
    </AppContext.Provider>
  );
}

const styles = StyleSheet.create({
  loading: {
    flex: 1,
    backgroundColor: THEME.bg,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 16,
  },
  loadingTxt: {
    color: THEME.txt2,
    fontSize: 14,
  },
});
