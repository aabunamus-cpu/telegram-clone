import React from 'react';
import { Pressable, StyleSheet, Switch, View } from 'react-native';
import { useTheme } from '@/store/AppStore';
import { useHover } from '@/hooks/useHover';
import { Icon, Txt } from './Txt';

interface SettingsRowProps {
  icon?: React.ComponentProps<typeof Icon>['name'];
  iconColor?: string;
  title: string;
  subtitle?: string;
  value?: string;
  onPress?: () => void;
  right?: React.ReactNode;
  switchValue?: boolean;
  onSwitchChange?: (value: boolean) => void;
  destructive?: boolean;
  showChevron?: boolean;
  bg?: string;
  radius?: number;
}

export function SettingsRow({
  icon,
  iconColor,
  title,
  subtitle,
  value,
  onPress,
  right,
  switchValue,
  onSwitchChange,
  destructive,
  showChevron = !!onPress,
  bg,
  radius = 0,
}: SettingsRowProps) {
  const theme = useTheme();
  const { hovered, onHoverIn, onHoverOut } = useHover();
  const content = (
    <>
      {icon ? (
        <View
          style={[
            styles.iconWrap,
            { backgroundColor: destructive ? theme.colors.danger : iconColor ?? theme.colors.accent },
          ]}
        >
          <Icon name={icon} size={18} color="#FFFFFF" />
        </View>
      ) : null}
      <View style={[styles.body, icon ? { marginLeft: 12 } : null]}>
        <Txt size={16} color={destructive ? theme.colors.danger : theme.colors.text} numberOfLines={1}>
          {title}
        </Txt>
        {subtitle ? (
          <Txt size={13} color={theme.colors.textSecondary} numberOfLines={2} style={{ marginTop: 1 }}>
            {subtitle}
          </Txt>
        ) : null}
      </View>
      {value ? (
        <Txt size={14.5} color={theme.colors.textSecondary} numberOfLines={1} style={{ maxWidth: 140, marginRight: 4 }}>
          {value}
        </Txt>
      ) : null}
      {right}
      {switchValue !== undefined && onSwitchChange ? (
        <Switch
          value={switchValue}
          onValueChange={onSwitchChange}
          trackColor={{ false: theme.colors.switchTrackOff, true: theme.colors.accent }}
          thumbColor="#FFFFFF"
          ios_backgroundColor={theme.colors.switchTrackOff}
        />
      ) : null}
      {showChevron ? (
        <Icon name="chevron-forward" size={18} color={theme.colors.textTertiary} style={{ marginLeft: 4 }} />
      ) : null}
    </>
  );

  if (!onPress) {
    return (
      <View style={[styles.row, { backgroundColor: bg ?? theme.colors.bar, borderRadius: radius }]}>
        {content}
      </View>
    );
  }

  return (
    <Pressable
      onPress={onPress}
      disabled={!onPress}
      onHoverIn={onHoverIn}
      onHoverOut={onHoverOut}
      android_ripple={{ color: theme.colors.surfacePressed }}
      style={({ pressed }) => [
        styles.row,
        { backgroundColor: hovered ? theme.colors.surfaceHover : bg ?? theme.colors.bar, borderRadius: radius },
        pressed ? { backgroundColor: theme.colors.surfacePressed } : null,
      ]}
    >
      {content}
    </Pressable>
  );
}

export function RowDivider({ inset = 0 }: { inset?: number }) {
  const theme = useTheme();
  return (
    <View
      style={{
        height: StyleSheet.hairlineWidth,
        backgroundColor: theme.colors.divider,
        marginLeft: inset,
      }}
    />
  );
}

export function SectionLabel({ children }: { children: React.ReactNode }) {
  const theme = useTheme();
  return (
    <Txt
      size={13}
      weight="600"
      color={theme.colors.textSecondary}
      style={{ paddingHorizontal: 16, paddingTop: 18, paddingBottom: 6 }}
    >
      {children}
    </Txt>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    minHeight: 54,
    paddingHorizontal: 14,
    paddingVertical: 8,
  },
  iconWrap: {
    width: 30,
    height: 30,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
  },
  body: { flex: 1 },
});
