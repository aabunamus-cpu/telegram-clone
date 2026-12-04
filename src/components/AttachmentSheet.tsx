import React from 'react';
import { Modal, Pressable, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTheme } from '@/store/AppStore';
import { Icon, Txt } from './Txt';

interface AttachmentSheetProps {
  visible: boolean;
  onClose: () => void;
  onPhoto: () => void;
  onFile: () => void;
}

export function AttachmentSheet({ visible, onClose, onPhoto, onFile }: AttachmentSheetProps) {
  const theme = useTheme();
  const insets = useSafeAreaInsets();

  const option = (
    icon: React.ComponentProps<typeof Icon>['name'],
    color: string,
    label: string,
    onPress: () => void,
  ) => (
    <Pressable
      onPress={() => {
        onClose();
        onPress();
      }}
      android_ripple={{ color: theme.colors.surfacePressed }}
      style={({ pressed }) => [
        styles.option,
        pressed ? { backgroundColor: theme.colors.surfacePressed } : null,
      ]}
    >
      <View style={[styles.icon, { backgroundColor: color }]}>
        <Icon name={icon} size={22} color="#FFFFFF" />
      </View>
      <Txt size={16} style={{ marginLeft: 16 }}>
        {label}
      </Txt>
    </Pressable>
  );

  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onClose} statusBarTranslucent>
      <View style={styles.root}>
        <Pressable style={StyleSheet.absoluteFill} onPress={onClose}>
          <View style={[StyleSheet.absoluteFill, { backgroundColor: theme.colors.overlay }]} />
        </Pressable>
        <View
          style={[
            styles.sheet,
            {
              backgroundColor: theme.colors.bar,
              paddingBottom: Math.max(insets.bottom, 10) + 6,
            },
          ]}
        >
          <View style={[styles.grabber, { backgroundColor: theme.colors.divider }]} />
          <Txt size={14} weight="600" color={theme.colors.textSecondary} style={{ paddingHorizontal: 20, paddingBottom: 6 }}>
            Attach
          </Txt>
          {option('image-outline', '#3FAE6A', 'Photo', onPhoto)}
          {option('document-text-outline', '#3B7DD8', 'File', onFile)}
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, justifyContent: 'flex-end' },
  sheet: {
    borderTopLeftRadius: 16,
    borderTopRightRadius: 16,
    paddingTop: 8,
  },
  grabber: {
    width: 38,
    height: 4,
    borderRadius: 2,
    alignSelf: 'center',
    marginBottom: 12,
  },
  option: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 20,
    height: 54,
  },
  icon: {
    width: 38,
    height: 38,
    borderRadius: 19,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
