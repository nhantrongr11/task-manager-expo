import React from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { COLORS } from '../theme/colors';

const todayISO = () => new Date().toISOString().slice(0, 10);

function getPriorityMeta(priority, dueDate, completed) {
  const isOverdue = !completed && dueDate && dueDate < todayISO();
  if (isOverdue) {
    return { label: 'Quá hạn', color: COLORS.high, bg: COLORS.highSoft };
  }
  if (priority === 'high') {
    return { label: 'Cao', color: COLORS.high, bg: COLORS.highSoft };
  }
  if (priority === 'medium') {
    return { label: 'Vừa', color: COLORS.medium, bg: COLORS.mediumSoft };
  }
  return { label: 'Thấp', color: COLORS.low, bg: COLORS.primarySoft };
}

export default function TodoItemCard({ item, folder, onToggle, onPress, onDelete }) {
  const meta = getPriorityMeta(item.priority, item.dueDate, item.completed);
  const doneSubtasks = (item.subtasks || []).filter((s) => s.done).length;
  const totalSubtasks = (item.subtasks || []).length;

  return (
    <TouchableOpacity
      style={[styles.card, item.completed && styles.cardDone]}
      onPress={onPress}
      activeOpacity={0.85}
    >
      <TouchableOpacity
        style={[
          styles.checkbox,
          item.completed && { backgroundColor: COLORS.done, borderColor: COLORS.done },
        ]}
        onPress={onToggle}
        hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
      >
        {item.completed && <Ionicons name="checkmark" size={16} color="#FFFFFF" />}
      </TouchableOpacity>

      <View style={styles.body}>
        <Text
          style={[styles.title, item.completed && styles.titleDone]}
          numberOfLines={2}
        >
          {item.title}
        </Text>

        <View style={styles.metaRow}>
          <View style={[styles.badge, { backgroundColor: meta.bg }]}>
            <Text style={[styles.badgeText, { color: meta.color }]}>{meta.label}</Text>
          </View>

          {item.dueDate ? (
            <Text style={styles.metaText}>{item.dueDate}</Text>
          ) : null}

          {folder ? (
            <View style={styles.folderTag}>
              <View style={[styles.dot, { backgroundColor: folder.color }]} />
              <Text style={styles.metaText}>{folder.name}</Text>
            </View>
          ) : null}

          {item.reminderEnabled ? (
            <Ionicons name="notifications" size={13} color={COLORS.primary} />
          ) : null}

          {totalSubtasks > 0 ? (
            <Text style={styles.metaText}>
              {doneSubtasks}/{totalSubtasks}
            </Text>
          ) : null}
        </View>
      </View>

      <TouchableOpacity
        onPress={onDelete}
        hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
        style={styles.deleteBtn}
      >
        <Ionicons name="trash-outline" size={18} color={COLORS.textMuted} />
      </TouchableOpacity>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.surface,
    borderRadius: 14,
    padding: 14,
    borderWidth: 1,
    borderColor: COLORS.border,
    gap: 12,
  },
  cardDone: {
    opacity: 0.72,
    backgroundColor: COLORS.doneSoft,
    borderColor: '#BBF7D0',
  },
  checkbox: {
    width: 24,
    height: 24,
    borderRadius: 7,
    borderWidth: 2,
    borderColor: COLORS.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  body: {
    flex: 1,
    gap: 6,
  },
  title: {
    fontSize: 15,
    fontWeight: '600',
    color: COLORS.text,
  },
  titleDone: {
    textDecorationLine: 'line-through',
    color: COLORS.textMuted,
  },
  metaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: 6,
  },
  badge: {
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 6,
  },
  badgeText: {
    fontSize: 11,
    fontWeight: '700',
  },
  metaText: {
    fontSize: 12,
    color: COLORS.textMuted,
  },
  folderTag: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  dot: {
    width: 7,
    height: 7,
    borderRadius: 999,
  },
  deleteBtn: {
    padding: 4,
  },
});
