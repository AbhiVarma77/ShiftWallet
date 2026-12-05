/**
 * Onboarding after sign-up (step 1 is creating the account):
 *  2. Add your first employer (or skip).
 *  3. You're all set (web only; the phone app goes straight in after step 2).
 */
import { router } from 'expo-router';
import { useState } from 'react';
import { KeyboardAvoidingView, Platform, ScrollView, View } from 'react-native';
import Animated, { FadeInDown } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Logo } from '@/components/brand/Logo';
import { Button } from '@/components/ui/Button';
import { ColorSwatches, StepProgress, TextField } from '@/components/ui/Controls';
import { Icon } from '@/components/ui/Icon';
import { Card, ErrorBanner, TextLink } from '@/components/ui/Layout';
import { Text } from '@/components/ui/Text';
import { useDb, useMutation } from '@/hooks/data';
import { displayNameFromUser } from '@/services/authService';
import { createJob } from '@/services/jobService';
import { useAuthStore } from '@/store/authStore';
import { useSettingsStore } from '@/store/settingsStore';
import { useTheme } from '@/theme/ThemeProvider';
import { JOB_COLORS } from '@/theme/tokens';
import type { Job } from '@/types/domain';
import { formatMoney } from '@/utils/money';

export default function Onboarding() {
  const t = useTheme();
  const db = useDb();
  const insets = useSafeAreaInsets();
  const user = useAuthStore((s) => s.user);
  const currency = useSettingsStore((s) => s.settings.defaultCurrency);
  const update = useSettingsStore((s) => s.update);
  const [step, setStep] = useState<2 | 3>(2);
  const [name, setName] = useState('');
  const [rate, setRate] = useState('');
  const [color, setColor] = useState<string>(JOB_COLORS[0]);
  const [created, setCreated] = useState<Job | null>(null);

  const finish = async (then?: () => void) => {
    await update(db, 'onboardingComplete', true);
    router.replace('/(tabs)');
    then?.();
  };

  const rateValue = rate.trim().replace(/^£/, '').replace(',', '.');
  const rateOk = /^\d+(\.\d{1,2})?$/.test(rateValue);
  const save = useMutation((d) => createJob(d, { companyName: name, hourlyRate: rateValue, currency, color }));
  const submit = async () => {
    const job = await save.run().catch(() => undefined);
    if (!job) return;
    if (Platform.OS === 'web') {
      setCreated(job);
      setStep(3);
    } else {
      await finish();
    }
  };

  const firstName = displayNameFromUser(user, { fallbackToEmail: false }).split(' ')[0];

  return (
    <KeyboardAvoidingView style={{ flex: 1, backgroundColor: t.colors.background }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <View style={{ paddingTop: insets.top + t.spacing.md, paddingHorizontal: t.spacing.xl, paddingBottom: t.spacing.md, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', backgroundColor: t.colors.card, borderBottomWidth: 1, borderBottomColor: t.colors.border }}>
        <Logo size={28} />
        {step === 2 && <TextLink label="Skip for now" accessibilityLabel="Skip adding an employer for now" onPress={() => finish()} />}
      </View>

      <ScrollView contentContainerStyle={{ padding: t.spacing.xl, paddingBottom: insets.bottom + t.spacing.xxxl, gap: t.spacing.xl, width: '100%', maxWidth: 560, alignSelf: 'center' }} keyboardShouldPersistTaps="handled">
        <StepProgress step={step} />

        {step === 2 ? (
          <Animated.View key="employer" entering={FadeInDown.duration(200)}>
            <Card style={{ gap: t.spacing.xl, padding: t.spacing.xl }}>
              <View style={{ gap: 6 }}>
                <Text variant="title" accessibilityRole="header">
                  Where do you work?
                </Text>
                <Text variant="small" color="textSecondary">
                  Add your first employer. You can add more, and change these details, at any time.
                </Text>
              </View>
              <TextField label="Employer name" value={name} onChangeText={setName} placeholder="e.g. Corner Café" autoCapitalize="words" testID="onboarding-employer" />
              <TextField
                label={`Hourly rate (${currencySymbol(currency)})`}
                value={rate}
                onChangeText={setRate}
                keyboardType="decimal-pad"
                placeholder="11.40"
                error={rate && !rateOk ? 'Enter an amount like 11.40' : null}
                testID="onboarding-rate"
              />
              <View style={{ gap: t.spacing.sm }}>
                <Text variant="label">Colour for this job</Text>
                <ColorSwatches label="Colour for this job" colors={JOB_COLORS} value={color} onChange={setColor} />
              </View>

              {/* Live preview */}
              <View style={{ gap: t.spacing.sm }}>
                <Text variant="caption" color="textTertiary">
                  Preview
                </Text>
                <View style={{ flexDirection: 'row', alignItems: 'center', gap: t.spacing.md, padding: t.spacing.md, borderRadius: t.radius.lg, backgroundColor: t.colors.background }}>
                  <View style={{ width: 6, height: 36, borderRadius: 999, backgroundColor: color }} />
                  <View style={{ flex: 1 }}>
                    <Text variant="bodyStrong" numberOfLines={1}>
                      {name.trim() || 'Your employer'}
                    </Text>
                    <Text variant="meta" color="textTertiary">
                      {rateOk ? `${formatMoney(rateValue, currency)}/hr` : 'Hourly rate'}
                    </Text>
                  </View>
                </View>
              </View>

              {save.error && <ErrorBanner message={save.error} />}
              <Button label="Continue" size="lg" fullWidth disabled={!name.trim() || !rateOk} loading={save.pending} onPress={submit} testID="onboarding-continue" />
            </Card>
          </Animated.View>
        ) : (
          <Animated.View key="done" entering={FadeInDown.duration(200)} style={{ gap: t.spacing.xl }}>
            <Card style={{ gap: t.spacing.xl, padding: t.spacing.xl, alignItems: 'stretch' }}>
              <View style={{ width: 64, height: 64, borderRadius: 32, backgroundColor: t.colors.positiveMuted, alignItems: 'center', justifyContent: 'center', alignSelf: 'center' }}>
                <Icon name="check" size={32} color={t.colors.positiveText} strokeWidth={2.5} />
              </View>
              <Text variant="title" align="center" accessibilityRole="header">
                You’re all set{firstName ? `, ${firstName}` : ''}
              </Text>
              {created && (
                <View style={{ flexDirection: 'row', alignItems: 'center', gap: t.spacing.md, padding: t.spacing.md, borderRadius: t.radius.lg, backgroundColor: t.colors.background }}>
                  <View style={{ width: 6, height: 36, borderRadius: 999, backgroundColor: created.color }} />
                  <View style={{ flex: 1 }}>
                    <Text variant="bodyStrong" numberOfLines={1}>
                      {created.companyName}
                    </Text>
                    <Text variant="meta" color="textTertiary">
                      {formatMoney(rateValue, currency)}/hr
                    </Text>
                  </View>
                  <TextLink label="Edit" accessibilityLabel={`Edit ${created.companyName}`} onPress={() => finish(() => router.push({ pathname: '/jobs/form', params: { id: created.id } }))} />
                </View>
              )}
              <Button label="Go to ShiftWallet" size="lg" fullWidth onPress={() => finish()} testID="onboarding-finish" />
              <View style={{ gap: t.spacing.sm, padding: t.spacing.lg, borderRadius: t.radius.lg, backgroundColor: t.colors.background }}>
                <Text variant="smallStrong">Get the phone app</Text>
                <Text variant="meta" color="textTertiary">
                  ShiftWallet for iPhone and Android is coming soon. Your account and shifts will be waiting when it arrives.
                </Text>
              </View>
            </Card>
            <View style={{ flexDirection: 'row', justifyContent: 'center', alignItems: 'center', gap: 6, flexWrap: 'wrap' }}>
              <Text variant="small" color="textSecondary">
                Want to add another job first?
              </Text>
              <TextLink label="Add employer" onPress={() => finish(() => router.push('/jobs/form'))} />
            </View>
          </Animated.View>
        )}
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

function currencySymbol(currency: string): string {
  try {
    return new Intl.NumberFormat('en-GB', { style: 'currency', currency }).formatToParts(0).find((p) => p.type === 'currency')?.value ?? currency;
  } catch {
    return currency;
  }
}
