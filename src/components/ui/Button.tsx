import * as Haptics from 'expo-haptics';
import { ActivityIndicator, Platform, Pressable, StyleSheet, View, type ViewStyle } from 'react-native';

import { useTheme } from '@/theme/ThemeProvider';
import { brand, HIT_TARGET, type Palette } from '@/theme/tokens';

import { Icon, type IconName } from './Icon';
import { Text } from './Text';

type Variant = 'primary' | 'secondary' | 'ghost' | 'danger' | 'inverse';
type Size = 'md' | 'lg';

export interface ButtonProps {
  label: string;
  onPress: () => unknown;
  variant?: Variant;
  size?: Size;
  icon?: IconName;
  loading?: boolean;
  disabled?: boolean;
  fullWidth?: boolean;
  haptic?: boolean;
  style?: ViewStyle;
  accessibilityHint?: string;
  testID?: string;
}

/**
 * primary: navy fill · secondary: white with input border · ghost: navy link
 * danger: white with red text · inverse: white fill on navy surfaces.
 */
export function Button({
  label,
  onPress,
  variant = 'primary',
  size = 'md',
  icon,
  loading,
  disabled,
  fullWidth,
  haptic = true,
  style,
  accessibilityHint,
  testID,
}: ButtonProps) {
  const t = useTheme();
  const c = t.colors;
  const palette: Record<Variant, { bg: string; pressedBg: string; fg: keyof Palette; border?: string; fgRaw?: string }> = {
    primary: { bg: c.accent, pressedBg: c.accentSecondary, fg: 'onAccent' },
    secondary: { bg: c.card, pressedBg: c.surface, fg: 'accent', border: c.borderStrong },
    ghost: { bg: 'transparent', pressedBg: c.surface, fg: 'accent' },
    danger: { bg: c.card, pressedBg: c.dangerMuted, fg: 'danger', border: c.border },
    // Sits on fixed navy cards, so it uses brand values rather than the theme.
    inverse: { bg: brand.bg, pressedBg: brand.bgTint, fg: 'accent', fgRaw: brand.navy },
  };
  const p = palette[variant];
  const fg = p.fgRaw ?? c[p.fg];
  const inactive = disabled || loading;

  return (
    <Pressable
      testID={testID}
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityHint={accessibilityHint}
      accessibilityState={{ disabled: !!inactive, busy: !!loading }}
      disabled={inactive}
      onPress={() => {
        if (haptic && Platform.OS !== 'web') Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {});
        void onPress();
      }}
      style={({ pressed }) => [
        styles.base,
        {
          minHeight: size === 'lg' ? 52 : HIT_TARGET,
          paddingVertical: size === 'lg' ? 15 : 10,
          paddingHorizontal: variant === 'ghost' ? t.spacing.sm : size === 'lg' ? t.spacing.xxl : t.spacing.lg,
          borderRadius: t.radius.md,
          backgroundColor: pressed ? p.pressedBg : p.bg,
          borderColor: p.border ?? 'transparent',
          borderWidth: p.border ? 1.5 : 0,
          opacity: inactive ? 0.5 : 1,
          alignSelf: fullWidth ? 'stretch' : 'auto',
        },
        style,
      ]}>
      {loading ? (
        <ActivityIndicator color={fg} />
      ) : (
        <View style={styles.row}>
          {icon && <Icon name={icon} size={size === 'lg' ? 20 : 18} color={fg} />}
          <Text variant={size === 'lg' ? 'button' : 'bodyStrong'} style={{ color: fg }}>
            {label}
          </Text>
        </View>
      )}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  base: { alignItems: 'center', justifyContent: 'center' },
  row: { flexDirection: 'row', alignItems: 'center', gap: 8 },
});
