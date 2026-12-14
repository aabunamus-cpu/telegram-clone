import { useRouter } from 'expo-router';
import React from 'react';
import { View } from 'react-native';
import { Button } from '@/components/Button';
import { Screen } from '@/components/Screen';
import { TelegramLogo } from '@/components/TelegramLogo';
import { Txt } from '@/components/Txt';
import { useTheme } from '@/store/AppStore';

export default function WelcomeScreen() {
  const router = useRouter();
  const theme = useTheme();

  return (
    <Screen>
      <View style={{ flex: 1, width: '100%', maxWidth: 480, alignSelf: 'center', paddingHorizontal: 28 }}>
        <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center' }}>
          <TelegramLogo size={122} />
          <Txt size={30} weight="700" style={{ marginTop: 26 }}>
            Telegram
          </Txt>
          <Txt
            size={15.5}
            color={theme.colors.textSecondary}
            style={{ marginTop: 10, textAlign: 'center', lineHeight: 23, maxWidth: 300 }}
          >
            Fast and secure messaging.
          </Txt>
        </View>

        <View style={{ paddingBottom: 12 }}>
          <Button title="Start Messaging" onPress={() => router.push('/phone')} />
          <Txt
            size={12.5}
            color={theme.colors.textTertiary}
            style={{ textAlign: 'center', marginTop: 14 }}
          >
            Demo build · sample data only
          </Txt>
        </View>
      </View>
    </Screen>
  );
}
