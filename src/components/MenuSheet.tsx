import React from 'react';
import { Modal, Pressable, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useIsDesktop } from '@/hooks/useIsDesktop';
import { useTheme } from '@/store/AppStore';
import { Icon, Txt } from './Txt';

export interface MenuAction {
  key: string;
  label: string;
  icon?: React.ComponentProps<typeof Icon>['name'];
  destructive?: boolean;
  selected?: boolean;
  /** Keep the sheet mounted so the action can switch to another sheet. */
  keepOpen?: boolean;
  onPress: () => void;
}

interface MenuSheetProps {
  visible: boolean;
  onClose: () => void;
  actions: MenuAction[];
  title?: string;
  subtitle?: string;
}

/**
 * Telegram-style action menu: a floating popover on wide screens and a bottom
 * sheet on phones. Replaces the platform Alert dialogs, which do not provide
 * actionable buttons on the web build.
 */
export function MenuSheet({ visible, onClose, actions, title, subtitle }: MenuSheetProps) {
  const theme = useTheme();
  const insets = useSafeAreaInsets();
  const isDesktop = useIsDesktop();

  const run = (action: MenuAction) => {
    if (action.keepOpen) {
      action.onPress();
      return;
    }
    onClose();
    action.onPress();
  };

  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onClose} statusBarTranslucent>
      <View style={styles.root}>
        <Pressable style={StyleSheet.absoluteFill} onPress={onClose} accessibilityLabel="Close menu">
          <View style={[StyleSheet.absoluteFill, { backgroundColor: isDesktop ? 'transparent' : theme.colors.overlay }]} />
        </Pressable>

        <View
          style={[
            styles.card,
            isDesktop
              ? { top: 52, right: 10, width: 292, maxWidth: '94%', borderRadius: 12 }
              : {
                  position: 'absolute',
                  left: 0,
                  right: 0,
                  bottom: 0,
                  width: '100%',
                  maxWidth: '100%',
                  borderTopLeftRadius: 16,
                  borderTopRightRadius: 16,
                  paddingBottom: Math.max(insets.bottom, 10) + 6,
                },
            {
              backgroundColor: theme.colors.bar,
              borderColor: theme.colors.divider,
              shadowColor: '#000',
            },
          ]}
        >
          {isDesktop ? null : (
            <View style={[styles.grabber, { backgroundColor: theme.colors.divider }]} />
          )}

          {title || subtitle ? (
            <View style={[styles.header, { borderBottomColor: theme.colors.divider }]}>
              {title ? (
                <Txt size={15.5} weight="600" numberOfLines={1}>
                  {title}
                </Txt>
              ) : null}
              {subtitle ? (
                <Txt size={12.5} color={theme.colors.textSecondary} numberOfLines={1} style={{ marginTop: 1 }}>
                  {subtitle}
                </Txt>
              ) : null}
            </View>
          ) : null}

          {actions.map((action) => (
            <Pressable
              key={action.key}
              onPress={() => run(action)}
              android_ripple={{ color: theme.colors.surfacePressed }}
              style={({ pressed }) => [
                styles.item,
                pressed ? { backgroundColor: theme.colors.surfacePressed } : null,
              ]}
            >
              {action.icon ? (
                <Icon
                  name={action.icon}
                  size={20}
                  color={action.destructive ? theme.colors.danger : theme.colors.textSecondary}
                  style={styles.itemIcon}
                />
              ) : null}
              <Txt
                size={15}
                weight="500"
                color={action.destructive ? theme.colors.danger : theme.colors.text}
                style={{ flex: 1 }}
                numberOfLines={1}
              >
                {action.label}
              </Txt>
              {action.selected ? (
                <Icon name="checkmark" size={18} color={theme.colors.accent} />
              ) : null}
            </Pressable>
          ))}
          {isDesktop ? null : <View style={{ height: 4 }} />}
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  card: {
    position: 'absolute',
    paddingVertical: 6,
    borderWidth: StyleSheet.hairlineWidth,
    shadowOpacity: 0.22,
    shadowRadius: 16,
    shadowOffset: { width: 0, height: 6 },
    elevation: 16,
  },
  grabber: {
    width: 38,
    height: 4,
    borderRadius: 2,
    alignSelf: 'center',
    marginTop: 2,
    marginBottom: 8,
  },
  header: {
    paddingHorizontal: 16,
    paddingTop: 6,
    paddingBottom: 8,
    borderBottomWidth: StyleSheet.hairlineWidth,
    marginBottom: 4,
  },
  item: {
    flexDirection: 'row',
    alignItems: 'center',
    minHeight: 46,
    paddingHorizontal: 14,
  },
  itemIcon: { width: 26 },
});
