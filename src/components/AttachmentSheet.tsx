import React, { useState } from 'react';
import { Modal, Pressable, StyleSheet, View, useWindowDimensions } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useIsDesktop, useSidebarWidth } from '@/hooks/useIsDesktop';
import { useTheme } from '@/store/AppStore';
import { Icon, Txt } from './Txt';

interface AttachmentSheetProps {
  visible: boolean;
  onClose: () => void;
  onPhoto: () => void;
  onVideo: () => void;
  onAudio: () => void;
  onFile: () => void;
}

export function AttachmentSheet({
  visible,
  onClose,
  onPhoto,
  onVideo,
  onAudio,
  onFile,
}: AttachmentSheetProps) {
  const theme = useTheme();
  const insets = useSafeAreaInsets();
  const isDesktop = useIsDesktop();
  const sidebarWidth = useSidebarWidth();
  const { width } = useWindowDimensions();
  const [hovered, setHovered] = useState<string | null>(null);

  const frameWidth = Math.min(1560, width - 32);
  const frameLeft = Math.max(16, Math.round((width - frameWidth) / 2));
  const popoverWidth = 264;
  const desktopLeft = Math.min(frameLeft + sidebarWidth + 10, width - popoverWidth - 16);

  const option = (
    icon: React.ComponentProps<typeof Icon>['name'],
    color: string,
    label: string,
    onPress: () => void,
  ) => (
    <Pressable
      key={label}
      onPress={() => {
        onClose();
        onPress();
      }}
      onHoverIn={() => setHovered(label)}
      onHoverOut={() => setHovered(null)}
      android_ripple={{ color: theme.colors.surfacePressed }}
      style={({ pressed }) => [
        styles.option,
        hovered === label ? { backgroundColor: theme.colors.surfaceHover } : null,
        pressed ? { backgroundColor: theme.colors.surfacePressed } : null,
      ]}
    >
      <View style={[styles.icon, { backgroundColor: color }]}>
        <Icon name={icon} size={21} color="#FFFFFF" />
      </View>
      <Txt size={15.5} style={{ marginLeft: 14 }}>
        {label}
      </Txt>
    </Pressable>
  );

  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onClose} statusBarTranslucent>
      <View style={styles.root}>
        <Pressable style={StyleSheet.absoluteFill} onPress={onClose}>
          <View style={[StyleSheet.absoluteFill, { backgroundColor: isDesktop ? 'transparent' : theme.colors.overlay }]} />
        </Pressable>
        <View
          style={[
            styles.sheet,
            isDesktop
              ? {
                  position: 'absolute',
                  left: desktopLeft,
                  bottom: 80,
                  width: popoverWidth,
                  borderRadius: 12,
                }
              : {
                  borderTopLeftRadius: 16,
                  borderTopRightRadius: 16,
                  paddingBottom: Math.max(insets.bottom, 10) + 6,
                },
            {
              backgroundColor: theme.colors.bar,
              borderColor: theme.colors.divider,
            },
          ]}
        >
          {isDesktop ? null : (
            <View style={[styles.grabber, { backgroundColor: theme.colors.divider }]} />
          )}
          <Txt
            size={13}
            weight="600"
            color={theme.colors.textSecondary}
            style={{ paddingHorizontal: 16, paddingTop: 8, paddingBottom: 4 }}
          >
            Attach
          </Txt>
          {option('image-outline', '#3FAE6A', 'Photo', onPhoto)}
          {option('videocam-outline', '#E5533D', 'Video', onVideo)}
          {option('musical-notes-outline', '#8774E1', 'Audio', onAudio)}
          {option('document-text-outline', '#3B7DD8', 'File', onFile)}
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, justifyContent: 'flex-end' },
  sheet: {
    paddingTop: 2,
    borderWidth: StyleSheet.hairlineWidth,
    shadowColor: '#000',
    shadowOpacity: 0.2,
    shadowRadius: 16,
    shadowOffset: { width: 0, height: 6 },
    elevation: 16,
  },
  grabber: {
    width: 38,
    height: 4,
    borderRadius: 2,
    alignSelf: 'center',
    marginTop: 6,
    marginBottom: 4,
  },
  option: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    height: 52,
  },
  icon: {
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
