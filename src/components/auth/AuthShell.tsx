import type { ReactNode } from 'react';
import { KeyboardAvoidingView, Platform, ScrollView, useWindowDimensions, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Logo } from '@/components/brand/Logo';
import { Icon } from '@/components/ui/Icon';
import { Text } from '@/components/ui/Text';
import { useTheme } from '@/theme/ThemeProvider';
import { heroCard } from '@/theme/tokens';

const POINTS = ['Every employer, every shift, in one place', 'See what you’ve earned before payday', 'Synced across your phone and the web'];

/** Form column (max 440) plus, on wide screens, the navy "All your jobs" panel. */
export function AuthShell({ children }: { children: ReactNode }) {
  const t = useTheme();
  const insets = useSafeAreaInsets();
  const { width } = useWindowDimensions();
  const wide = width >= 960;

  return (
    <KeyboardAvoidingView style={{ flex: 1, backgroundColor: t.colors.card }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <View style={{ flex: 1, flexDirection: 'row' }}>
        <ScrollView
          style={{ flex: 1 }}
          contentContainerStyle={{ flexGrow: 1, paddingTop: insets.top + t.spacing.xxl, paddingBottom: insets.bottom + t.spacing.xxxl, paddingHorizontal: t.spacing.xxl }}
          keyboardShouldPersistTaps="handled">
          <View style={{ width: '100%', maxWidth: 440, alignSelf: 'center', gap: t.spacing.xxl }}>
            <Logo />
            {children}
          </View>
        </ScrollView>
        {wide && (
          <View style={{ flex: 1, maxWidth: 640, margin: t.spacing.lg, borderRadius: t.radius.xxl, backgroundColor: heroCard.background, padding: 56, justifyContent: 'center', gap: t.spacing.xxl }}>
            <Text style={{ fontFamily: t.fonts.displayBold, fontSize: 40, lineHeight: 46, letterSpacing: -1, color: heroCard.text }}>All your jobs. One place to see your pay.</Text>
            <View style={{ gap: t.spacing.lg }}>
              {POINTS.map((p) => (
                <View key={p} style={{ flexDirection: 'row', alignItems: 'center', gap: t.spacing.md }}>
                  <Icon name="check" size={22} color={heroCard.progress} strokeWidth={2.5} />
                  <Text variant="bodyLarge" style={{ color: heroCard.textMutedAlt }}>
                    {p}
                  </Text>
                </View>
              ))}
            </View>
            <View style={{ borderRadius: t.radius.xl, backgroundColor: heroCard.track, padding: t.spacing.xl, gap: 4, maxWidth: 360 }}>
              <Text variant="meta" style={{ color: heroCard.textMuted }}>
                Track hours and pay for
              </Text>
              <Text style={{ fontFamily: t.fonts.displayBold, fontSize: 26, lineHeight: 32, color: heroCard.text }}>as many jobs as you work</Text>
            </View>
          </View>
        )}
      </View>
    </KeyboardAvoidingView>
  );
}

/** "or with email" divider. */
export function AuthDivider({ label }: { label: string }) {
  const t = useTheme();
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: t.spacing.md }}>
      <View style={{ flex: 1, height: 1, backgroundColor: t.colors.border }} />
      <Text variant="meta" color="textTertiary">
        {label}
      </Text>
      <View style={{ flex: 1, height: 1, backgroundColor: t.colors.border }} />
    </View>
  );
}
