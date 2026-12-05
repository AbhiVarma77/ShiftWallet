/**
 * Social sign-in (Google, Apple, Microsoft, GitHub, Facebook) shared by the
 * sign-in and sign-up screens. A first social sign-in creates the account;
 * Supabase then fills `public.profiles` from it (see the profiles migration).
 *
 * OAuth flow (PKCE — see `flowType` in lib/supabase.ts):
 *  • Native: open Supabase's authorize URL in an auth session browser, wait for
 *    the redirect back to `shiftwallet://auth/callback?code=…`, exchange the code.
 *  • Web: full-page redirect to Supabase; the `/auth/callback` route finishes
 *    the exchange. (A popup can't report back here because the web preview is
 *    cross-origin isolated, which severs `window.opener`.)
 * Apple on iOS uses the native sheet instead (signInWithAppleNative).
 */
import type { Provider, User } from '@supabase/supabase-js';
import * as AppleAuthentication from 'expo-apple-authentication';
import * as AuthSession from 'expo-auth-session';
import * as WebBrowser from 'expo-web-browser';
import { Platform } from 'react-native';
import { z } from 'zod';

import { isSupabaseConfigured, supabase, supabaseAnonKey, supabaseUrl } from '@/lib/supabase';

import { DomainError } from './errors';

export const OAUTH_CALLBACK_PATH = 'auth/callback';

/** Social providers the app knows how to show. Order = order on screen. */
export const SOCIAL_PROVIDERS = ['google', 'apple', 'azure', 'github', 'facebook'] as const satisfies readonly Provider[];
export type SocialProvider = (typeof SOCIAL_PROVIDERS)[number];

export const PROVIDER_LABELS: Record<string, string> = {
  email: 'Email & password',
  google: 'Google',
  apple: 'Apple',
  azure: 'Microsoft',
  github: 'GitHub',
  facebook: 'Facebook',
};

/** Extra OAuth scopes some providers need before they return an email address. */
const PROVIDER_SCOPES: Partial<Record<SocialProvider, string>> = {
  azure: 'email openid profile',
  github: 'read:user user:email',
  facebook: 'email public_profile',
};

/** Shown when the server settings can't be read: what the app offered before. */
export const DEFAULT_PROVIDERS: SocialProvider[] = ['google', 'apple'];

export function oauthRedirectUrl(): string {
  return AuthSession.makeRedirectUri({ path: OAUTH_CALLBACK_PATH });
}

/** Reads params from both the query string and the hash fragment. */
export function parseCallbackParams(url: string): Record<string, string> {
  const params: Record<string, string> = {};
  const parts: string[] = [];
  const q = url.indexOf('?');
  const h = url.indexOf('#');
  if (q !== -1) parts.push(url.slice(q + 1, h > q ? h : undefined));
  if (h !== -1) parts.push(url.slice(h + 1));
  for (const part of parts) {
    for (const pair of part.split('&')) {
      if (!pair) continue;
      const [k, v = ''] = pair.split('=');
      params[decodeURIComponent(k)] = decodeURIComponent(v.replace(/\+/g, ' '));
    }
  }
  return params;
}

/** Turns the redirect URL into a Supabase session. Throws on provider errors. */
export async function completeOAuthFromUrl(url: string): Promise<void> {
  const p = parseCallbackParams(url);
  if (p.error || p.error_description) {
    throw new DomainError('oauth_failed', p.error_description || p.error);
  }
  if (p.code) {
    const { error } = await supabase.auth.exchangeCodeForSession(p.code);
    if (error) throw error;
    return;
  }
  if (p.access_token && p.refresh_token) {
    const { error } = await supabase.auth.setSession({ access_token: p.access_token, refresh_token: p.refresh_token });
    if (error) throw error;
    return;
  }
  throw new DomainError('oauth_failed', 'The sign-in provider did not return a sign-in code. Please try again.');
}

async function fetchExternalSettings(): Promise<Record<string, boolean> | null> {
  try {
    const res = await fetch(`${supabaseUrl}/auth/v1/settings`, { headers: { apikey: supabaseAnonKey } });
    if (!res.ok) return null;
    const body = (await res.json()) as { external?: Record<string, boolean> };
    return body.external ?? null;
  } catch {
    return null;
  }
}

