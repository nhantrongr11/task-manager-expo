import React, { useMemo, useState } from 'react';
import {
  Alert,
  FlatList,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { COLORS, FOLDER_COLORS } from '../theme/colors';

export default function FoldersScreen({ navigation, appState, actions }) {
  const { todos, folders } = appState;
  const [name, setName] = useState('');
  const [color, setColor] = useState(FOLDER_COLORS[0]);
  const [saving, setSaving] = useState(false);

  const countsByFolder = useMemo(() => {
    const map = {};
    todos.forEach((t) => {
      if (!map[t.folderId]) {
        map[t.folderId] = { total: 0, open: 0 };
      }
      map[t.folderId].total += 1;
      if (!t.completed) map[t.folderId].open += 1;
    });
    return map;
  }, [todos]);

  const handleAddFolder = async () => {
    const clean = name.trim();
    if (!clean) {
      Alert.alert('Thiếu tên thư mục', 'Nhập tên thư mục trước khi tạo.');
      return;
    }
    setSaving(true);
    try {
      await actions.addFolder({ name: clean, color });
      setName('');
    } finally {
      setSaving(false);
    }
  };

  return (
    <View style={styles.container}>
      <View style={styles.createCard}>
        <Text style={styles.sectionTitle}>Tạo thư mục mới</Text>
        <View style={styles.inputRow}>
          <TextInput
            style={styles.input}
            placeholder="Ví dụ: Thi cuối kỳ, Thực tập..."
            placeholderTextColor={COLORS.textMuted}
            value={name}
            onChangeText={setName}
          />
          <TouchableOpacity
            style={[styles.addBtn, saving && { opacity: 0.7 }]}
            onPress={handleAddFolder}
            disabled={saving}
          >
            <Text style={styles.addBtnText}>Thêm</Text>
          </TouchableOpacity>
        </View>

        <View style={styles.colorRow}>
          {FOLDER_COLORS.map((c) => {
            const active = color === c;
            return (
              <TouchableOpacity
                key={c}
                style={[
                  styles.colorDot,
                  { backgroundColor: c },
                  active && styles.colorDotActive,
                ]}
                onPress={() => setColor(c)}
              >
                {active && <Ionicons name="checkmark" size={16} color="#FFFFFF" />}
              </TouchableOpacity>
            );
          })}
        </View>
      </View>

      <FlatList
        data={folders}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.listContent}
        ItemSeparatorComponent={() => <View style={{ height: 10 }} />}
        renderItem={({ item }) => {
          const stat = countsByFolder[item.id] || { total: 0, open: 0 };
          return (
            <TouchableOpacity
              style={styles.folderCard}
              activeOpacity={0.85}
              onPress={() => navigation.navigate('Tasks', { folderId: item.id })}
            >
              <View style={[styles.badgeIcon, { backgroundColor: `${item.color}20` }]}>
                <Ionicons name="folder" size={22} color={item.color} />
              </View>
              <View style={styles.folderInfo}>
                <Text style={styles.folderName}>{item.name}</Text>
                <Text style={styles.folderMeta}>
                  {stat.open} đang làm · {stat.total} tổng công việc
                </Text>
              </View>
              <Ionicons name="chevron-forward" size={20} color={COLORS.textMuted} />
            </TouchableOpacity>
          );
        }}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.background },
  createCard: {
    backgroundColor: COLORS.surface,
    margin: 14,
    marginBottom: 4,
    padding: 14,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: COLORS.border,
    gap: 10,
  },
  sectionTitle: { fontSize: 15, fontWeight: '700', color: COLORS.text },
  inputRow: { flexDirection: 'row', gap: 8 },
  input: {
    flex: 1,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 14,
    color: COLORS.text,
    backgroundColor: COLORS.background,
  },
  addBtn: {
    backgroundColor: COLORS.primary,
    paddingHorizontal: 16,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  addBtnText: { color: '#FFFFFF', fontWeight: '700', fontSize: 14 },
  colorRow: { flexDirection: 'row', gap: 10 },
  colorDot: {
    width: 30,
    height: 30,
    borderRadius: 999,
    alignItems: 'center',
    justifyContent: 'center',
  },
  colorDotActive: {
    borderWidth: 3,
    borderColor: COLORS.text,
  },
  listContent: { padding: 14, paddingBottom: 32 },
  folderCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.surface,
    padding: 14,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: COLORS.border,
    gap: 12,
  },
  badgeIcon: {
    width: 44,
    height: 44,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  folderInfo: { flex: 1, gap: 2 },
  folderName: { fontSize: 15, fontWeight: '700', color: COLORS.text },
  folderMeta: { fontSize: 13, color: COLORS.textMuted },
});
