/**
 * Sign-in screen
 * ─────────────
 * Supports:
 *  • Email + password (with "Forgot password?" → emailed reset code)
 *  • Social sign-in: Google, Apple, Microsoft, GitHub, Facebook
 *    (components/auth/SocialSignIn — only providers enabled in Supabase show)
 */
import { router } from 'expo-router';
import * as WebBrowser from 'expo-web-browser';
import { useState } from 'react';
import { Pressable, View } from 'react-native';

import { AuthDivider, AuthShell } from '@/components/auth/AuthShell';
import { SocialSignIn } from '@/components/auth/SocialSignIn';
import { Button } from '@/components/ui/Button';
import { PasswordField, TextField } from '@/components/ui/Controls';
import { showAlert } from '@/components/ui/Dialog';
import { Icon } from '@/components/ui/Icon';
import { TextLink } from '@/components/ui/Layout';
import { Text } from '@/components/ui/Text';
import { isSupabaseConfigured, supabase } from '@/lib/supabase';
import { authErrorMessage } from '@/services/authService';
import { useTheme } from '@/theme/ThemeProvider';

// Required for OAuth redirect handling on mobile.
WebBrowser.maybeCompleteAuthSession();

export default function SignIn() {
  const t = useTheme();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);

  const handleEmailSignIn = async () => {
    if (!email.trim() || !password) {
      await showAlert('Missing fields', 'Please enter your email and password.');
      return;
    }
    setLoading(true);
    try {
      const { error } = await supabase.auth.signInWithPassword({ email: email.trim(), password });
      if (error) throw error;
      // Auth state listener in _layout.tsx will redirect automatically.
    } catch (e: unknown) {
      await showAlert('Sign-in failed', authErrorMessage(e));
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthShell>
      <View style={{ gap: 6 }}>
        <Text style={{ fontFamily: t.fonts.displayBold, fontSize: 32, lineHeight: 38, letterSpacing: -0.8, color: t.colors.text }} accessibilityRole="header">
          Welcome back
        </Text>
        <Text variant="bodyLarge" color="textSecondary">
          Log in to pick up where you left off.
        </Text>
      </View>

      {!isSupabaseConfigured && (
        <View style={{ padding: 14, borderRadius: t.radius.md, backgroundColor: t.colors.warningMuted, flexDirection: 'row', gap: 10, alignItems: 'flex-start' }}>
          <Icon name="warning" size={18} color={t.colors.warning} />
          <Text variant="small" style={{ flex: 1, color: t.colors.warning }}>
            Accounts are not set up yet. Add the Supabase URL and key to .env.local to enable sign-in.
          </Text>
        </View>
      )}

      <SocialSignIn mode="sign-in" disabled={loading} />
      <AuthDivider label="or with email" />

      <View style={{ gap: t.spacing.lg }}>
        <TextField label="Email" value={email} onChangeText={setEmail} placeholder="you@example.com" keyboardType="email-address" autoCapitalize="none" autoCorrect={false} autoComplete="email" testID="signin-email" />
        <View style={{ gap: t.spacing.sm }}>
          <PasswordField label="Password" value={password} onChangeText={setPassword} autoComplete="current-password" onSubmitEditing={handleEmailSignIn} testID="signin-password" />
          <View style={{ alignSelf: 'flex-end' }}>
            <TextLink label="Forgot password?" onPress={() => router.push({ pathname: '/auth/forgot-password', params: email.trim() ? { email: email.trim() } : {} })} />
          </View>
        </View>
        <Button label="Log in" size="lg" fullWidth onPress={handleEmailSignIn} loading={loading} testID="signin-submit" />
      </View>

      <View style={{ flexDirection: 'row', justifyContent: 'center', alignItems: 'center', gap: 6, flexWrap: 'wrap' }}>
        <Text variant="small" color="textSecondary">
          Don’t have an account?
        </Text>
        <Pressable accessibilityRole="link" onPress={() => router.push('/auth/sign-up')} hitSlop={12}>
          <Text variant="smallStrong" color="accent">
            Create account
          </Text>
        </Pressable>
      </View>
    </AuthShell>
  );
}
