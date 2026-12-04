import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { useRouter } from 'expo-router';
import React, { useEffect, useState } from 'react';
import {
  Animated,
  Modal,
  Platform,
  Pressable,
  StyleSheet,
  Switch,
  View,
  useWindowDimensions,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useApp } from '@/store/AppStore';
import { Avatar } from './Avatar';
import { Icon, Txt } from './Txt';

interface SideMenuProps {
  visible: boolean;
  onClose: () => void;
}

export function SideMenu({ visible, onClose }: SideMenuProps) {
  const { state, theme, setAppearance } = useApp();
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { width } = useWindowDimensions();
  const [anim] = useState(() => new Animated.Value(0));
  const drawerWidth = Math.min(312, Math.round(width * 0.84));

  useEffect(() => {
    if (!visible) return;
    anim.setValue(0);
    const animation = Animated.timing(anim, {
      toValue: 1,
      duration: 210,
      useNativeDriver: Platform.OS !== 'web',
    });
    animation.start();
    return () => animation.stop();
  }, [visible, anim]);

  if (!visible) return null;

  const translateX = anim.interpolate({
    inputRange: [0, 1],
    outputRange: [-drawerWidth - 10, 0],
  });

  const go = (path: string) => {
    onClose();
    router.push(path as never);
  };

  const item = (
    icon: React.ComponentProps<typeof Ionicons>['name'],
    label: string,
    path: string,
  ) => (
    <Pressable
      key={label}
      onPress={() => go(path)}
      android_ripple={{ color: theme.colors.surfacePressed }}
      style={({ pressed }) => [
        styles.item,
        pressed ? { backgroundColor: theme.colors.surfacePressed } : null,
      ]}
    >
      <Icon name={icon} size={23} color={theme.colors.textSecondary} />
      <Txt size={15.5} weight="500" style={{ marginLeft: 20 }}>
        {label}
      </Txt>
    </Pressable>
  );

  return (
    <Modal visible transparent animationType="none" onRequestClose={onClose} statusBarTranslucent>
      <View style={styles.root}>
        <Animated.View
          style={[
            StyleSheet.absoluteFill,
            { backgroundColor: theme.colors.overlay, opacity: anim },
          ]}
        >
          <Pressable style={StyleSheet.absoluteFill} onPress={onClose} />
        </Animated.View>

        <Animated.View
          style={[
            styles.drawer,
            {
              width: drawerWidth,
              backgroundColor: theme.colors.bg,
              paddingTop: insets.top,
              transform: [{ translateX }],
            },
          ]}
        >
          <LinearGradient
            colors={[theme.colors.accent, theme.colors.accentBorder]}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={styles.profile}
          >
            <View style={styles.profileTop}>
              <Avatar name={state.user.name} photo={state.user.photo} size={62} color={state.user.color} borderColor={theme.colors.accent} />
              <Pressable
                onPress={() => {
                  onClose();
                  router.push('/settings');
                }}
                style={styles.profileText}
              >
                <Txt size={18} weight="600" color="#FFFFFF" numberOfLines={1}>
                  {state.user.name}
                </Txt>
                <Txt size={13.5} color="rgba(255,255,255,0.85)" numberOfLines={1}>
                  {state.user.phone}
                </Txt>
              </Pressable>
            </View>
          </LinearGradient>

          <View style={{ paddingTop: 6 }}>
            {item('person-outline', 'Contacts', '/contacts')}
            {item('settings-outline', 'Settings', '/settings')}
            {item('color-palette-outline', 'Chat Appearance', '/appearance')}
            <View style={[styles.separator, { backgroundColor: theme.colors.divider }]} />
            <View style={styles.switchRow}>
              <Icon name="moon-outline" size={23} color={theme.colors.textSecondary} />
              <Txt size={15.5} weight="500" style={{ marginLeft: 20, flex: 1 }}>
                Night Mode
              </Txt>
              <Switch
                value={theme.isDark}
                onValueChange={(value) =>
                  setAppearance({ mode: value ? 'dark' : 'light' })
                }
                trackColor={{ false: theme.colors.switchTrackOff, true: theme.colors.accent }}
                thumbColor="#FFFFFF"
                ios_backgroundColor={theme.colors.switchTrackOff}
              />
            </View>
          </View>

          <View style={{ flex: 1 }} />
          <View style={[styles.footer, { borderTopColor: theme.colors.divider }]}>
            <Txt size={12.5} color={theme.colors.textTertiary}>
              Telegram Clone · UI prototype
            </Txt>
            <Txt size={12} color={theme.colors.textTertiary} style={{ marginTop: 2 }}>
              Version 1.0
            </Txt>
          </View>
        </Animated.View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  drawer: {
    position: 'absolute',
    top: 0,
    bottom: 0,
    left: 0,
    elevation: 16,
    shadowColor: '#000',
    shadowOpacity: 0.25,
    shadowRadius: 16,
    shadowOffset: { width: 4, height: 0 },
  },
  profile: {
    paddingHorizontal: 16,
    paddingTop: 20,
    paddingBottom: 18,
  },
  profileTop: { flexDirection: 'row', alignItems: 'center' },
  profileText: { marginLeft: 14, flex: 1 },
  item: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 22,
    height: 50,
  },
  separator: { height: StyleSheet.hairlineWidth, marginVertical: 6, marginHorizontal: 20 },
  switchRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 22,
    height: 52,
  },
  footer: {
    paddingHorizontal: 22,
    paddingVertical: 16,
    borderTopWidth: StyleSheet.hairlineWidth,
  },
});
