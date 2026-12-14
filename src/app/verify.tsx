import { useRouter } from 'expo-router';
import React, { useRef, useState } from 'react';
import { KeyboardAvoidingView, Platform, Pressable, TextInput, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { AppHeader } from '@/components/AppHeader';
import { IconButton } from '@/components/IconButton';
import { Screen } from '@/components/Screen';
import { Icon, Txt } from '@/components/Txt';
import { DEMO_CODE } from '@/data/seed';
import { useIsDesktop } from '@/hooks/useIsDesktop';
import { useApp, useTheme } from '@/store/AppStore';

export default function VerificationScreen() {
  const router = useRouter();
  const theme = useTheme();
  const insets = useSafeAreaInsets();
  const isDesktop = useIsDesktop();
  const { state, signIn, showToast } = useApp();
  const [code, setCode] = useState('');
  const [error, setError] = useState('');
  const inputRef = useRef<React.ComponentRef<typeof TextInput>>(null);

  const handleChange = (value: string) => {
    const clean = value.replace(/\D/g, '').slice(0, 5);
    if (error) setError('');
    setCode(clean);
    if (clean.length === 5) {
      if (clean === DEMO_CODE) {
        signIn();
        router.replace('/chats');
      } else {
        setError('Incorrect code. The demo code is 12345.');
      }
    }
  };

  return (
    <Screen>
      <AppHeader
        title=""
        left={<IconButton name="arrow-back" onPress={() => router.back()} accessibilityLabel="Back" />}
        border={false}
      />
      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <Pressable
          style={{
            flex: 1,
            width: '100%',
            maxWidth: 440,
            alignSelf: 'center',
            paddingHorizontal: 20,
            paddingTop: isDesktop ? 0 : 8,
            justifyContent: isDesktop ? 'center' : 'flex-start',
          }}
          onPress={() => inputRef.current?.focus()}
        >
          <Txt size={26} weight="600">
            Enter code
          </Txt>
          <Txt size={15} color={theme.colors.textSecondary} style={{ marginTop: 8, lineHeight: 22 }}>
            We sent a code to{' '}
            <Txt size={15} weight="600">
              {state.phone.dialCode} {state.phone.number}
            </Txt>
            .
          </Txt>

          <View style={{ flexDirection: 'row', marginTop: 28 }}>
            {[0, 1, 2, 3, 4].map((index) => {
              const filled = index < code.length;
              const active = index === code.length;
              return (
                <View
                  key={index}
                  style={{
                    flex: 1,
                    maxWidth: 50,
                    height: 56,
                    borderRadius: 12,
                    marginRight: index === 4 ? 0 : 7,
                    backgroundColor: theme.colors.surface,
                    borderWidth: 1.5,
                    borderColor: error
                      ? theme.colors.danger
                      : active
                        ? theme.colors.accent
                        : 'transparent',
                    alignItems: 'center',
                    justifyContent: 'center',
                  }}
                >
                  <Txt size={23} weight="600">
                    {code[index] ?? ''}
                  </Txt>
                  {!filled && !active ? (
                    <View
                      style={{
                        position: 'absolute',
                        width: 6,
                        height: 6,
                        borderRadius: 3,
                        backgroundColor: theme.colors.divider,
                      }}
                    />
                  ) : null}
                </View>
              );
            })}
          </View>

          <TextInput
            ref={inputRef}
            value={code}
            onChangeText={handleChange}
            keyboardType="number-pad"
            maxLength={5}
            autoFocus
            textContentType="oneTimeCode"
            caretHidden
            style={{ position: 'absolute', opacity: 0, width: 1, height: 1 }}
          />

          {error ? (
            <Txt size={13} color={theme.colors.danger} style={{ marginTop: 12 }}>
              {error}
            </Txt>
          ) : null}

          <View
            style={{
              marginTop: 18,
              alignSelf: 'flex-start',
              flexDirection: 'row',
              alignItems: 'center',
              backgroundColor: theme.colors.accentSoft,
              borderRadius: 9,
              paddingHorizontal: 11,
              paddingVertical: 7,
            }}
          >
            <Icon name="lock-closed-outline" size={15} color={theme.colors.accent} />
            <Txt size={13} color={theme.colors.textSecondary} style={{ marginLeft: 7 }}>
              Demo code:{' '}
              <Txt size={13} weight="600" color={theme.colors.accent}>
                {DEMO_CODE}
              </Txt>
            </Txt>
          </View>

          <View style={{ flexDirection: 'row', marginTop: 24 }}>
            <Pressable onPress={() => router.back()} hitSlop={8} style={{ flexDirection: 'row', alignItems: 'center' }}>
              <Icon name="create-outline" size={17} color={theme.colors.accent} />
              <Txt size={14} color={theme.colors.accent} style={{ marginLeft: 6 }}>
                Edit phone number
              </Txt>
            </Pressable>
            <Pressable
              onPress={() => {
                setCode('');
                setError('');
                inputRef.current?.focus();
                showToast(`A new code was sent to ${state.phone.dialCode} ${state.phone.number} (demo: ${DEMO_CODE}).`);
              }}
              hitSlop={8}
              style={{ marginLeft: 'auto' }}
            >
              <Txt size={14} color={theme.colors.accent}>
                Resend
              </Txt>
            </Pressable>
          </View>

          <Txt size={12.5} color={theme.colors.textTertiary} style={{ marginTop: 40, lineHeight: 18 }}>
            The code is verified locally. No SMS is sent and nothing leaves this device.
          </Txt>
        </Pressable>

        <View style={{ height: insets.bottom }} />
      </KeyboardAvoidingView>
    </Screen>
  );
}
