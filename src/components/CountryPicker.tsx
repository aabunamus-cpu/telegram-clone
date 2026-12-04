import { Ionicons } from '@expo/vector-icons';
import React from 'react';
import { FlatList, Modal, Pressable, StyleSheet, View } from 'react-native';
import { COUNTRIES } from '@/data/seed';
import { useApp } from '@/store/AppStore';
import { AppHeader } from './AppHeader';
import { IconButton } from './IconButton';
import { Screen } from './Screen';
import { Icon, Txt } from './Txt';

export function CountryPicker({ visible, onClose }: { visible: boolean; onClose: () => void }) {
  const { state, setCountry, theme } = useApp();

  return (
    <Modal visible={visible} animationType="slide" onRequestClose={onClose}>
      <Screen>
        <AppHeader
          title="Country"
          left={<IconButton name="close" onPress={onClose} />}
          border
        />
        <FlatList
          data={COUNTRIES}
          keyExtractor={(item) => item.iso}
          renderItem={({ item }) => {
            const selected = item.dialCode === state.phone.dialCode;
            return (
              <Pressable
                onPress={() => {
                  setCountry(item.name, item.flag, item.dialCode);
                  onClose();
                }}
                android_ripple={{ color: theme.colors.surfacePressed }}
                style={({ pressed }) => [
                  styles.row,
                  pressed ? { backgroundColor: theme.colors.surfacePressed } : null,
                ]}
              >
                <Txt size={23} style={{ width: 36 }}>
                  {item.flag}
                </Txt>
                <Txt size={16} style={{ flex: 1 }}>
                  {item.name}
                </Txt>
                <Txt size={14.5} color={theme.colors.textSecondary}>
                  {item.dialCode}
                </Txt>
                {selected ? (
                  <Icon
                    name="checkmark"
                    size={20}
                    color={theme.colors.accent}
                    style={{ marginLeft: 12 }}
                  />
                ) : (
                  <Ionicons name="chevron-forward" size={18} color={theme.colors.textTertiary} style={{ marginLeft: 12 }} />
                )}
              </Pressable>
            );
          }}
          ItemSeparatorComponent={() => (
            <View style={{ height: StyleSheet.hairlineWidth, backgroundColor: theme.colors.divider, marginLeft: 60 }} />
          )}
        />
      </Screen>
    </Modal>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 16, height: 54 },
});
