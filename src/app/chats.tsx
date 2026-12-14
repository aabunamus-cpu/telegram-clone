import React from 'react';
import { View } from 'react-native';
import { ChatListPane } from '@/components/ChatListPane';
import { ChatPlaceholder } from '@/components/ChatPlaceholder';
import { Screen } from '@/components/Screen';
import { useIsDesktop, useSidebarWidth } from '@/hooks/useIsDesktop';

export default function ChatListScreen() {
  const isDesktop = useIsDesktop();
  const sidebarWidth = useSidebarWidth();

  if (isDesktop) {
    return (
      <Screen>
        <View style={{ flex: 1, flexDirection: 'row' }}>
          <ChatListPane width={sidebarWidth} />
          <View style={{ flex: 1 }}>
            <ChatPlaceholder />
          </View>
        </View>
      </Screen>
    );
  }

  return (
    <Screen>
      <ChatListPane style={{ flex: 1 }} />
    </Screen>
  );
}
