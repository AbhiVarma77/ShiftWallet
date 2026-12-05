import { useState } from 'react';
import { Platform, Pressable, ScrollView, TextInput, type TextInputProps, View, type ViewStyle } from 'react-native';

import { useTheme } from '@/theme/ThemeProvider';
import { brand, HIT_TARGET, JOB_COLOR_NAMES } from '@/theme/tokens';

import { Icon } from './Icon';
import { Text } from './Text';

/** Label above, 48px input, 1.5px border, navy focus ring. */
export function TextField({ label, error, hint, style, ...rest }: TextInputProps & { label: string; error?: string | null; hint?: string }) {
  const t = useTheme();
  const [focused, setFocused] = useState(false);
  return (
    <View style={{ gap: 6 }}>
      <Text variant="label">{label}</Text>
      <TextInput
        accessibilityLabel={label}
        placeholderTextColor={t.colors.textTertiary}
        selectionColor={t.colors.accent}
        onFocus={(e) => {
          setFocused(true);
          rest.onFocus?.(e);
        }}
        onBlur={(e) => {
          setFocused(false);
          rest.onBlur?.(e);
        }}
        {...rest}
        style={[
          t.typography.body,
          {
            minHeight: 48,
            paddingHorizontal: 14,
            paddingVertical: t.spacing.sm,
            borderRadius: t.radius.md,
            backgroundColor: t.colors.card,
            color: t.colors.text,
            borderWidth: 1.5,
            borderColor: error ? t.colors.danger : focused ? t.colors.accent : t.colors.borderStrong,
          },
          focused && !error && Platform.OS === 'web' && ({ boxShadow: `0 0 0 3px ${t.colors.accentMuted}` } as object),
          // Our border already shows focus; drop the browser's default ring.
          Platform.OS === 'web' && ({ outlineStyle: 'none' } as object),
          style,
        ]}
      />
      {error ? (
        <Text variant="caption" color="danger">
          {error}
        </Text>
      ) : hint ? (
        <Text variant="caption" color="textTertiary">
          {hint}
        </Text>
      ) : null}
    </View>
  );
}

/** TextField with a show/hide toggle. */
export function PasswordField(props: Omit<TextInputProps, 'secureTextEntry'> & { label: string; error?: string | null; hint?: string }) {
  const t = useTheme();
  const [visible, setVisible] = useState(false);
  return (
    <View>
      <TextField {...props} secureTextEntry={!visible} style={[{ paddingRight: 52 }, props.style]} />
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={visible ? 'Hide password' : 'Show password'}
        onPress={() => setVisible((v) => !v)}
        style={{ position: 'absolute', right: 2, top: 26, width: HIT_TARGET, height: 48, alignItems: 'center', justifyContent: 'center' }}>
        <Icon name={visible ? 'eye-off' : 'eye'} size={20} color={t.colors.iconInactive} />
      </Pressable>
    </View>
  );
}

/** Grey track, white selected segment. For 2–4 mutually exclusive options. */
export function Segmented<T extends string>({
  options,
  value,
  onChange,
  label,
}: {
  options: { value: T; label: string }[];
  value: T;
  onChange: (v: T) => void;
  label?: string;
}) {
  const t = useTheme();
  return (
    <View
      accessibilityRole="radiogroup"
      accessibilityLabel={label}
      style={{ flexDirection: 'row', backgroundColor: t.colors.border, borderRadius: t.radius.lg, padding: 4 }}>
      {options.map((o) => {
        const selected = o.value === value;
        return (
          <Pressable
            key={o.value}
            accessibilityRole="radio"
            accessibilityState={{ selected }}
            accessibilityLabel={o.label}
            onPress={() => onChange(o.value)}
            style={[
              {
                flex: 1,
                minHeight: 36,
                alignItems: 'center',
                justifyContent: 'center',
                borderRadius: t.radius.sm,
                backgroundColor: selected ? t.colors.card : 'transparent',
              },
              selected && t.shadows.segment,
              Platform.OS === 'web' && ({ transition: 'background-color 150ms ease' } as object),
            ]}>
            <Text variant="smallStrong" color={selected ? 'accent' : 'textSecondary'}>
              {o.label}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
}

/** One selectable pill. Selected = navy fill, otherwise white with an input border. */
export function Pill({
  label,
  selected,
  onPress,
  color,
  shape = 'pill',
  style,
  accessibilityLabel,
}: {
  label: string;
  selected: boolean;
  onPress: () => void;
  color?: string;
  shape?: 'pill' | 'grid';
  style?: ViewStyle;
  accessibilityLabel?: string;
}) {
  const t = useTheme();
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ selected }}
      accessibilityLabel={accessibilityLabel ?? label}
      onPress={onPress}
      style={({ pressed }) => [
        {
          minHeight: HIT_TARGET,
          flexDirection: 'row',
          alignItems: 'center',
          justifyContent: 'center',
          gap: 8,
          paddingHorizontal: t.spacing.lg,
          borderRadius: shape === 'grid' ? t.radius.md : t.radius.pill,
          backgroundColor: selected ? t.colors.accent : pressed ? t.colors.surface : t.colors.card,
          borderWidth: 1.5,
          borderColor: selected ? t.colors.accent : t.colors.borderStrong,
        },
        style,
      ]}>
      {color && <View style={{ width: 10, height: 10, borderRadius: 5, backgroundColor: color }} />}
      <Text variant="smallStrong" style={{ color: selected ? t.colors.onAccent : t.colors.accent }} numberOfLines={1}>
        {label}
      </Text>
    </Pressable>
  );
}

/** Horizontally scrolling row of pills (filters). */
export function ChipRow<T extends string>({ options, value, onChange }: { options: { value: T; label: string; color?: string }[]; value: T; onChange: (v: T) => void }) {
  const t = useTheme();
  return (
    <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: t.spacing.sm }}>
      {options.map((o) => (
        <Pill
          key={o.value}
          label={o.label}
          color={o.color}
          selected={o.value === value}
          onPress={() => onChange(o.value)}
          accessibilityLabel={`Filter: ${o.label}`}
        />
      ))}
    </ScrollView>
  );
}

