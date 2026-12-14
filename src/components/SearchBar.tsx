import React from 'react';
import { Pressable, StyleSheet, TextInput, View, type StyleProp, type ViewStyle } from 'react-native';
import { useTheme } from '@/store/AppStore';
import { IconButton } from './IconButton';
import { Txt } from './Txt';

export function SearchField({
  placeholder = 'Search',
  onPress,
  style,
}: {
  placeholder?: string;
  onPress?: () => void;
  style?: StyleProp<ViewStyle>;
}) {
  const theme = useTheme();
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="search"
      style={({ pressed }) => [
        styles.field,
        { backgroundColor: theme.colors.searchBg, opacity: pressed ? 0.8 : 1 },
        style,
      ]}
    >
      <IconButton name="search" size={18} color={theme.colors.textTertiary} disabled style={styles.icon} />
      <Txt size={15} color={theme.colors.textTertiary}>
        {placeholder}
      </Txt>
    </Pressable>
  );
}

export function SearchInput({
  value,
  onChangeText,
  placeholder = 'Search',
  autoFocus,
  onSubmit,
  flex,
  style,
}: {
  value: string;
  onChangeText: (text: string) => void;
  placeholder?: string;
  autoFocus?: boolean;
  onSubmit?: () => void;
  flex?: boolean;
  style?: StyleProp<ViewStyle>;
}) {
  const theme = useTheme();
  return (
    <View
      style={[
        styles.field,
        flex ? { flex: 1 } : null,
        { backgroundColor: theme.colors.searchBg },
        style,
      ]}
    >
      <IconButton name="search" size={18} color={theme.colors.textTertiary} disabled style={styles.icon} />
      <TextInput
        value={value}
        onChangeText={onChangeText}
        placeholder={placeholder}
        placeholderTextColor={theme.colors.textTertiary}
        autoFocus={autoFocus}
        autoCapitalize="none"
        autoCorrect={false}
        returnKeyType="search"
        onSubmitEditing={onSubmit}
        allowFontScaling={false}
        style={[
          styles.input,
          {
            color: theme.colors.text,
            fontSize: 15,
            paddingVertical: 0,
          },
        ]}
      />
      {value.length > 0 ? (
        <IconButton
          name="close-circle"
          size={18}
          color={theme.colors.textTertiary}
          onPress={() => onChangeText('')}
          hitSlop={6}
        />
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  field: {
    height: 40,
    minHeight: 40,
    borderRadius: 10,
    flexDirection: 'row',
    alignItems: 'center',
    paddingLeft: 2,
    paddingRight: 6,
  },
  icon: { width: 34, height: 40 },
  input: { flex: 1, paddingRight: 6, height: 40 },
});
