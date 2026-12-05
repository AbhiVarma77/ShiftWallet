jest.mock('@/lib/supabase', () => ({ isSupabaseConfigured: false, supabase: { auth: {} }, supabaseUrl: 'https://x.supabase.co', supabaseAnonKey: 'k' }));
jest.mock('expo-web-browser', () => ({}));
jest.mock('expo-auth-session', () => ({ makeRedirectUri: () => 'shiftwallet://auth/callback' }));
jest.mock('expo-apple-authentication', () => ({}));
jest.mock('react-native', () => ({ Platform: { OS: 'web' } }));

import type { User } from '@supabase/supabase-js';

import {
  completeOAuthFromUrl,
  DEFAULT_PROVIDERS,
  displayNameFromUser,
  fetchEnabledProviders,
  isProviderEnabled,
  parseCallbackParams,
  requestPasswordReset,
  signInWithProvider,
  verifyResetCode,
} from '@/services/authService';

describe('parseCallbackParams', () => {
  it('reads the PKCE code from the query string', () => {
    expect(parseCallbackParams('shiftwallet://auth/callback?code=abc-123')).toEqual({ code: 'abc-123' });
  });

  it('reads tokens from the hash fragment', () => {
    expect(parseCallbackParams('http://localhost:8083/auth/callback#access_token=a&refresh_token=r')).toEqual({
      access_token: 'a',
      refresh_token: 'r',
    });
  });

  it('merges query and hash and decodes values', () => {
    expect(parseCallbackParams('x://cb?error=access_denied#error_description=User+denied%20access')).toEqual({
      error: 'access_denied',
      error_description: 'User denied access',
    });
  });

  it('returns empty for a bare URL', () => {
    expect(parseCallbackParams('shiftwallet://auth/callback')).toEqual({});
  });
});

describe('completeOAuthFromUrl', () => {
  it('surfaces provider errors', async () => {
    await expect(completeOAuthFromUrl('x://cb?error_description=Unsupported+provider')).rejects.toThrow('Unsupported provider');
  });

  it('rejects a redirect with no code or tokens', async () => {
    await expect(completeOAuthFromUrl('x://cb')).rejects.toThrow(/did not return/);
  });
});

describe('signInWithProvider', () => {
  it('explains missing Supabase config instead of opening a dead URL', async () => {
    await expect(signInWithProvider('google')).rejects.toThrow(/\.env\.local/);
  });
});

describe('provider availability', () => {
  const mockSupabase = jest.requireMock<{ isSupabaseConfigured: boolean }>('@/lib/supabase');
  const realFetch = global.fetch;
  afterEach(() => {
    global.fetch = realFetch;
    mockSupabase.isSupabaseConfigured = false;
  });

  it('reads provider status from Supabase settings', async () => {
    global.fetch = jest.fn(async () => ({ ok: true, json: async () => ({ external: { google: false, email: true } }) })) as unknown as typeof fetch;
    expect(await isProviderEnabled('google')).toBe(false);
  });

  it('explains instead of opening the raw "provider is not enabled" page', async () => {
    mockSupabase.isSupabaseConfigured = true;
    global.fetch = jest.fn(async () => ({ ok: true, json: async () => ({ external: { google: false } }) })) as unknown as typeof fetch;
    await expect(signInWithProvider('google')).rejects.toThrow(/Google sign-in is not switched on/);
  });

  it('names the provider the user picked', async () => {
    mockSupabase.isSupabaseConfigured = true;
    global.fetch = jest.fn(async () => ({ ok: true, json: async () => ({ external: { azure: false } }) })) as unknown as typeof fetch;
    await expect(signInWithProvider('azure')).rejects.toThrow(/Microsoft sign-in is not switched on/);
  });

  it('starts OAuth for an enabled provider with the scopes it needs', async () => {
    mockSupabase.isSupabaseConfigured = true;
    const signInWithOAuth = jest.fn(async () => ({ data: {}, error: null }));
    jest.requireMock<{ supabase: { auth: Record<string, unknown> } }>('@/lib/supabase').supabase.auth.signInWithOAuth = signInWithOAuth;
    global.fetch = jest.fn(async () => ({ ok: true, json: async () => ({ external: { github: true } }) })) as unknown as typeof fetch;
    await signInWithProvider('github');
    expect(signInWithOAuth).toHaveBeenCalledWith({
      provider: 'github',
      options: { redirectTo: 'shiftwallet://auth/callback', scopes: 'read:user user:email' },
    });
  });

  it('lists only the providers switched on, in display order', async () => {
    mockSupabase.isSupabaseConfigured = true;
    global.fetch = jest.fn(async () => ({
      ok: true,
      json: async () => ({ external: { email: true, facebook: true, google: true, apple: false, github: true, twitter: true } }),
    })) as unknown as typeof fetch;
    expect(await fetchEnabledProviders()).toEqual(['google', 'github', 'facebook']);
  });

  it('falls back to the default buttons when settings cannot be read', async () => {
    mockSupabase.isSupabaseConfigured = true;
    global.fetch = jest.fn(async () => ({ ok: false })) as unknown as typeof fetch;
    expect(await fetchEnabledProviders()).toEqual(DEFAULT_PROVIDERS);
  });

  it('treats a failed check as unknown rather than blocking', async () => {
    global.fetch = jest.fn(async () => {
      throw new Error('offline');
    }) as unknown as typeof fetch;
    expect(await isProviderEnabled('google')).toBeNull();
  });
});

