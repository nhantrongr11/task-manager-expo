import React, { useEffect, useMemo, useState } from 'react';
import {
    Alert,
    ScrollView,
    Platform,
    StyleSheet,
    Text,
    TextInput,
    TouchableOpacity,
    View,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { COLORS } from '../theme/colors';

export default function TaskDetailScreen({ navigation, route, appState, actions }) {
    const { todoId } = route.params || {};
    const { todos, folders } = appState;

    const todo = useMemo(() => todos.find((t) => t.id === todoId), [todos, todoId]);

    const [title, setTitle] = useState('');
    const [note, setNote] = useState('');
    const [dueDate, setDueDate] = useState('');
    const [priority, setPriority] = useState('medium');
    const [folderId, setFolderId] = useState(folders[0]?.id || 'f-study');
    const [subtasks, setSubtasks] = useState([]);
    const [newSubtask, setNewSubtask] = useState('');
    const [reminderTime, setReminderTime] = useState('20:00');
    const [saving, setSaving] = useState(false);

    useEffect(() => {
        if (!todo) return;
        setTitle(todo.title || '');
        setNote(todo.note || '');
        setDueDate(todo.dueDate || '');
        setPriority(todo.priority || 'medium');
        setFolderId(todo.folderId || folders[0]?.id || 'f-study');
        setSubtasks(todo.subtasks || []);
    }, [todo, folders]);

    if (!todo) {
        return (
            <View style={styles.missingBox}>
                <Text style={styles.missingText}>Không tìm thấy công việc này.</Text>
                <TouchableOpacity style={styles.primaryBtn} onPress={() => navigation.goBack()}>
                    <Text style={styles.primaryBtnText}>Quay lại</Text>
                </TouchableOpacity>
            </View>
        );
    }

    const handleSave = async () => {
        if (!title.trim()) {
            if (Platform.OS === 'web') window.alert('Tên công việc không được để trống.');
            else Alert.alert('Thiếu tiêu đề', 'Tên công việc không được để trống.');
            return;
        }
        setSaving(true);
        try {
            await actions.updateTodo(todo.id, {
                title: title.trim(),
                note: note.trim(),
                dueDate: dueDate.trim(),
                priority,
                folderId,
                subtasks,
            });
            if (Platform.OS === 'web') window.alert('Cập nhật công việc thành công.');
            else Alert.alert('Đã lưu', 'Cập nhật công việc thành công.');
        } finally {
            setSaving(false);
        }
    };


    const handleAddSubtask = () => {
        const clean = newSubtask.trim();
        if (!clean) return;
        setSubtasks((prev) => [...prev, { id: `s-${Date.now()}`, title: clean, done: false }]);
        setNewSubtask('');
    };

    const handleToggleSubtask = (subId) => {
        setSubtasks((prev) =>
            prev.map((s) => (s.id === subId ? { ...s, done: !s.done } : s))
        );
    };

    const handleRemoveSubtask = (subId) => {
        setSubtasks((prev) => prev.filter((s) => s.id !== subId));
    };

    const handleEnableReminder = async () => {
        const datePart = (dueDate || '').trim();
        const timePart = (reminderTime || '').trim();
        const triggerISO = `${datePart}T${timePart.length === 5 ? `${timePart}:00` : timePart}`;
        const res = await actions.setReminder(todo.id, triggerISO);
        if (!res?.ok) {
            Alert.alert(
                'Chưa đặt được nhắc hẹn',
                'Kiểm tra lại quyền thông báo hoặc chọn ngày/giờ ở tương lai (VD: YYYY-MM-DD và 20:00).'
            );
            return;
        }
        Alert.alert('Đã bật nhắc hẹn', `Sẽ nhắc vào ${datePart} lúc ${timePart}.`);
    };

    const handleClearReminder = async () => {
        await actions.clearReminder(todo.id);
        Alert.alert('Đã tắt nhắc hẹn');
    };

    const handleDelete = async () => {
        if (Platform.OS === 'web') {
            const ok = window.confirm(`Xóa "${todo.title}"?`);
            if (ok) {
                await actions.deleteTodo(todo.id);
                navigation.goBack();
            }
            return;
        }

        Alert.alert('Xóa công việc', `Xóa "${todo.title}"?`, [
            { text: 'Hủy', style: 'cancel' },
            {
                text: 'Xóa',
                style: 'destructive',
                onPress: async () => {
                    await actions.deleteTodo(todo.id);
                    navigation.goBack();
                },
            },
        ]);
    };


    return (
        <ScrollView style={styles.container} contentContainerStyle={styles.content}>
            <TouchableOpacity
                style={[styles.statusBanner, todo.completed && styles.statusBannerDone]}
                onPress={() => actions.toggleTodo(todo.id)}
            >
                <Ionicons
                    name={todo.completed ? 'checkmark-circle' : 'ellipse-outline'}
                    size={22}
                    color={todo.completed ? COLORS.done : COLORS.primary}
                />
                <Text style={styles.statusText}>
                    {todo.completed ? 'Đã hoàn thành (nhấn để mở lại)' : 'Đang thực hiện (nhấn để hoàn thành)'}
                </Text>
            </TouchableOpacity>

            <View style={styles.card}>
                <Text style={styles.label}>Tiêu đề</Text>
                <TextInput style={styles.input} value={title} onChangeText={setTitle} />

                <Text style={styles.label}>Ghi chú</Text>
                <TextInput
                    style={[styles.input, styles.textArea]}
                    value={note}
                    onChangeText={setNote}
                    multiline
                    placeholder="Thêm ghi chú chi tiết..."
                />

                <Text style={styles.label}>Hạn chót (YYYY-MM-DD)</Text>
                <TextInput style={styles.input} value={dueDate} onChangeText={setDueDate} />

                <Text style={styles.label}>Mức ưu tiên</Text>
                <View style={styles.rowWrap}>
                    {[
                        { key: 'low', label: 'Thấp' },
                        { key: 'medium', label: 'Vừa' },
                        { key: 'high', label: 'Cao' },
                    ].map((p) => (
                        <TouchableOpacity
                            key={p.key}
                            style={[styles.chip, priority === p.key && styles.chipActive]}
                            onPress={() => setPriority(p.key)}
                        >
                            <Text style={[styles.chipText, priority === p.key && styles.chipTextActive]}>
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
                                styles.chip,
                                folderId === f.id && { backgroundColor: f.color, borderColor: f.color },
                            ]}
                            onPress={() => setFolderId(f.id)}
                        >
                            <Text style={[styles.chipText, folderId === f.id && styles.chipTextActive]}>
                                {f.name}
                            </Text>
                        </TouchableOpacity>
                    ))}
                </View>
            </View>

            <View style={styles.card}>
                <Text style={styles.sectionTitle}>Checklist công việc con</Text>
                {subtasks.map((s) => (
                    <View key={s.id} style={styles.subRow}>
                        <TouchableOpacity
                            style={styles.subToggle}
                            onPress={() => handleToggleSubtask(s.id)}
                        >
                            <Ionicons
                                name={s.done ? 'checkbox' : 'square-outline'}
                                size={20}
                                color={s.done ? COLORS.done : COLORS.textMuted}
                            />
                            <Text style={[styles.subText, s.done && styles.subTextDone]}>{s.title}</Text>
                        </TouchableOpacity>
                        <TouchableOpacity onPress={() => handleRemoveSubtask(s.id)}>
                            <Ionicons name="close" size={18} color={COLORS.textMuted} />
                        </TouchableOpacity>
                    </View>
                ))}

                <View style={styles.addSubRow}>
                    <TextInput
                        style={[styles.input, { flex: 1 }]}
                        placeholder="Thêm bước nhỏ..."
                        value={newSubtask}
                        onChangeText={setNewSubtask}
                    />
                    <TouchableOpacity style={styles.smallBtn} onPress={handleAddSubtask}>
                        <Text style={styles.smallBtnText}>Thêm</Text>
                    </TouchableOpacity>
                </View>
            </View>

            <View style={styles.card}>
                <Text style={styles.sectionTitle}>Nhắc hẹn (expo-notifications)</Text>
                <Text style={styles.helper}>
                    Trạng thái: {todo.reminderEnabled ? 'Đang bật' : 'Chưa bật'}
                </Text>
                <View style={styles.addSubRow}>
                    <TextInput
                        style={[styles.input, { flex: 1 }]}
                        placeholder="Giờ (HH:MM, vd: 20:00)"
                        value={reminderTime}
                        onChangeText={setReminderTime}
                    />
                    <TouchableOpacity style={styles.smallBtn} onPress={handleEnableReminder}>
                        <Text style={styles.smallBtnText}>Đặt nhắc</Text>
                    </TouchableOpacity>
                </View>
                {todo.reminderEnabled ? (
                    <TouchableOpacity style={styles.outlineDanger} onPress={handleClearReminder}>
                        <Text style={styles.outlineDangerText}>Hủy nhắc hẹn</Text>
                    </TouchableOpacity>
                ) : null}
            </View>

            <TouchableOpacity
                style={[styles.primaryBtn, saving && { opacity: 0.7 }]}
                onPress={handleSave}
                disabled={saving}
            >
                <Text style={styles.primaryBtnText}>{saving ? 'Đang lưu...' : 'Lưu thay đổi'}</Text>
            </TouchableOpacity>

            <TouchableOpacity style={styles.deleteBtn} onPress={handleDelete}>
                <Text style={styles.deleteBtnText}>Xóa công việc</Text>
            </TouchableOpacity>
        </ScrollView>
    );
}

