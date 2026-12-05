import { router } from 'expo-router';
import { type ReactNode, useEffect } from 'react';
import { ActivityIndicator, Pressable, RefreshControl, ScrollView, StyleSheet, View, type ViewStyle } from 'react-native';
import Animated, { useAnimatedStyle, useReducedMotion, useSharedValue, withRepeat, withTiming } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { useTheme } from '@/theme/ThemeProvider';
import { HIT_TARGET } from '@/theme/tokens';

import { Icon, type IconName } from './Icon';
import { Text } from './Text';

/** Breathing room above the tab bar (its raised + button overlaps by 24px). */
export const TAB_BAR_SPACE = 40;

/** Scrollable screen: subtle background, 20px gutters, optional title row. */
export function Screen({
  title,
  subtitle,
  back,
  right,
  children,
  scroll = true,
  onRefresh,
  refreshing,
  contentStyle,
  inTabs = true,
}: {
  title?: string;
  subtitle?: string;
  back?: boolean;
  right?: ReactNode;
  children: ReactNode;
  scroll?: boolean;
  onRefresh?: () => void;
  refreshing?: boolean;
  contentStyle?: ViewStyle;
  /** Leave room for the tab bar (screens outside the tabs pass false). */
  inTabs?: boolean;
}) {
  const t = useTheme();
  const insets = useSafeAreaInsets();
  const header = (title || back || right) && (
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: t.spacing.md, marginBottom: 18 }}>
      {back && <IconButton icon="back" label="Go back" onPress={() => (router.canGoBack() ? router.back() : router.replace('/'))} />}
      <View style={{ flex: 1, gap: 2 }}>
        {title && (
          <Text variant="display" accessibilityRole="header" numberOfLines={2}>
            {title}
          </Text>
        )}
        {subtitle && (
          <Text variant="small" color="textTertiary">
            {subtitle}
          </Text>
        )}
      </View>
      {right}
    </View>
  );
  const padding: ViewStyle = {
    paddingTop: insets.top + t.spacing.lg,
    paddingBottom: insets.bottom + (inTabs && !back ? TAB_BAR_SPACE : t.spacing.xxxl),
    paddingHorizontal: t.spacing.xl,
    width: '100%',
    maxWidth: 720,
    alignSelf: 'center',
  };
  if (!scroll) {
    return (
      <View style={{ flex: 1, backgroundColor: t.colors.background }}>
        <View style={[{ flex: 1 }, padding, contentStyle]}>
          {header}
          {children}
        </View>
      </View>
    );
  }
  return (
    <ScrollView
      style={{ flex: 1, backgroundColor: t.colors.background }}
      contentContainerStyle={[padding, contentStyle]}
      keyboardShouldPersistTaps="handled"
      refreshControl={onRefresh ? <RefreshControl refreshing={!!refreshing} onRefresh={onRefresh} tintColor={t.colors.accent} /> : undefined}>
      {header}
      {children}
    </ScrollView>
  );
}

/** White card, radius 18, 16px padding, hairline border and a very soft shadow. */
export function Card({ children, style, padded = true }: { children: ReactNode; style?: ViewStyle; padded?: boolean }) {
  const t = useTheme();
  return (
    <View
      style={[
        {
          backgroundColor: t.colors.card,
          borderRadius: t.radius.card,
          borderWidth: 1,
          borderColor: t.colors.border,
          padding: padded ? t.spacing.lg : 0,
        },
        t.scheme === 'light' && t.shadows.card,
        style,
      ]}>
      {children}
    </View>
  );
}

/** Section with an 18px title and an optional link on the right. */
export function Section({ title, action, children, style }: { title: string; action?: ReactNode; children: ReactNode; style?: ViewStyle }) {
  const t = useTheme();
  return (
    <View style={[{ marginTop: 18, gap: t.spacing.md }, style]}>
      <View style={styles.headerRow}>
        <Text variant="heading" accessibilityRole="header">
          {title}
        </Text>
        {action}
      </View>
      {children}
    </View>
  );
}

/** Small uppercase label used above grouped lists. */
export function GroupLabel({ children }: { children: string }) {
  const t = useTheme();
  return (
    <Text variant="overline" color="textTertiary" style={{ textTransform: 'uppercase', marginTop: t.spacing.xxl, marginBottom: t.spacing.sm, marginLeft: 4 }} accessibilityRole="header">
      {children}
    </Text>
  );
}

/** Navy text link ("See all", "Details", "Manage"). */
export function TextLink({ label, onPress, accessibilityLabel, color }: { label: string; onPress: () => void; accessibilityLabel?: string; color?: string }) {
  const t = useTheme();
  return (
    <Pressable
      accessibilityRole="link"
      accessibilityLabel={accessibilityLabel ?? label}
      onPress={onPress}
      hitSlop={12}
      style={({ pressed }) => ({ minHeight: HIT_TARGET - 12, justifyContent: 'center', opacity: pressed ? 0.6 : 1 })}>
      <Text variant="smallStrong" style={{ color: color ?? t.colors.accent }}>
        {label}
      </Text>
    </Pressable>
  );
}

export function IconButton({ icon, label, onPress, tone = 'default', size = HIT_TARGET }: { icon: IconName; label: string; onPress: () => void; tone?: 'default' | 'accent'; size?: number }) {
  const t = useTheme();
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      onPress={onPress}
      hitSlop={Math.max(0, (HIT_TARGET - size) / 2)}
      style={({ pressed }) => ({
        width: size,
        height: size,
        borderRadius: t.radius.md,
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor: tone === 'accent' ? t.colors.accent : pressed ? t.colors.surface : t.colors.card,
        borderWidth: tone === 'accent' ? 0 : 1,
        borderColor: t.colors.border,
      })}>
      <Icon name={icon} size={20} color={tone === 'accent' ? t.colors.onAccent : t.colors.accent} />
    </Pressable>
  );
}

