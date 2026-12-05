/**
 * Forgot password
 * ───────────────
 * 1. Email  — the user enters the email they signed up with; we send a code.
 * 2. Code   — they type the code from the email (signs them in for recovery).
 * 3. Password — they choose a new password, then go straight into the app.
 *
 * The auth gate leaves this screen alone (see useAuthGate) because step 2
 * signs the user in before they have set the new password.
 */
import { router, useLocalSearchParams } from 'expo-router';
import { useEffect, useState } from 'react';
import { KeyboardAvoidingView, Platform, Pressable, ScrollView, StyleSheet, View } from 'react-native';
import Animated, { FadeInDown } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Button } from '@/components/ui/Button';
import { TextField } from '@/components/ui/Controls';
import { Icon } from '@/components/ui/Icon';
import { ErrorBanner } from '@/components/ui/Layout';
import { Text } from '@/components/ui/Text';
import { requestPasswordReset, verifyResetCode } from '@/services/authService';
import { changePassword } from '@/services/profileService';
import { useTheme } from '@/theme/ThemeProvider';

type Step = 'email' | 'code' | 'password' | 'done';

/** Supabase lets one email ask for a code once a minute. */
const RESEND_SECONDS = 60;

const message = (e: unknown) => (e instanceof Error ? e.message : 'Something went wrong. Please try again.');

export default function ForgotPassword() {
  const t = useTheme();
  const c = t.colors;
  const insets = useSafeAreaInsets();
  const params = useLocalSearchParams<{ email?: string }>();

  const [step, setStep] = useState<Step>('email');
  const [email, setEmail] = useState(typeof params.email === 'string' ? params.email : '');
  const [code, setCode] = useState('');
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [resendIn, setResendIn] = useState(0);

  useEffect(() => {
    if (resendIn <= 0) return;
    const id = setTimeout(() => setResendIn((s) => s - 1), 1000);
    return () => clearTimeout(id);
  }, [resendIn]);

  const run = async (fn: () => Promise<void>) => {
    setBusy(true);
    setError(null);
    try {
      await fn();
    } catch (e) {
      setError(message(e));
    } finally {
      setBusy(false);
    }
  };

  const sendCode = () =>
    run(async () => {
      const address = await requestPasswordReset(email);
      setEmail(address);
      setCode('');
      setResendIn(RESEND_SECONDS);
      setNotice(step === 'code' ? 'A new code is on its way.' : null);
      setStep('code');
    });

  const checkCode = () =>
    run(async () => {
      await verifyResetCode(email, code);
      setNotice(null);
      setStep('password');
    });

  const savePassword = () =>
    run(async () => {
      await changePassword(password, confirm);
      setStep('done');
    });

  const goBack = () => {
    setError(null);
    setNotice(null);
    if (step === 'code') setStep('email');
    else if (router.canGoBack()) router.back();
    else router.replace('/auth/sign-in');
  };

  const header = {
    email: { icon: 'lock' as const, title: 'Forgot password?', body: 'Enter the email address you signed up with and we’ll send you a code to reset your password.' },
    code: { icon: 'email' as const, title: 'Check your email', body: `If an account exists for ${email}, we’ve sent it a code. Enter it below. It can take a minute to arrive — check your spam folder too.` },
    password: { icon: 'lock' as const, title: 'Set a new password', body: 'Choose a new password for your account. You’ll use it the next time you sign in.' },
    done: { icon: 'check' as const, title: 'Password changed', body: 'Your new password is saved and you’re signed in.' },
  }[step];

  return (
    <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <ScrollView
        contentContainerStyle={[styles.scroll, { paddingTop: insets.top + 24, paddingBottom: insets.bottom + 32, backgroundColor: c.background }]}
        keyboardShouldPersistTaps="handled"
      >
        {step !== 'password' && step !== 'done' && (
          <Pressable onPress={goBack} style={styles.back} hitSlop={12} accessibilityRole="button" accessibilityLabel="Back">
            <Icon name="back" size={22} color={c.text} />
          </Pressable>
        )}

        <Animated.View key={step} entering={FadeInDown.duration(350)} style={{ gap: 20, marginTop: 16 }}>
          <View style={[styles.badge, { backgroundColor: c.accentMuted }]}>
            <Icon name={header.icon} size={26} color={c.accent} />
          </View>
          <View style={{ gap: 6 }}>
            <Text variant="display">{header.title}</Text>
            <Text variant="body" color="textSecondary">
              {header.body}
            </Text>
          </View>

          {notice && (
            <Text variant="caption" color="accent">
              {notice}
            </Text>
          )}
          {error && <ErrorBanner message={error} />}

          {step === 'email' && (
            <>
              <TextField
                label="Email address"
                value={email}
                onChangeText={setEmail}
                keyboardType="email-address"
                autoCapitalize="none"
                autoCorrect={false}
                autoComplete="email"
                placeholder="you@gmail.com"
                onSubmitEditing={sendCode}
                testID="reset-email"
              />
              <Button label="Send code" size="lg" fullWidth loading={busy} onPress={sendCode} />
            </>
          )}

          {step === 'code' && (
            <>
              <TextField
                label="Code"
                value={code}
                onChangeText={(v) => setCode(v.replace(/[^0-9]/g, '').slice(0, 10))}
                keyboardType="number-pad"
                autoComplete="one-time-code"
                textContentType="oneTimeCode"
                placeholder="123456"
                maxLength={10}
                onSubmitEditing={checkCode}
                style={{ letterSpacing: 4, fontSize: 20 }}
                testID="reset-code"
              />
              <Button label="Verify code" size="lg" fullWidth loading={busy} onPress={checkCode} />
              <View style={{ alignItems: 'center', gap: 6 }}>
                <Pressable onPress={sendCode} disabled={busy || resendIn > 0} hitSlop={8}>
                  <Text variant="bodyStrong" color={resendIn > 0 ? 'textTertiary' : 'accent'}>
                    {resendIn > 0 ? `Resend code in ${resendIn}s` : 'Resend code'}
                  </Text>
                </Pressable>
                <Pressable onPress={goBack} hitSlop={8}>
                  <Text variant="caption" color="textTertiary">
                    Use a different email
                  </Text>
                </Pressable>
              </View>
            </>
          )}

          {step === 'password' && (
            <>
              <TextField
                label="New password"
                value={password}
                onChangeText={setPassword}
                secureTextEntry
                autoComplete="new-password"
                placeholder="At least 8 characters"
                testID="reset-password"
              />
              <TextField
                label="Confirm new password"
                value={confirm}
                onChangeText={setConfirm}
                secureTextEntry
                autoComplete="new-password"
                onSubmitEditing={savePassword}
                testID="reset-password-confirm"
              />
              <Button label="Save new password" size="lg" fullWidth loading={busy} onPress={savePassword} />
            </>
          )}

          {step === 'done' && <Button label="Continue to ShiftWallet" size="lg" fullWidth onPress={() => router.replace('/')} />}
        </Animated.View>

        {step === 'email' && (
          <View style={{ marginTop: 32, alignItems: 'center', gap: 4 }}>
            <Text variant="caption" color="textTertiary">
              Remembered it?
            </Text>
            <Pressable onPress={() => router.replace('/auth/sign-in')} hitSlop={8}>
              <Text variant="bodyStrong" color="accent">
                Back to sign in
              </Text>
            </Pressable>
          </View>
        )}
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  scroll: { paddingHorizontal: 24, flexGrow: 1 },
  back: { marginBottom: 8 },
  badge: { width: 56, height: 56, borderRadius: 28, alignItems: 'center', justifyContent: 'center' },
});