/**
 * Asks Supabase whether a sign-in method is switched on, so we can explain a
 * disabled provider instead of sending the user to a raw JSON error page.
 * Returns null if the check itself fails (then we just try).
 */
export async function isProviderEnabled(provider: SocialProvider): Promise<boolean | null> {
  const external = await fetchExternalSettings();
  return external ? (external[provider] ?? null) : null;
}

/**
 * The social buttons to show: every provider switched on in Supabase, in
 * display order. Falls back to DEFAULT_PROVIDERS when the check fails, so an
 * offline start still offers the usual buttons.
 */
export async function fetchEnabledProviders(): Promise<SocialProvider[]> {
  if (!isSupabaseConfigured) return DEFAULT_PROVIDERS;
  const external = await fetchExternalSettings();
  if (!external) return DEFAULT_PROVIDERS;
  return SOCIAL_PROVIDERS.filter((p) => external[p] === true);
}

function assertConfigured() {
  if (!isSupabaseConfigured) {
    throw new DomainError(
      'auth_not_configured',
      'Cloud accounts are not set up yet. Add EXPO_PUBLIC_SUPABASE_URL and EXPO_PUBLIC_SUPABASE_ANON_KEY to .env.local and restart the dev server.',
    );
  }
}

/**
 * Starts OAuth sign-in with any provider. Signing in for the first time
 * creates the account. Resolves `true` when signed in, `false` if the user
 * closed the browser. On web the page navigates away and this never resolves
 * meaningfully.
 */
export async function signInWithProvider(provider: SocialProvider): Promise<boolean> {
  assertConfigured();
  const label = PROVIDER_LABELS[provider];

  if ((await isProviderEnabled(provider)) === false) {
    throw new DomainError(
      'provider_disabled',
      `${label} sign-in is not switched on for this app yet. Please use another option for now. (Developer: enable ${label} under Authentication → Sign In / Providers in Supabase.)`,
    );
  }

  const redirectTo = oauthRedirectUrl();
  const scopes = PROVIDER_SCOPES[provider];

  if (Platform.OS === 'web') {
    const { error } = await supabase.auth.signInWithOAuth({ provider, options: { redirectTo, scopes } });
    if (error) throw error;
    return false;
  }

  const { data, error } = await supabase.auth.signInWithOAuth({
    provider,
    options: { redirectTo, scopes, skipBrowserRedirect: true },
  });
  if (error) throw error;
  if (!data.url) throw new DomainError('oauth_failed', `Could not start ${label} sign-in.`);

  const result = await WebBrowser.openAuthSessionAsync(data.url, redirectTo);
  if (result.type !== 'success') return false;

  await completeOAuthFromUrl(result.url);
  return true;
}

/**
 * Native Apple sign-in (iOS). Apple only shares the user's name on the very
 * first authorisation, so we save it onto the account straight away.
 * Resolves `false` if the user dismissed the sheet.
 */
export async function signInWithAppleNative(): Promise<boolean> {
  assertConfigured();
  let credential: AppleAuthentication.AppleAuthenticationCredential;
  try {
    credential = await AppleAuthentication.signInAsync({
      requestedScopes: [
        AppleAuthentication.AppleAuthenticationScope.FULL_NAME,
        AppleAuthentication.AppleAuthenticationScope.EMAIL,
      ],
    });
  } catch (e: unknown) {
    if ((e as { code?: string }).code === 'ERR_REQUEST_CANCELED') return false;
    throw e;
  }
  if (!credential.identityToken) throw new DomainError('oauth_failed', 'Apple did not return a sign-in token.');

  const { data, error } = await supabase.auth.signInWithIdToken({ provider: 'apple', token: credential.identityToken });
  if (error) throw error;

  const fullName = [credential.fullName?.givenName, credential.fullName?.familyName].filter(Boolean).join(' ').trim();
  if (fullName && !displayNameFromUser(data.user, { fallbackToEmail: false })) {
    // Best effort: a failure here must not undo a successful sign-in.
    await supabase.auth.updateUser({ data: { full_name: fullName } }).catch(() => {});
  }
  return true;
}

