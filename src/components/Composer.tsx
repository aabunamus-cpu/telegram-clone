import React, { useState } from 'react';
import {
  Keyboard,
  Platform,
  Pressable,
  StyleSheet,
  TextInput,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTheme } from '@/store/AppStore';
import { IconButton } from './IconButton';
import { Icon } from './Txt';

interface ComposerProps {
  onSend: (text: string) => void;
  onAttach?: () => void;
  placeholder?: string;
}

export function Composer({ onSend, onAttach, placeholder = 'Message' }: ComposerProps) {
  const theme = useTheme();
  const insets = useSafeAreaInsets();
  const [text, setText] = useState('');
  const canSend = text.trim().length > 0;

  const submit = () => {
    const value = text.trim();
    if (!value) return;
    onSend(value);
    setText('');
    Keyboard.dismiss();
  };

  return (
    <View
      style={[
        styles.wrap,
        {
          backgroundColor: theme.colors.bar,
          borderTopColor: theme.colors.divider,
          paddingBottom: Math.max(insets.bottom, 6) + 2,
        },
      ]}
    >
      <IconButton name="attach" size={24} onPress={onAttach} accessibilityLabel="Attach" />
      <View style={[styles.field, { backgroundColor: theme.colors.searchBg }]}>
        <TextInput
          value={text}
          onChangeText={setText}
          placeholder={placeholder}
          placeholderTextColor={theme.colors.textTertiary}
          multiline
          allowFontScaling={false}
          style={[
            styles.input,
            {
              color: theme.colors.text,
              fontSize: 16 * theme.textScale,
              lineHeight: Math.round(21 * theme.textScale),
            },
          ]}
          onFocus={() => {}}
        />
        <Pressable hitSlop={6} onPress={() => setText((t) => `${t}${t.endsWith(' ') || !t ? '' : ' '}😊`)}>
          <Icon name="happy-outline" size={22} color={theme.colors.textTertiary} style={styles.emoji} />
        </Pressable>
      </View>

      {canSend ? (
        <Pressable
          onPress={submit}
          accessibilityLabel="Send message"
          android_ripple={{ color: 'rgba(255,255,255,0.25)', borderless: true, radius: 24 }}
          style={({ pressed }) => [
            styles.sendButton,
            { backgroundColor: theme.colors.accent, opacity: pressed ? 0.85 : 1 },
          ]}
        >
          <Icon name="send" size={19} color="#FFFFFF" style={{ marginLeft: 2, marginTop: 1 }} />
        </Pressable>
      ) : (
        <View style={styles.actions}>
          <IconButton name="camera-outline" size={24} onPress={onAttach} style={styles.smallAction} />
          <IconButton name="mic-outline" size={24} style={styles.smallAction} />
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    paddingHorizontal: 4,
    paddingTop: 6,
    borderTopWidth: StyleSheet.hairlineWidth,
  },
  field: {
    flex: 1,
    minHeight: 42,
    maxHeight: 132,
    borderRadius: 21,
    flexDirection: 'row',
    alignItems: 'flex-end',
    paddingLeft: 14,
    paddingRight: 8,
    marginHorizontal: 2,
  },
  input: {
    flex: 1,
    paddingTop: Platform.OS === 'web' ? 10 : 9,
    paddingBottom: Platform.OS === 'web' ? 10 : 8,
    maxHeight: 120,
  },
  emoji: { paddingBottom: 10, paddingLeft: 4 },
  sendButton: {
    width: 42,
    height: 42,
    borderRadius: 21,
    alignItems: 'center',
    justifyContent: 'center',
    marginLeft: 3,
    marginBottom: 1,
  },
  actions: { flexDirection: 'row', alignItems: 'center' },
  smallAction: { width: 36, height: 42 },
});
