import React from 'react';
import { StyleSheet, View } from 'react-native';
import { useTheme } from '@/store/AppStore';
import { TelegramLogo } from './TelegramLogo';
import { Txt } from './Txt';
import { Wallpaper } from './Wallpaper';

/** Telegram Web-style empty conversation pane shown next to the chat list. */
export function ChatPlaceholder() {
  const theme = useTheme();
  return (
    <View style={styles.root}>
      <Wallpaper />
      <View style={styles.center}>
        <View
          style={[
            styles.pill,
            { backgroundColor: theme.colors.surface, borderColor: theme.colors.divider },
          ]}
        >
          <TelegramLogo size={26} />
          <Txt size={14.5} weight="500" color={theme.colors.textSecondary} style={{ marginLeft: 10 }}>
            Select a chat to start messaging
          </Txt>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 24 },
  pill: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: 22,
    borderWidth: StyleSheet.hairlineWidth,
    paddingLeft: 8,
    paddingRight: 18,
    paddingVertical: 8,
  },
});
