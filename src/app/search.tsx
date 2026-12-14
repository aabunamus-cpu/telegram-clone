import React, { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { IconButton } from '@/components/IconButton';
import { Screen } from '@/components/Screen';
import { SearchInput } from '@/components/SearchBar';
import { SearchResults } from '@/components/SearchResults';
import { useGoBack } from '@/hooks/useGoBack';

export default function GlobalSearchScreen() {
  const insets = useSafeAreaInsets();
  const [query, setQuery] = useState('');
  const goBack = useGoBack('/chats');

  return (
    <Screen>
      <View style={styles.header}>
        <IconButton name="arrow-back" onPress={goBack} accessibilityLabel="Back" />
        <SearchInput
          value={query}
          onChangeText={setQuery}
          placeholder="Search"
          autoFocus
          flex
        />
        <View style={{ width: 6 }} />
      </View>

      <SearchResults query={query} recentOnEmpty bottomPadding={insets.bottom + 24} />
    </Screen>
  );
}

const styles = StyleSheet.create({
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    height: 56,
    width: '100%',
    maxWidth: 720,
    alignSelf: 'center',
    paddingHorizontal: 4,
    paddingRight: 10,
  },
});
