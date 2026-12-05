/**
 * Sign-up screen (step 1 of 3)
 * ────────────────────────────
 * Supports:
 *  • Email + password account creation
 *  • Social sign-up: Google, Apple, Microsoft, GitHub, Facebook
 *    (components/auth/SocialSignIn — first sign-in creates the account)
 *
 * On success Supabase sends a confirmation email; a banner guides the user.
 */
import { router } from 'expo-router';
import * as WebBrowser from 'expo-web-browser';
import { useState } from 'react';
import { Pressable, View } from 'react-native';

import { AuthDivider, AuthShell } from '@/components/auth/AuthShell';
import { SocialSignIn } from '@/components/auth/SocialSignIn';
import { Button } from '@/components/ui/Button';
import { PasswordField, StepProgress, TextField } from '@/components/ui/Controls';
import { showAlert } from '@/components/ui/Dialog';
import { Icon } from '@/components/ui/Icon';
import { IconTile } from '@/components/ui/Layout';
import { Text } from '@/components/ui/Text';
import { supabase } from '@/lib/supabase';
import { authErrorMessage, oauthRedirectUrl } from '@/services/authService';
import { useTheme } from '@/theme/ThemeProvider';

WebBrowser.maybeCompleteAuthSession();

export default function SignUp() {
  const t = useTheme();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [agreed, setAgreed] = useState(false);
  const [loading, setLoading] = useState(false);
  const [pendingConfirmation, setPendingConfirmation] = useState(false);

  const handleEmailSignUp = async () => {
    if (!name.trim()) {
      await showAlert('Missing name', 'Please enter your full name.');
      return;
    }
    if (!email.trim()) {
      await showAlert('Missing email', 'Please enter your email address.');
      return;
    }
    if (password.length < 8) {
      await showAlert('Weak password', 'Password must be at least 8 characters.');
      return;
    }
    if (password !== confirmPassword) {
      await showAlert('Passwords do not match', 'Please make sure both passwords are the same.');
      return;
    }
    if (!agreed) {
      await showAlert('Terms not accepted', 'Please agree to the Terms and Privacy Policy to create your account.');
      return;
    }

    setLoading(true);
    try {
      const { error } = await supabase.auth.signUp({
        email: email.trim(),
        password,
        options: { data: { full_name: name.trim() }, emailRedirectTo: oauthRedirectUrl() },
      });
      if (error) throw error;
      // If email confirmation is required the session won't be set yet.
      setPendingConfirmation(true);
    } catch (e: unknown) {
      await showAlert('Sign-up failed', authErrorMessage(e));
    } finally {
      setLoading(false);
    }
  };

  if (pendingConfirmation) {
    return (
      <AuthShell>
        <View style={{ gap: t.spacing.xl }}>
          <IconTile icon="email" size={56} background={t.colors.positiveMuted} color={t.colors.positiveText} />
          <View style={{ gap: 6 }}>
            <Text variant="title" accessibilityRole="header">
              Check your email
            </Text>
            <Text variant="bodyLarge" color="textSecondary">
              We sent a confirmation link to <Text variant="bodyStrong">{email}</Text>. Open it to activate your account, then come back and log in.
            </Text>
          </View>
          <Button label="Go to log in" size="lg" fullWidth onPress={() => router.replace('/auth/sign-in')} />
        </View>
      </AuthShell>
    );
  }

  return (
    <AuthShell>
      <View style={{ gap: t.spacing.lg }}>
        <StepProgress step={1} />
        <View style={{ gap: 6 }}>
          <Text style={{ fontFamily: t.fonts.displayBold, fontSize: 32, lineHeight: 38, letterSpacing: -0.8, color: t.colors.text }} accessibilityRole="header">
            Create your account
          </Text>
          <Text variant="bodyLarge" color="textSecondary">
            Free to start. Your shifts stay synced across your devices.
          </Text>
        </View>
      </View>

      <SocialSignIn mode="sign-up" disabled={loading} />
      <AuthDivider label="or with email" />

      <View style={{ gap: t.spacing.lg }}>
        <TextField label="Full name" value={name} onChangeText={setName} placeholder="Alex Morgan" autoComplete="name" autoCapitalize="words" testID="signup-name" />
        <TextField label="Email" value={email} onChangeText={setEmail} placeholder="you@example.com" keyboardType="email-address" autoCapitalize="none" autoCorrect={false} autoComplete="email" testID="signup-email" />
        <PasswordField label="Password" value={password} onChangeText={setPassword} placeholder="At least 8 characters" autoComplete="new-password" testID="signup-password" />
        <PasswordField label="Confirm password" value={confirmPassword} onChangeText={setConfirmPassword} autoComplete="new-password" testID="signup-confirm" />

        <Pressable
          accessibilityRole="checkbox"
          accessibilityState={{ checked: agreed }}
          accessibilityLabel="I agree to the Terms and Privacy Policy"
          onPress={() => setAgreed((a) => !a)}
          style={{ flexDirection: 'row', alignItems: 'center', gap: t.spacing.md, minHeight: 44 }}>
          <View
            style={{
              width: 24,
              height: 24,
              borderRadius: 6,
              borderWidth: 1.5,
              borderColor: agreed ? t.colors.accent : t.colors.borderStrong,
              backgroundColor: agreed ? t.colors.accent : t.colors.card,
              alignItems: 'center',
              justifyContent: 'center',
            }}>
            {agreed && <Icon name="check" size={16} color={t.colors.onAccent} strokeWidth={3} />}
          </View>
          <Text variant="small" color="textSecondary" style={{ flex: 1 }}>
            I agree to the <Text variant="smallStrong" color="accent">Terms</Text> and <Text variant="smallStrong" color="accent">Privacy Policy</Text>
          </Text>
        </Pressable>

        <Button label="Create account" size="lg" fullWidth onPress={handleEmailSignUp} loading={loading} testID="signup-submit" />
      </View>

      <View style={{ flexDirection: 'row', justifyContent: 'center', alignItems: 'center', gap: 6, flexWrap: 'wrap' }}>
        <Text variant="small" color="textSecondary">
          Already have an account?
        </Text>
        <Pressable accessibilityRole="link" onPress={() => router.push('/auth/sign-in')} hitSlop={12}>
          <Text variant="smallStrong" color="accent">
            Log in
          </Text>
        </Pressable>
      </View>
    </AuthShell>
  );
}
