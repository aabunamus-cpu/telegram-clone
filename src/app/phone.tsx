import { useRouter } from 'expo-router';
import React, { useState } from 'react';
import { Pressable, ScrollView, TextInput, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { AppHeader } from '@/components/AppHeader';
import { Button } from '@/components/Button';
import { CountryPicker } from '@/components/CountryPicker';
import { IconButton } from '@/components/IconButton';
import { Screen } from '@/components/Screen';
import { Icon, Txt } from '@/components/Txt';
import { useIsDesktop } from '@/hooks/useIsDesktop';
import { useApp, useTheme } from '@/store/AppStore';

export default function PhoneNumberScreen() {
  const router = useRouter();
  const theme = useTheme();
  const insets = useSafeAreaInsets();
  const isDesktop = useIsDesktop();
  const { state, setNumber } = useApp();
  const [pickerOpen, setPickerOpen] = useState(false);
  const [focused, setFocused] = useState(false);

  const digits = state.phone.number.replace(/\D/g, '');
  const canContinue = digits.length >= 6;

  return (
    <Screen>
      <AppHeader
        title=""
        left={<IconButton name="arrow-back" onPress={() => router.back()} accessibilityLabel="Back" />}
        border={false}
      />
      <ScrollView
        contentContainerStyle={[
          { paddingHorizontal: 20, paddingTop: 8 },
          isDesktop ? { flexGrow: 1, justifyContent: 'center', paddingBottom: 24 } : null,
        ]}
        keyboardShouldPersistTaps="handled"
      >
        <View style={{ width: '100%', maxWidth: 440, alignSelf: 'center' }}>
          <Txt size={26} weight="600">
            Your phone number
          </Txt>
          <Txt
            size={15}
            color={theme.colors.textSecondary}
            style={{ marginTop: 8, lineHeight: 22, maxWidth: 330 }}
          >
            Please confirm your country code and enter your phone number.
          </Txt>

          <Pressable
            onPress={() => setPickerOpen(true)}
            android_ripple={{ color: theme.colors.surfacePressed }}
            style={({ pressed }) => ({
              marginTop: 26,
              height: 54,
              borderRadius: 12,
              backgroundColor: theme.colors.surface,
              flexDirection: 'row',
              alignItems: 'center',
              paddingHorizontal: 14,
              opacity: pressed ? 0.85 : 1,
            })}
          >
            <Txt size={22} style={{ width: 34 }}>
              {state.phone.flag}
            </Txt>
            <Txt size={16} style={{ flex: 1 }} numberOfLines={1}>
              {state.phone.country}
            </Txt>
            <Txt size={16} color={theme.colors.textSecondary} style={{ marginRight: 6 }}>
              {state.phone.dialCode}
            </Txt>
            <Icon name="chevron-down" size={18} color={theme.colors.textTertiary} />
          </Pressable>

          <View
            style={{
              marginTop: 12,
              height: 54,
              borderRadius: 12,
              backgroundColor: theme.colors.surface,
              borderWidth: 1.5,
              borderColor: focused ? theme.colors.accent : 'transparent',
              flexDirection: 'row',
              alignItems: 'center',
              paddingHorizontal: 14,
            }}
          >
            <Txt size={16} weight="600" color={theme.colors.accent}>
              {state.phone.dialCode}
            </Txt>
            <TextInput
              value={state.phone.number}
              onChangeText={setNumber}
              onFocus={() => setFocused(true)}
              onBlur={() => setFocused(false)}
              keyboardType="phone-pad"
              placeholder="Phone number"
              placeholderTextColor={theme.colors.textTertiary}
              allowFontScaling={false}
              style={{
                flex: 1,
                marginLeft: 10,
                fontSize: 16,
                color: theme.colors.text,
                paddingVertical: 0,
              }}
            />
            {digits.length > 0 ? (
              <IconButton
                name="close-circle"
                size={18}
                color={theme.colors.textTertiary}
                onPress={() => setNumber('')}
                hitSlop={6}
              />
            ) : null}
          </View>

          <View
            style={{
              marginTop: 16,
              borderRadius: 10,
              backgroundColor: theme.colors.accentSoft,
              paddingHorizontal: 12,
              paddingVertical: 10,
              flexDirection: 'row',
              alignItems: 'flex-start',
            }}
          >
            <Icon name="information-circle-outline" size={17} color={theme.colors.accent} style={{ marginTop: 1 }} />
            <Txt size={13} color={theme.colors.textSecondary} style={{ marginLeft: 8, flex: 1, lineHeight: 19 }}>
              This is a demo. The number is pre-filled with a sample — any 6+ digits will work.
            </Txt>
          </View>

          {isDesktop ? (
            <View style={{ marginTop: 24 }}>
              <Button title="Continue" disabled={!canContinue} onPress={() => router.push('/verify')} />
            </View>
          ) : null}
        </View>
      </ScrollView>

      {isDesktop ? null : (
        <View style={{ paddingHorizontal: 20, paddingTop: 8, paddingBottom: insets.bottom + 16 }}>
          <View style={{ width: '100%', maxWidth: 440, alignSelf: 'center' }}>
            <Button title="Continue" disabled={!canContinue} onPress={() => router.push('/verify')} />
          </View>
        </View>
      )}

      <CountryPicker visible={pickerOpen} onClose={() => setPickerOpen(false)} />
    </Screen>
  );
}