/** 44px colour circles with a white border; the selected one gets a dark outer ring. */
export function ColorSwatches({ colors, value, onChange, label }: { colors: readonly string[]; value: string; onChange: (c: string) => void; label: string }) {
  const t = useTheme();
  return (
    <View accessibilityRole="radiogroup" accessibilityLabel={label} style={{ flexDirection: 'row', flexWrap: 'wrap', gap: t.spacing.md }}>
      {colors.map((c) => {
        const selected = value.toLowerCase() === c.toLowerCase();
        return (
          <Pressable
            key={c}
            accessibilityRole="radio"
            accessibilityState={{ selected }}
            accessibilityLabel={JOB_COLOR_NAMES[c] ?? c}
            onPress={() => onChange(c)}
            style={{
              width: HIT_TARGET + 6,
              height: HIT_TARGET + 6,
              borderRadius: 999,
              alignItems: 'center',
              justifyContent: 'center',
              borderWidth: 2.5,
              borderColor: selected ? t.colors.text : 'transparent',
            }}>
            <View style={{ width: HIT_TARGET, height: HIT_TARGET, borderRadius: 999, backgroundColor: c, borderWidth: 3, borderColor: t.colors.card }} />
          </Pressable>
        );
      })}
    </View>
  );
}

/** 52×32 switch. On = navy, off = input border colour. */
export function Switch({ value, onValueChange, label, disabled }: { value: boolean; onValueChange: (v: boolean) => void; label: string; disabled?: boolean }) {
  const t = useTheme();
  return (
    <Pressable
      accessibilityRole="switch"
      accessibilityLabel={label}
      accessibilityState={{ checked: value, disabled: !!disabled }}
      onPress={() => !disabled && onValueChange(!value)}
      hitSlop={6}
      style={[
        {
          width: 52,
          height: 32,
          borderRadius: 999,
          padding: 3,
          justifyContent: 'center',
          backgroundColor: value ? t.colors.accent : t.colors.borderStrong,
          opacity: disabled ? 0.5 : 1,
        },
        Platform.OS === 'web' && ({ transition: 'background-color 150ms ease' } as object),
      ]}>
      <View
        style={[
          { width: 26, height: 26, borderRadius: 13, backgroundColor: brand.bg, transform: [{ translateX: value ? 20 : 0 }] },
          t.shadows.segment,
          Platform.OS === 'web' && ({ transition: 'transform 150ms ease' } as object),
        ]}
      />
    </Pressable>
  );
}

/** 8px rounded progress bar. */
export function ProgressBar({ progress, color, trackColor, label }: { progress: number; color?: string; trackColor?: string; label?: string }) {
  const t = useTheme();
  const p = Math.max(0, Math.min(1, progress));
  return (
    <View
      accessibilityRole="progressbar"
      accessibilityLabel={label}
      accessibilityValue={{ min: 0, max: 100, now: Math.round(p * 100) }}
      style={{ height: 8, borderRadius: 999, backgroundColor: trackColor ?? t.colors.surface, overflow: 'hidden' }}>
      <View style={{ width: `${p * 100}%`, height: '100%', borderRadius: 999, backgroundColor: color ?? t.colors.positive }} />
    </View>
  );
}

/** "Step x of 3" eyebrow plus segmented progress. */
export function StepProgress({ step, total = 3 }: { step: number; total?: number }) {
  const t = useTheme();
  return (
    <View style={{ gap: t.spacing.sm }} accessible accessibilityRole="progressbar" accessibilityLabel={`Step ${step} of ${total}`}>
      <Text variant="smallStrong" color="positiveText">
        Step {step} of {total}
      </Text>
      <View style={{ flexDirection: 'row', gap: 6 }}>
        {Array.from({ length: total }, (_, i) => (
          <View key={i} style={{ flex: 1, height: 6, borderRadius: 999, backgroundColor: i < step ? t.colors.accent : t.colors.stepTrack }} />
        ))}
      </View>
    </View>
  );
}

export function Stat({ label, value, sub }: { label: string; value: string; sub?: string }) {
  const t = useTheme();
  return (
    <View style={{ flex: 1, gap: t.spacing.xxs }} accessible accessibilityLabel={`${label}: ${value}${sub ? `, ${sub}` : ''}`}>
      <Text variant="meta" color="textTertiary">
        {label}
      </Text>
      <Text variant="stat" numeric adjustsFontSizeToFit numberOfLines={1}>
        {value}
      </Text>
      {sub && (
        <Text variant="caption" color="textTertiary" numeric>
          {sub}
        </Text>
      )}
    </View>
  );
}
