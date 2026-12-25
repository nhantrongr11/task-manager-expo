import React, { useEffect, useMemo, useState } from 'react';
import {
  Alert,
  FlatList,
  KeyboardAvoidingView,
  Modal,
  Platform,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import FilterBar from '../components/FilterBar';
import TodoItemCard from '../components/TodoItemCard';
import { COLORS } from '../theme/colors';

const todayISO = () => new Date().toISOString().slice(0, 10);

export default function TasksScreen({ navigation, route, appState, actions }) {
  const { todos, folders } = appState;
  const [filter, setFilter] = useState('all');
  const [folderId, setFolderId] = useState(route?.params?.folderId || null);
  const [search, setSearch] = useState('');
  const [modalVisible, setModalVisible] = useState(false);

  const [title, setTitle] = useState('');
  const [note, setNote] = useState('');
  const [priority, setPriority] = useState('medium');
  const [dueDate, setDueDate] = useState(todayISO());
  const [selectedFolderId, setSelectedFolderId] = useState(folders[0]?.id || 'f-study');

  useEffect(() => {
    if (route?.params?.folderId) {
      setFolderId(route.params.folderId);
    }
  }, [route?.params?.folderId]);

  const folderMap = useMemo(() => {
    const map = {};
    folders.forEach((f) => {
      map[f.id] = f;
    });
    return map;
  }, [folders]);

  const filteredTodos = useMemo(() => {
    const today = todayISO();
    const q = search.trim().toLowerCase();

    return todos.filter((t) => {
      if (folderId && t.folderId !== folderId) return false;

      if (!folderId) {
        if (filter === 'today' && (t.completed || t.dueDate !== today)) return false;
        if (filter === 'overdue' && (t.completed || !t.dueDate || t.dueDate >= today)) return false;
        if (filter === 'high' && (t.completed || t.priority !== 'high')) return false;
        if (filter === 'done' && !t.completed) return false;
      }

      if (q) {
        const hay = `${t.title} ${t.note || ''}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [todos, filter, folderId, search]);

  const handleCreate = async () => {
    if (!title.trim()) {
      Alert.alert('Thiếu tiêu đề', 'Nhập tên công việc trước khi lưu.');
      return;
    }
    await actions.addTodo({
      title,
      note,
      priority,
      dueDate: dueDate.trim() || todayISO(),
      folderId: selectedFolderId || folders[0]?.id || 'f-study',
    });
    setTitle('');
    setNote('');
    setPriority('medium');
    setDueDate(todayISO());
    setModalVisible(false);
  };

  const confirmDelete = (item) => {
  if (Platform.OS === 'web') {
    const ok = window.confirm(`Xóa "${item.title}"?`);
    if (ok) actions.deleteTodo(item.id);
    return;
  }

  Alert.alert('Xóa công việc', `Xóa "${item.title}"?`, [
    { text: 'Hủy', style: 'cancel' },
    { text: 'Xóa', style: 'destructive', onPress: () => actions.deleteTodo(item.id) },
  ]);
};

  return (
    <View style={styles.container}>
      <View style={styles.searchBox}>
        <Ionicons name="search-outline" size={18} color={COLORS.textMuted} />
        <TextInput
          style={styles.searchInput}
          placeholder="Tìm công việc..."
          placeholderTextColor={COLORS.textMuted}
          value={search}
          onChangeText={setSearch}
        />
      </View>

      <FilterBar
        activeFilter={filter}
        onSelectFilter={setFilter}
        folders={folders}
        activeFolderId={folderId}
        onSelectFolder={setFolderId}
      />

      <FlatList
        data={filteredTodos}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.listContent}
        ItemSeparatorComponent={() => <View style={{ height: 10 }} />}
        renderItem={({ item }) => (
          <TodoItemCard
            item={item}
            folder={folderMap[item.folderId]}
            onToggle={() => actions.toggleTodo(item.id)}
            onPress={() => navigation.navigate('TaskDetail', { todoId: item.id })}
            onDelete={() => confirmDelete(item)}
          />
        )}
        ListEmptyComponent={
          <View style={styles.emptyBox}>
            <Ionicons name="clipboard-outline" size={44} color={COLORS.textMuted} />
            <Text style={styles.emptyText}>Không có công việc phù hợp bộ lọc.</Text>
          </View>
        }
      />

      <TouchableOpacity
        style={styles.fab}
        onPress={() => {
          setSelectedFolderId(folderId || folders[0]?.id || 'f-study');
          setModalVisible(true);
        }}
        activeOpacity={0.85}
      >
        <Ionicons name="add" size={28} color="#FFFFFF" />
      </TouchableOpacity>

      <Modal visible={modalVisible} animationType="slide" transparent>
        <KeyboardAvoidingView
          behavior={Platform.OS === 'ios' ? 'padding' : undefined}
          style={styles.modalBackdrop}
        >
          <View style={styles.modalCard}>
            <Text style={styles.modalTitle}>Thêm công việc mới</Text>

            <TextInput
              style={styles.input}
              placeholder="Tên công việc *"
              value={title}
              onChangeText={setTitle}
            />
            <TextInput
              style={[styles.input, styles.textArea]}
              placeholder="Ghi chú (tùy chọn)"
              value={note}
              onChangeText={setNote}
              multiline
            />
            <TextInput
              style={styles.input}
              placeholder="Hạn chót (YYYY-MM-DD)"
              value={dueDate}
              onChangeText={setDueDate}
            />

            <Text style={styles.label}>Mức ưu tiên</Text>
            <View style={styles.rowWrap}>
              {[
                { key: 'low', label: 'Thấp' },
                { key: 'medium', label: 'Vừa' },
                { key: 'high', label: 'Cao' },
              ].map((p) => (
                <TouchableOpacity
                  key={p.key}
                  style={[styles.optionBtn, priority === p.key && styles.optionBtnActive]}
                  onPress={() => setPriority(p.key)}
                >
                  <Text
                    style={[
                      styles.optionText,
                      priority === p.key && styles.optionTextActive,
                    ]}
                  >
                    {p.label}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>

            <Text style={styles.label}>Thư mục</Text>
            <View style={styles.rowWrap}>
              {folders.map((f) => (
                <TouchableOpacity
                  key={f.id}
                  style={[
                    styles.optionBtn,
                    selectedFolderId === f.id && {
                      backgroundColor: f.color,
                      borderColor: f.color,
                    },
                  ]}
                  onPress={() => setSelectedFolderId(f.id)}
                >
                  <Text
                    style={[
                      styles.optionText,
                      selectedFolderId === f.id && styles.optionTextActive,
                    ]}
                  >
                    {f.name}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>

            <View style={styles.modalActions}>
              <TouchableOpacity
                style={styles.cancelBtn}
                onPress={() => setModalVisible(false)}
              >
                <Text style={styles.cancelText}>Hủy</Text>
              </TouchableOpacity>
              <TouchableOpacity style={styles.saveBtn} onPress={handleCreate}>
                <Text style={styles.saveText}>Lưu</Text>
              </TouchableOpacity>
            </View>
          </View>
        </KeyboardAvoidingView>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.background },
  searchBox: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.surface,
    marginHorizontal: 14,
    marginTop: 10,
    marginBottom: 8,
    paddingHorizontal: 12,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: COLORS.border,
    gap: 8,
  },
  searchInput: { flex: 1, height: 42, color: COLORS.text, fontSize: 14 },
  listContent: { padding: 14, paddingBottom: 96 },
  emptyBox: { alignItems: 'center', marginTop: 70, gap: 10 },
  emptyText: { color: COLORS.textMuted, fontSize: 14 },
  fab: {
    position: 'absolute',
    right: 18,
    bottom: 20,
    width: 58,
    height: 58,
    borderRadius: 999,
    backgroundColor: COLORS.primary,
    alignItems: 'center',
    justifyContent: 'center',
    elevation: 4,
  },
  modalBackdrop: {
    flex: 1,
    backgroundColor: 'rgba(15, 23, 42, 0.45)',
    justifyContent: 'flex-end',
  },
  modalCard: {
    backgroundColor: COLORS.surface,
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    padding: 18,
    gap: 10,
  },
  modalTitle: { fontSize: 18, fontWeight: '700', color: COLORS.text },
  input: {
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 14,
    color: COLORS.text,
    backgroundColor: COLORS.background,
  },
  textArea: { height: 72, textAlignVertical: 'top' },
  label: { fontSize: 13, fontWeight: '600', color: COLORS.textMuted, marginTop: 2 },
  rowWrap: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  optionBtn: {
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 999,
    borderWidth: 1,
    borderColor: COLORS.border,
    backgroundColor: COLORS.background,
  },
  optionBtnActive: { backgroundColor: COLORS.primary, borderColor: COLORS.primary },
  optionText: { fontSize: 13, fontWeight: '600', color: COLORS.text },
  optionTextActive: { color: '#FFFFFF' },
  modalActions: { flexDirection: 'row', gap: 10, marginTop: 8 },
  cancelBtn: {
    flex: 1,
    paddingVertical: 12,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: COLORS.border,
    alignItems: 'center',
  },
  cancelText: { fontWeight: '600', color: COLORS.textMuted },
  saveBtn: {
    flex: 1,
    paddingVertical: 12,
    borderRadius: 12,
    backgroundColor: COLORS.primary,
    alignItems: 'center',
  },
  saveText: { fontWeight: '700', color: '#FFFFFF' },
});