describe('displayNameFromUser', () => {
  const u = (meta: Record<string, unknown>, email = 'sam@example.com') => ({ user_metadata: meta, email }) as unknown as User;

  it('reads the name each provider sends', () => {
    expect(displayNameFromUser(u({ full_name: 'Sam Rivera' }))).toBe('Sam Rivera'); // email, Google
    expect(displayNameFromUser(u({ name: 'Sam R' }))).toBe('Sam R'); // Microsoft, Facebook
    expect(displayNameFromUser(u({ user_name: 'samr' }))).toBe('samr'); // GitHub without a name
  });

  it('falls back to the email unless asked not to', () => {
    expect(displayNameFromUser(u({ full_name: '  ' }))).toBe('sam@example.com');
    expect(displayNameFromUser(u({}), { fallbackToEmail: false })).toBe('');
    expect(displayNameFromUser(null)).toBe('');
  });
});

describe('forgot password', () => {
  const mock = jest.requireMock<{ isSupabaseConfigured: boolean; supabase: { auth: Record<string, jest.Mock> } }>('@/lib/supabase');
  beforeEach(() => {
    mock.isSupabaseConfigured = true;
    mock.supabase.auth.resetPasswordForEmail = jest.fn(async () => ({ error: null }));
    mock.supabase.auth.verifyOtp = jest.fn(async () => ({ data: {}, error: null }));
  });
  afterEach(() => {
    mock.isSupabaseConfigured = false;
  });

  it('sends the code to the trimmed, lower-cased email', async () => {
    expect(await requestPasswordReset('  Sam@Gmail.com ')).toBe('sam@gmail.com');
    expect(mock.supabase.auth.resetPasswordForEmail).toHaveBeenCalledWith('sam@gmail.com');
  });

  it('rejects a bad email without calling the server', async () => {
    await expect(requestPasswordReset('not-an-email')).rejects.toThrow('Enter a valid email address.');
    expect(mock.supabase.auth.resetPasswordForEmail).not.toHaveBeenCalled();
  });

  it('explains rate limits and lost connections', async () => {
    mock.supabase.auth.resetPasswordForEmail.mockResolvedValueOnce({ error: { status: 429, message: 'email rate limit exceeded' } });
    await expect(requestPasswordReset('sam@gmail.com')).rejects.toThrow(/wait a minute/);
    mock.supabase.auth.resetPasswordForEmail.mockRejectedValueOnce(new TypeError('Failed to fetch'));
    await expect(requestPasswordReset('sam@gmail.com')).rejects.toThrow(/Can't reach the server/);
  });

  it('verifies the code as a recovery code', async () => {
    await verifyResetCode('sam@gmail.com', '123 456');
    expect(mock.supabase.auth.verifyOtp).toHaveBeenCalledWith({ email: 'sam@gmail.com', token: '123456', type: 'recovery' });
  });

  it('rejects malformed codes locally and explains wrong or expired ones', async () => {
    await expect(verifyResetCode('sam@gmail.com', '12ab')).rejects.toThrow(/numbers only/);
    expect(mock.supabase.auth.verifyOtp).not.toHaveBeenCalled();
    mock.supabase.auth.verifyOtp.mockResolvedValueOnce({ data: {}, error: { message: 'Token has expired or is invalid' } });
    await expect(verifyResetCode('sam@gmail.com', '123456')).rejects.toThrow(/wrong or has expired/);
  });
});
