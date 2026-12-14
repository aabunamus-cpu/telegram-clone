import React from 'react';
import { Modal, Pressable, StyleSheet, View } from 'react-native';
import { useTheme } from '@/store/AppStore';
import { Txt } from './Txt';

interface ConfirmDialogProps {
  visible: boolean;
  title: string;
  message?: string;
  confirmLabel?: string;
  cancelLabel?: string;
  destructive?: boolean;
  onCancel: () => void;
  onConfirm: () => void;
}

/** Telegram-style confirmation dialog that works on native and web. */
export function ConfirmDialog({
  visible,
  title,
  message,
  confirmLabel = 'OK',
  cancelLabel = 'Cancel',
  destructive,
  onCancel,
  onConfirm,
}: ConfirmDialogProps) {
  const theme = useTheme();
  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onCancel} statusBarTranslucent>
      <View style={styles.root}>
        <Pressable style={StyleSheet.absoluteFill} onPress={onCancel}>
          <View style={[StyleSheet.absoluteFill, { backgroundColor: theme.colors.overlay }]} />
        </Pressable>
        <View style={[styles.dialog, { backgroundColor: theme.colors.bar }]}>
          <Txt size={18} weight="600">
            {title}
          </Txt>
          {message ? (
            <Txt size={14} color={theme.colors.textSecondary} style={{ marginTop: 8, lineHeight: 20 }}>
              {message}
            </Txt>
          ) : null}
          <View style={styles.buttons}>
            <Pressable
              onPress={onCancel}
              style={({ pressed }) => [styles.button, pressed ? { opacity: 0.6 } : null]}
            >
              <Txt size={15} weight="600" color={theme.colors.textSecondary}>
                {cancelLabel}
              </Txt>
            </Pressable>
            <Pressable
              onPress={onConfirm}
              style={({ pressed }) => [styles.button, pressed ? { opacity: 0.6 } : null]}
            >
              <Txt size={15} weight="600" color={destructive ? theme.colors.danger : theme.colors.accent}>
                {confirmLabel}
              </Txt>
            </Pressable>
          </View>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: 28 },
  dialog: {
    width: '100%',
    maxWidth: 360,
    borderRadius: 14,
    padding: 20,
    shadowColor: '#000',
    shadowOpacity: 0.2,
    shadowRadius: 18,
    shadowOffset: { width: 0, height: 8 },
    elevation: 18,
  },
  buttons: { flexDirection: 'row', justifyContent: 'flex-end', marginTop: 20 },
  button: { paddingHorizontal: 14, paddingVertical: 8, marginLeft: 6, borderRadius: 8 },
});