const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: COLORS.background },
    content: { padding: 14, gap: 12, paddingBottom: 36 },
    missingBox: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 12, padding: 20 },
    missingText: { fontSize: 15, color: COLORS.textMuted },
    statusBanner: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 10,
        backgroundColor: COLORS.surface,
        padding: 14,
        borderRadius: 14,
        borderWidth: 1,
        borderColor: COLORS.border,
    },
    statusBannerDone: { backgroundColor: COLORS.doneSoft, borderColor: '#BBF7D0' },
    statusText: { fontSize: 14, fontWeight: '600', color: COLORS.text },
    card: {
        backgroundColor: COLORS.surface,
        borderRadius: 14,
        padding: 14,
        borderWidth: 1,
        borderColor: COLORS.border,
        gap: 8,
    },
    sectionTitle: { fontSize: 15, fontWeight: '700', color: COLORS.text },
    helper: { fontSize: 13, color: COLORS.textMuted },
    label: { fontSize: 13, fontWeight: '600', color: COLORS.textMuted, marginTop: 4 },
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
    textArea: { minHeight: 76, textAlignVertical: 'top' },
    rowWrap: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
    chip: {
        paddingHorizontal: 12,
        paddingVertical: 7,
        borderRadius: 999,
        borderWidth: 1,
        borderColor: COLORS.border,
        backgroundColor: COLORS.background,
    },
    chipActive: { backgroundColor: COLORS.primary, borderColor: COLORS.primary },
    chipText: { fontSize: 13, fontWeight: '600', color: COLORS.text },
    chipTextActive: { color: '#FFFFFF' },
    subRow: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        paddingVertical: 4,
    },
    subToggle: { flexDirection: 'row', alignItems: 'center', gap: 8, flex: 1 },
    subText: { fontSize: 14, color: COLORS.text },
    subTextDone: { textDecorationLine: 'line-through', color: COLORS.textMuted },
    addSubRow: { flexDirection: 'row', alignItems: 'center', gap: 8, marginTop: 4 },
    smallBtn: {
        backgroundColor: COLORS.primary,
        paddingHorizontal: 14,
        paddingVertical: 11,
        borderRadius: 10,
    },
    smallBtnText: { color: '#FFFFFF', fontWeight: '700', fontSize: 13 },
    outlineDanger: {
        marginTop: 6,
        borderWidth: 1,
        borderColor: COLORS.high,
        borderRadius: 10,
        paddingVertical: 9,
        alignItems: 'center',
    },
    outlineDangerText: { color: COLORS.high, fontWeight: '600', fontSize: 13 },
    primaryBtn: {
        backgroundColor: COLORS.primary,
        paddingVertical: 14,
        borderRadius: 12,
        alignItems: 'center',
    },
    primaryBtnText: { color: '#FFFFFF', fontWeight: '700', fontSize: 15 },
    deleteBtn: {
        backgroundColor: COLORS.highSoft,
        paddingVertical: 13,
        borderRadius: 12,
        alignItems: 'center',
        borderWidth: 1,
        borderColor: '#FECACA',
    },
    deleteBtnText: { color: COLORS.high, fontWeight: '700', fontSize: 14 },
});