export function ListRow({
  title,
  subtitle,
  value,
  valueSub,
  leading,
  trailing,
  onPress,
  showChevron = !!onPress,
  last,
  testID,
}: {
  title: string;
  subtitle?: string;
  value?: string;
  valueSub?: string;
  leading?: ReactNode;
  trailing?: ReactNode;
  onPress?: () => void;
  showChevron?: boolean;
  last?: boolean;
  testID?: string;
}) {
  const t = useTheme();
  const body = (
    <View
      style={[
        styles.row,
        {
          minHeight: HIT_TARGET + 12,
          paddingVertical: t.spacing.md,
          gap: t.spacing.md,
          borderBottomWidth: last ? 0 : 1,
          borderBottomColor: t.colors.divider,
        },
      ]}>
      {leading}
      <View style={{ flex: 1, gap: 2 }}>
        <Text variant="bodyStrong" numberOfLines={1}>
          {title}
        </Text>
        {subtitle && (
          <Text variant="meta" color="textTertiary" numberOfLines={2}>
            {subtitle}
          </Text>
        )}
      </View>
      {(value || valueSub) && (
        <View style={{ alignItems: 'flex-end', gap: 2 }}>
          {value && (
            <Text variant="smallStrong" numeric>
              {value}
            </Text>
          )}
          {valueSub && (
            <Text variant="caption" color="textTertiary" numeric>
              {valueSub}
            </Text>
          )}
        </View>
      )}
      {trailing}
      {showChevron && <Icon name="chevronRight" size={18} color={t.colors.iconInactive} />}
    </View>
  );
  if (!onPress) return body;
  return (
    <Pressable
      testID={testID}
      accessibilityRole="button"
      accessibilityLabel={[title, subtitle, value].filter(Boolean).join(', ')}
      onPress={onPress}
      style={({ pressed }) => ({ opacity: pressed ? 0.6 : 1 })}>
      {body}
    </Pressable>
  );
}

/** 40–48px tinted square holding an icon. */
export function IconTile({ icon, size = 40, color, background }: { icon: IconName; size?: number; color?: string; background?: string }) {
  const t = useTheme();
  return (
    <View style={{ width: size, height: size, borderRadius: t.radius.md, backgroundColor: background ?? t.colors.accentMuted, alignItems: 'center', justifyContent: 'center' }}>
      <Icon name={icon} size={Math.round(size * 0.5)} color={color ?? t.colors.accent} />
    </View>
  );
}

export function EmptyState({ icon, title, message, action }: { icon: IconName; title: string; message: string; action?: ReactNode }) {
  const t = useTheme();
  return (
    <View style={{ alignItems: 'center', paddingVertical: t.spacing.xxxl, paddingHorizontal: t.spacing.xl, gap: t.spacing.md }}>
      <IconTile icon={icon} size={56} />
      <Text variant="heading" align="center">
        {title}
      </Text>
      <Text variant="small" color="textSecondary" align="center">
        {message}
      </Text>
      {action && <View style={{ marginTop: t.spacing.sm }}>{action}</View>}
    </View>
  );
}

export function Loading() {
  const t = useTheme();
  return (
    <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', backgroundColor: t.colors.background }}>
      <ActivityIndicator color={t.colors.accent} />
    </View>
  );
}

/** Pulsing placeholder in the shape of the content that is loading. */
export function Skeleton({ height = 16, width = '100%', radius, style }: { height?: number; width?: ViewStyle['width']; radius?: number; style?: ViewStyle }) {
  const t = useTheme();
  const reduce = useReducedMotion();
  const o = useSharedValue(1);
  useEffect(() => {
    if (!reduce) o.value = withRepeat(withTiming(0.5, { duration: 800 }), -1, true);
  }, [o, reduce]);
  const anim = useAnimatedStyle(() => ({ opacity: o.value }));
  return <Animated.View aria-hidden style={[{ height, width, borderRadius: radius ?? t.radius.sm, backgroundColor: t.colors.surface }, anim, style]} />;
}

/** A card-shaped skeleton with a few lines. */
export function SkeletonCard({ lines = 3, height }: { lines?: number; height?: number }) {
  const t = useTheme();
  return (
    <Card style={{ gap: t.spacing.md, minHeight: height }}>
      <Skeleton width="40%" height={14} />
      {Array.from({ length: lines }, (_, i) => (
        <Skeleton key={i} width={i === lines - 1 ? '70%' : '100%'} height={18} />
      ))}
    </Card>
  );
}

export function ErrorBanner({ message }: { message: string }) {
  const t = useTheme();
  return (
    <View accessibilityRole="alert" style={{ flexDirection: 'row', gap: t.spacing.sm, alignItems: 'center', backgroundColor: t.colors.dangerMuted, padding: t.spacing.md, borderRadius: t.radius.md }}>
      <Icon name="warning" size={18} color={t.colors.danger} />
      <Text variant="small" color="danger" style={{ flex: 1 }}>
        {message}
      </Text>
    </View>
  );
}

export function JobDot({ color, size = 10 }: { color: string; size?: number }) {
  return <View style={{ width: size, height: size, borderRadius: size / 2, backgroundColor: color }} />;
}

const styles = StyleSheet.create({
  headerRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  row: { flexDirection: 'row', alignItems: 'center' },
});
