import React from 'react';
import { StyleSheet, View } from 'react-native';
import { useTheme } from '@/store/AppStore';
import { Icon, Txt } from './Txt';

export function EmptyState({
  icon = 'search-outline',
  title,
  subtitle,
}: {
  icon?: React.ComponentProps<typeof Icon>['name'];
  title: string;
  subtitle?: string;
}) {
  const theme = useTheme();
  return (
    <View style={styles.wrap}>
      <View style={[styles.circle, { backgroundColor: theme.colors.surface }]}>
        <Icon name={icon} size={30} color={theme.colors.textTertiary} />
      </View>
      <Txt size={16} weight="600" style={{ marginTop: 14 }}>
        {title}
      </Txt>
      {subtitle ? (
        <Txt size={14} color={theme.colors.textSecondary} style={{ marginTop: 4, textAlign: 'center', maxWidth: 260 }}>
          {subtitle}
        </Txt>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { alignItems: 'center', justifyContent: 'center', paddingHorizontal: 24, paddingVertical: 48 },
  circle: { width: 64, height: 64, borderRadius: 32, alignItems: 'center', justifyContent: 'center' },
});
