import React, { useMemo } from 'react';
import {
  Alert,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { COLORS } from '../theme/colors';

const todayISO = () => new Date().toISOString().slice(0, 10);

export default function StatsScreen({ appState, actions }) {
  const { todos, folders, stats } = appState;

  const metrics = useMemo(() => {
    const today = todayISO();
    const total = todos.length;
    const completed = todos.filter((t) => t.completed).length;
    const overdue = todos.filter(
      (t) => !t.completed && t.dueDate && t.dueDate < today
    ).length;
    const dueToday = todos.filter(
      (t) => !t.completed && t.dueDate === today
    ).length;
    const rate = total > 0 ? Math.round((completed / total) * 100) : 0;

    const byPriority = {
      high: todos.filter((t) => !t.completed && t.priority === 'high').length,
      medium: todos.filter((t) => !t.completed && t.priority === 'medium').length,
      low: todos.filter((t) => !t.completed && t.priority === 'low').length,
    };

    const byFolder = folders.map((f) => {
      const items = todos.filter((t) => t.folderId === f.id);
      const done = items.filter((t) => t.completed).length;
      return { ...f, total: items.length, done };
    });

    return { total, completed, overdue, dueToday, rate, byPriority, byFolder };
  }, [todos, folders]);

  const handleReset = () => {
    Alert.alert(
      'Khôi phục dữ liệu mẫu',
      'Ghi đè toàn bộ công việc và thư mục hiện tại bằng bộ dữ liệu mẫu ban đầu?',
      [
        { text: 'Hủy', style: 'cancel' },
        {
          text: 'Khôi phục',
          style: 'destructive',
          onPress: () => actions.resetDemoData(),
        },
      ]
    );
  };

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <View style={styles.streakCard}>
        <View style={styles.streakIcon}>
          <Ionicons name="flame" size={28} color={COLORS.medium} />
        </View>
        <View style={{ flex: 1 }}>
          <Text style={styles.streakLabel}>Chuỗi duy trì hoàn thành</Text>
          <Text style={styles.streakValue}>{stats?.streakCount || 0} ngày</Text>
        </View>
        <Text style={styles.ratePill}>{metrics.rate}%</Text>
      </View>

      <View style={styles.grid}>
        <View style={styles.kpiCard}>
          <Text style={styles.kpiValue}>{metrics.total}</Text>
          <Text style={styles.kpiLabel}>Tổng việc</Text>
        </View>
        <View style={styles.kpiCard}>
          <Text style={[styles.kpiValue, { color: COLORS.done }]}>
            {metrics.completed}
          </Text>
          <Text style={styles.kpiLabel}>Đã xong</Text>
        </View>
        <View style={styles.kpiCard}>
          <Text style={[styles.kpiValue, { color: COLORS.medium }]}>
            {metrics.dueToday}
          </Text>
          <Text style={styles.kpiLabel}>Hôm nay</Text>
        </View>
        <View style={styles.kpiCard}>
          <Text style={[styles.kpiValue, { color: COLORS.high }]}>
            {metrics.overdue}
          </Text>
          <Text style={styles.kpiLabel}>Quá hạn</Text>
        </View>
      </View>

      <View style={styles.card}>
        <Text style={styles.sectionTitle}>Việc còn lại theo mức ưu tiên</Text>
        <View style={styles.barRow}>
          <Text style={styles.barLabel}>Cao</Text>
          <Text style={[styles.barCount, { color: COLORS.high }]}>
            {metrics.byPriority.high}
          </Text>
        </View>
        <View style={styles.barRow}>
          <Text style={styles.barLabel}>Vừa</Text>
          <Text style={[styles.barCount, { color: COLORS.medium }]}>
            {metrics.byPriority.medium}
          </Text>
        </View>
        <View style={styles.barRow}>
          <Text style={styles.barLabel}>Thấp</Text>
          <Text style={[styles.barCount, { color: COLORS.low }]}>
            {metrics.byPriority.low}
          </Text>
        </View>
      </View>

      <View style={styles.card}>
        <Text style={styles.sectionTitle}>Tiến độ theo thư mục</Text>
        {metrics.byFolder.map((f) => {
          const pct = f.total > 0 ? Math.round((f.done / f.total) * 100) : 0;
          return (
            <View key={f.id} style={styles.folderProgress}>
              <View style={styles.folderHeader}>
                <View style={styles.folderLeft}>
                  <View style={[styles.dot, { backgroundColor: f.color }]} />
                  <Text style={styles.folderName}>{f.name}</Text>
                </View>
                <Text style={styles.folderPct}>
                  {f.done}/{f.total} ({pct}%)
                </Text>
              </View>
              <View style={styles.track}>
                <View
                  style={[
                    styles.fill,
                    { width: `${pct}%`, backgroundColor: f.color },
                  ]}
                />
              </View>
            </View>
          );
        })}
      </View>

      <TouchableOpacity style={styles.resetBtn} onPress={handleReset}>
        <Ionicons name="refresh-outline" size={18} color={COLORS.high} />
        <Text style={styles.resetText}>Khôi phục dữ liệu mẫu</Text>
      </TouchableOpacity>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.background },
  content: { padding: 14, gap: 12, paddingBottom: 36 },
  streakCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.surface,
    padding: 16,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: COLORS.border,
    gap: 12,
  },
  streakIcon: {
    width: 48,
    height: 48,
    borderRadius: 14,
    backgroundColor: COLORS.mediumSoft,
    alignItems: 'center',
    justifyContent: 'center',
  },
  streakLabel: { fontSize: 13, color: COLORS.textMuted },
  streakValue: { fontSize: 22, fontWeight: '800', color: COLORS.text },
  ratePill: {
    backgroundColor: COLORS.doneSoft,
    color: COLORS.done,
    fontWeight: '800',
    fontSize: 15,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 999,
  },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
  kpiCard: {
    width: '48.5%',
    backgroundColor: COLORS.surface,
    padding: 14,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: COLORS.border,
    gap: 4,
  },
  kpiValue: { fontSize: 24, fontWeight: '800', color: COLORS.text },
  kpiLabel: { fontSize: 13, color: COLORS.textMuted },
  card: {
    backgroundColor: COLORS.surface,
    padding: 14,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: COLORS.border,
    gap: 10,
  },
  sectionTitle: { fontSize: 15, fontWeight: '700', color: COLORS.text },
  barRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  barLabel: { fontSize: 14, color: COLORS.text },
  barCount: { fontSize: 15, fontWeight: '700' },
  folderProgress: { gap: 6 },
  folderHeader: { flexDirection: 'row', justifyContent: 'space-between' },
  folderLeft: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  dot: { width: 9, height: 9, borderRadius: 999 },
  folderName: { fontSize: 14, fontWeight: '600', color: COLORS.text },
  folderPct: { fontSize: 13, color: COLORS.textMuted },
  track: {
    height: 8,
    borderRadius: 999,
    backgroundColor: COLORS.border,
    overflow: 'hidden',
  },
  fill: { height: '100%', borderRadius: 999 },
  resetBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    backgroundColor: COLORS.highSoft,
    borderWidth: 1,
    borderColor: '#FECACA',
    paddingVertical: 13,
    borderRadius: 12,
  },
  resetText: { color: COLORS.high, fontWeight: '700', fontSize: 14 },
});
