import React, { useEffect } from 'react';
import {
  Modal,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { COLORS } from '../theme/colors';

export function ToastBanner({ toast, onHide }) {
  useEffect(() => {
    if (!toast) return;
    const timer = setTimeout(() => {
      onHide?.();
    }, 2200);
    return () => clearTimeout(timer);
  }, [toast, onHide]);

  if (!toast) return null;

  const isError = toast.type === 'error';

  return (
    <View pointerEvents="none" style={styles.toastWrap}>
      <View style={[styles.toastCard, isError && styles.toastError]}>
        <Ionicons
          name={isError ? 'alert-circle' : 'checkmark-circle'}
          size={18}
          color={isError ? COLORS.high : COLORS.done}
        />
        <Text style={styles.toastText} numberOfLines={2}>
          {toast.message}
        </Text>
      </View>
    </View>
  );
}

export function ConfirmModal({
  visible,
  title,
  message,
  confirmText = 'Xóa',
  cancelText = 'Hủy',
  danger = true,
  loading = false,
  onCancel,
  onConfirm,
}) {
  return (
    <Modal
      transparent
      visible={visible}
      animationType="fade"
      onRequestClose={onCancel}
    >
      <View style={styles.backdrop}>
        <View style={styles.dialogCard}>
          <View style={[styles.iconBadge, danger && styles.iconBadgeDanger]}>
            <Ionicons
              name={danger ? 'trash-outline' : 'help-circle-outline'}
              size={22}
              color={danger ? COLORS.high : COLORS.primary}
            />
          </View>

          <Text style={styles.title}>{title}</Text>
          {message ? <Text style={styles.message}>{message}</Text> : null}

          <View style={styles.actions}>
            <TouchableOpacity
              style={styles.cancelBtn}
              onPress={onCancel}
              disabled={loading}
            >
              <Text style={styles.cancelText}>{cancelText}</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={[
                styles.confirmBtn,
                danger ? styles.confirmDanger : styles.confirmPrimary,
                loading && { opacity: 0.7 },
              ]}
              onPress={onConfirm}
              disabled={loading}
            >
              <Text style={styles.confirmText}>
                {loading ? 'Đang xử lý...' : confirmText}
              </Text>
            </TouchableOpacity>
          </View>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  toastWrap: {
    position: 'absolute',
    left: 14,
    right: 14,
    bottom: 24,
    zIndex: 50,
    alignItems: 'center',
  },
  toastCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: COLORS.surface,
    borderWidth: 1,
    borderColor: '#BBF7D0',
    paddingHorizontal: 14,
    paddingVertical: 11,
    borderRadius: 14,
    shadowColor: '#000',
    shadowOpacity: 0.08,
    shadowRadius: 10,
    elevation: 4,
    maxWidth: 420,
  },
  toastError: {
    borderColor: '#FECACA',
    backgroundColor: COLORS.highSoft,
  },
  toastText: {
    fontSize: 13,
    fontWeight: '600',
    color: COLORS.text,
  },
  backdrop: {
    flex: 1,
    backgroundColor: 'rgba(15, 23, 42, 0.45)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  dialogCard: {
    width: '100%',
    maxWidth: 360,
    backgroundColor: COLORS.surface,
    borderRadius: 18,
    padding: 20,
    borderWidth: 1,
    borderColor: COLORS.border,
    alignItems: 'center',
    gap: 10,
  },
  iconBadge: {
    width: 46,
    height: 46,
    borderRadius: 14,
    backgroundColor: '#EEF2FF',
    alignItems: 'center',
    justifyContent: 'center',
  },
  iconBadgeDanger: {
    backgroundColor: COLORS.highSoft,
  },
  title: {
    fontSize: 17,
    fontWeight: '700',
    color: COLORS.text,
    textAlign: 'center',
  },
  message: {
    fontSize: 14,
    color: COLORS.textMuted,
    textAlign: 'center',
    lineHeight: 20,
  },
  actions: {
    flexDirection: 'row',
    gap: 10,
    width: '100%',
    marginTop: 6,
  },
  cancelBtn: {
    flex: 1,
    paddingVertical: 12,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: COLORS.border,
    backgroundColor: COLORS.background,
    alignItems: 'center',
  },
  cancelText: {
    fontSize: 14,
    fontWeight: '600',
    color: COLORS.text,
  },
  confirmBtn: {
    flex: 1,
    paddingVertical: 12,
    borderRadius: 12,
    alignItems: 'center',
  },
  confirmDanger: {
    backgroundColor: COLORS.high,
  },
  confirmPrimary: {
    backgroundColor: COLORS.primary,
  },
  confirmText: {
    fontSize: 14,
    fontWeight: '700',
    color: '#FFFFFF',
  },
});