/**
 * The best display name an account has. Each provider names it differently:
 * email sign-up and Google → full_name, Microsoft/Facebook → name,
 * GitHub → name or user_name.
 */
export function displayNameFromUser(user: User | null | undefined, { fallbackToEmail = true } = {}): string {
  const meta = (user?.user_metadata ?? {}) as Record<string, unknown>;
  for (const key of ['full_name', 'name', 'user_name', 'preferred_username']) {
    const v = meta[key];
    if (typeof v === 'string' && v.trim()) return v.trim();
  }
  return fallbackToEmail ? (user?.email ?? '') : '';
}

// ── Forgot password (email code) ─────────────────────────────────────────────
// 1. requestPasswordReset(email) — Supabase emails a one-time code.
// 2. verifyResetCode(email, code) — the code signs the user in for recovery.
// 3. profileService.changePassword(...) — saves the new password.
// The "Reset Password" email template in Supabase must include {{ .Token }}
// so the email carries the code.

const resetEmailSchema = z.string().trim().toLowerCase().email('Enter a valid email address.');
/** Supabase codes are 6 digits by default (configurable up to 10). */
const resetCodeSchema = z
  .string()
  .transform((v) => v.replace(/\s+/g, ''))
  .pipe(z.string().regex(/^\d{6,10}$/, 'Enter the code from the email (numbers only).'));

export function normaliseResetEmail(email: string): string {
  const parsed = resetEmailSchema.safeParse(email);
  if (!parsed.success) throw new DomainError('invalid_email', parsed.error.issues[0]?.message ?? 'Enter a valid email address.');
  return parsed.data;
}

function friendlyAuthError(e: { message?: string; status?: number; code?: string }, fallback: string): never {
  const msg = e.message ?? '';
  if (/fetch|network/i.test(msg)) throw new DomainError('offline', "Can't reach the server. Check your connection and try again.");
  if (e.status === 429 || /rate limit|security purposes/i.test(msg)) {
    throw new DomainError('rate_limited', 'Please wait a minute before asking for another code.');
  }
  throw new DomainError('auth_failed', msg || fallback);
}

/**
 * Emails a password-reset code. For privacy Supabase answers the same whether
 * or not an account exists, so nobody can probe which emails are registered;
 * only a real account actually receives the code.
 */
export async function requestPasswordReset(email: string): Promise<string> {
  assertConfigured();
  const address = normaliseResetEmail(email);
  try {
    const { error } = await supabase.auth.resetPasswordForEmail(address);
    if (error) friendlyAuthError(error, "Couldn't send the code. Please try again.");
  } catch (e) {
    if (e instanceof DomainError) throw e;
    friendlyAuthError(e as Error, "Couldn't send the code. Please try again.");
  }
  return address;
}

/** Checks the emailed code; on success the user is signed in so they can set a new password. */
export async function verifyResetCode(email: string, code: string): Promise<void> {
  assertConfigured();
  const parsed = resetCodeSchema.safeParse(code);
  if (!parsed.success) throw new DomainError('invalid_code', parsed.error.issues[0]?.message ?? 'Enter the code from the email.');
  try {
    const { error } = await supabase.auth.verifyOtp({ email: normaliseResetEmail(email), token: parsed.data, type: 'recovery' });
    if (error) {
      if (/expired|invalid/i.test(error.message)) {
        throw new DomainError('invalid_code', 'That code is wrong or has expired. Check the email or ask for a new code.');
      }
      friendlyAuthError(error, "Couldn't check the code. Please try again.");
    }
  } catch (e) {
    if (e instanceof DomainError) throw e;
    friendlyAuthError(e as Error, "Couldn't check the code. Please try again.");
  }
}

/** User-facing text for an auth error; "Failed to fetch" means the server can't be reached. */
export function authErrorMessage(e: unknown): string {
  const msg = e instanceof Error ? e.message : '';
  if (/failed to fetch|network request failed|load failed/i.test(msg)) {
    return "Can't reach the ShiftWallet server. Check your internet connection and try again. If this keeps happening, the app's server may be offline.";
  }
  return msg || 'Please try again.';
}
