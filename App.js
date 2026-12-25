import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { ActivityIndicator, Platform, StatusBar, StyleSheet, View } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import AppNavigator from './src/navigation/AppNavigator';
import { COLORS } from './src/theme/colors';
import { loadAppData, resetSeedData, saveAppData } from './src/storage/todoStorage';
import { cancelTaskReminder, scheduleTaskReminder } from './src/services/notificationService';

const todayISO = () => new Date().toISOString().slice(0, 10);

function computeStreak(prevStats, todos) {
  const today = todayISO();
  const completedToday = todos.some((t) => t.completed && t.dueDate === today);
  if (!completedToday) return prevStats;

  if (prevStats.lastActiveDate === today) {
    return prevStats;
  }

  const yesterday = new Date();
  yesterday.setDate(yesterday.getDate() - 1);
  const yesterdayISO = yesterday.toISOString().slice(0, 10);

  return {
    streakCount:
      prevStats.lastActiveDate === yesterdayISO
        ? (prevStats.streakCount || 0) + 1
        : Math.max(prevStats.streakCount || 1, 1),
    lastActiveDate: today,
  };
}

export default function App() {
  const [todos, setTodos] = useState([]);
  const [folders, setFolders] = useState([]);
  const [stats, setStats] = useState({ streakCount: 0, lastActiveDate: todayISO() });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const data = await loadAppData();
        if (!active) return;
        setTodos(data.todos || []);
        setFolders(data.folders || []);
        setStats(data.stats || { streakCount: 0, lastActiveDate: todayISO() });
      } catch (err) {
        console.warn('Load app data failed:', err);
      } finally {
        if (active) setLoading(false);
      }
    })();
    return () => {
      active = false;
    };
  }, []);

  const persist = useCallback(async (nextTodos, nextFolders, nextStats) => {
    setTodos(nextTodos);
    setFolders(nextFolders);
    setStats(nextStats);
    try {
      await saveAppData({ todos: nextTodos, folders: nextFolders, stats: nextStats });
      return true;
    } catch (err) {
      console.warn('Save app data failed:', err);
      return false;
    }
  }, []);

  const actions = useMemo(
    () => ({
      addTodo: async (payload) => {
        const cleanTitle = (payload?.title || '').trim();
        if (!cleanTitle) return false;
        const newTodo = {
          id: `t-${Date.now()}`,
          title: cleanTitle,
          note: (payload.note || '').trim(),
          folderId: payload.folderId || folders[0]?.id || 'f-study',
          priority: payload.priority || 'medium',
          dueDate: payload.dueDate || todayISO(),
          reminderEnabled: false,
          notificationId: null,
          completed: false,
          subtasks: [],
          createdAt: Date.now(),
        };
        const nextTodos = [newTodo, ...todos];
        return persist(nextTodos, folders, stats);
      },

      updateTodo: async (id, patch) => {
        const nextTodos = todos.map((t) => (t.id === id ? { ...t, ...patch } : t));
        const nextStats = computeStreak(stats, nextTodos);
        return persist(nextTodos, folders, nextStats);
      },

      toggleTodo: async (id) => {
        const target = todos.find((t) => t.id === id);
        if (!target) return;
        if (!target.completed && target.notificationId && !String(target.notificationId).startsWith('web-')) {
          try {
            await cancelTaskReminder(target.notificationId);
          } catch (_) {}
        }
        const nextTodos = todos.map((t) =>
          t.id === id
            ? {
                ...t,
                completed: !t.completed,
                notificationId: !t.completed ? null : t.notificationId,
              }
            : t
        );
        const nextStats = computeStreak(stats, nextTodos);
        await persist(nextTodos, folders, nextStats);
      },

      deleteTodo: async (id) => {
        const target = todos.find((t) => t.id === id);
        if (target?.notificationId && !String(target.notificationId).startsWith('web-')) {
          try {
            await cancelTaskReminder(target.notificationId);
          } catch (_) {}
        }
        const nextTodos = todos.filter((t) => t.id !== id);
        await persist(nextTodos, folders, stats);
      },

      setReminder: async (id, triggerISO) => {
        const target = todos.find((t) => t.id === id);
        if (!target) return { ok: false, reason: 'not_found' };

        const triggerDate = new Date(triggerISO);
        if (Number.isNaN(triggerDate.getTime()) || triggerDate.getTime() <= Date.now()) {
          return { ok: false, reason: 'permission_or_past_time' };
        }

        if (target.notificationId && !String(target.notificationId).startsWith('web-')) {
          try {
            await cancelTaskReminder(target.notificationId);
          } catch (_) {}
        }

        let notifId = null;
        try {
          notifId = await scheduleTaskReminder(target.title, triggerISO);
        } catch (err) {
          console.warn('Schedule reminder failed:', err);
        }

        if (!notifId && Platform.OS !== 'web') {
          return { ok: false, reason: 'permission_or_past_time' };
        }

        const finalNotifId = notifId || `web-${Date.now()}`;
        const nextTodos = todos.map((t) =>
          t.id === id
            ? { ...t, reminderEnabled: true, notificationId: finalNotifId }
            : t
        );
        await persist(nextTodos, folders, stats);
        return { ok: true };
      },

      clearReminder: async (id) => {
        const target = todos.find((t) => t.id === id);
        if (target?.notificationId && !String(target.notificationId).startsWith('web-')) {
          try {
            await cancelTaskReminder(target.notificationId);
          } catch (_) {}
        }
        const nextTodos = todos.map((t) =>
          t.id === id ? { ...t, reminderEnabled: false, notificationId: null } : t
        );
        await persist(nextTodos, folders, stats);
      },

      addFolder: async ({ name, color }) => {
        const clean = (name || '').trim();
        if (!clean) return;
        const nextFolders = [
          ...folders,
          { id: `f-${Date.now()}`, name: clean, color: color || COLORS.primary },
        ];
        await persist(todos, nextFolders, stats);
      },

      resetDemoData: async () => {
        try {
          const fresh = await resetSeedData();
          setTodos(fresh.todos || []);
          setFolders(fresh.folders || []);
          setStats(fresh.stats || { streakCount: 0, lastActiveDate: todayISO() });
        } catch (err) {
          console.warn('Reset demo data failed:', err);
        }
      },
    }),
    [todos, folders, stats, persist]
  );

  if (loading) {
    return (
      <View style={styles.loader}>
        <ActivityIndicator size="large" color={COLORS.primary} />
      </View>
    );
  }

  return (
    <SafeAreaProvider>
      <StatusBar barStyle="dark-content" backgroundColor={COLORS.surface} />
      <AppNavigator appState={{ todos, folders, stats }} actions={actions} />
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  loader: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: COLORS.background,
  },
});
