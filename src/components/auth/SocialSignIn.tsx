/**
 * "Continue with …" buttons shared by the sign-in and sign-up screens.
 * Shows every provider switched on in Supabase (Google, Apple, Microsoft,
 * GitHub, Facebook). A new user who taps one gets an account created on the
 * spot; a returning user is signed in to their existing account.
 */
import * as AppleAuthentication from 'expo-apple-authentication';
import { router } from 'expo-router';
import { useEffect, useState } from 'react';
import { ActivityIndicator, Platform, Pressable, StyleSheet, View } from 'react-native';

import { showAlert } from '@/components/ui/Dialog';
import { Text } from '@/components/ui/Text';
import {
  authErrorMessage,
  DEFAULT_PROVIDERS,
  fetchEnabledProviders,
  PROVIDER_LABELS,
  signInWithAppleNative,
  signInWithProvider,
  type SocialProvider,
} from '@/services/authService';
import { useTheme } from '@/theme/ThemeProvider';

/** Brand mark without an SVG dependency: a coloured letter on a tile. */
const BRAND: Record<SocialProvider, { mark: string; color: string }> = {
  google: { mark: 'G', color: '#4285F4' },
  apple: { mark: 'A', color: '#A2AAAD' },
  azure: { mark: 'M', color: '#00A4EF' },
  github: { mark: 'GH', color: '#8B949E' },
  facebook: { mark: 'f', color: '#1877F2' },
};

export function SocialSignIn({ mode, disabled }: { mode: 'sign-in' | 'sign-up'; disabled?: boolean }) {
  const t = useTheme();
  const c = t.colors;
  const [providers, setProviders] = useState<SocialProvider[]>(DEFAULT_PROVIDERS);
  const [busy, setBusy] = useState<SocialProvider | null>(null);
  const [appleNative, setAppleNative] = useState(false);

  useEffect(() => {
    let alive = true;
    fetchEnabledProviders().then((p) => alive && setProviders(p));
    if (Platform.OS === 'ios') AppleAuthentication.isAvailableAsync().then((ok) => alive && setAppleNative(ok)).catch(() => {});
    return () => {
      alive = false;
    };
  }, []);

  const start = async (provider: SocialProvider) => {
    setBusy(provider);
    try {
      const done = provider === 'apple' && appleNative ? await signInWithAppleNative() : await signInWithProvider(provider);
      // The auth listener also redirects; this just makes it immediate.
      if (done) router.replace('/');
    } catch (e: unknown) {
      const verb = mode === 'sign-up' ? 'sign-up' : 'sign-in';
      await showAlert(`${PROVIDER_LABELS[provider]} ${verb} failed`, authErrorMessage(e));
    } finally {
      setBusy(null);
    }
  };

  if (!providers.length) return null;

  return (
    <View style={{ gap: 12 }}>
      {providers.map((p) => {
        if (p === 'apple' && appleNative) {
          // Apple's guidelines require their own button for the native flow.
          return (
            <AppleAuthentication.AppleAuthenticationButton
              key={p}
              buttonType={
                mode === 'sign-up'
                  ? AppleAuthentication.AppleAuthenticationButtonType.SIGN_UP
                  : AppleAuthentication.AppleAuthenticationButtonType.SIGN_IN
              }
              buttonStyle={
                t.scheme === 'dark'
                  ? AppleAuthentication.AppleAuthenticationButtonStyle.WHITE
                  : AppleAuthentication.AppleAuthenticationButtonStyle.BLACK
              }
              cornerRadius={t.radius.md}
              style={{ width: '100%', height: 52, opacity: disabled || busy ? 0.5 : 1 }}
              onPress={() => !disabled && !busy && start(p)}
            />
          );
        }
        const brand = BRAND[p];
        return (
          <Pressable
            key={p}
            onPress={() => start(p)}
            disabled={disabled || busy !== null}
            accessibilityRole="button"
            accessibilityLabel={`Continue with ${PROVIDER_LABELS[p]}`}
            testID={`oauth-${p}`}
            style={({ pressed }) => [
              styles.btn,
              { backgroundColor: pressed ? c.surface : c.card, borderColor: c.borderStrong, opacity: disabled || (busy && busy !== p) ? 0.5 : 1 },
            ]}
          >
            {busy === p ? (
              <ActivityIndicator color={c.text} />
            ) : (
              <View style={styles.mark}>
                <Text style={{ fontSize: brand.mark.length > 1 ? 12 : 16, fontFamily: 'Inter_700Bold', color: brand.color }}>{brand.mark}</Text>
              </View>
            )}
            <Text variant="button" color="accent">
              Continue with {PROVIDER_LABELS[p]}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  btn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
    minHeight: 52,
    borderRadius: 12,
    borderWidth: 1.5,
  },
  mark: { width: 20, height: 20, alignItems: 'center', justifyContent: 'center' },
});
