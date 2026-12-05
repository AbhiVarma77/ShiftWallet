import { router, useSegments } from 'expo-router';
import { Platform } from 'react-native';
import { useEffect } from 'react';

import { useAuthStore } from '@/store/authStore';

/**
 * An account is required. Signed-out users can only see the auth screens
 * (sign-up first); once signed in they're sent into the app and can't land
 * back on the auth screens. `auth/callback` is exempt: it finishes sign-in.
 * `auth/forgot-password` is exempt too: entering the reset code signs the
 * user in, but they still need to stay to choose the new password.
 */
export function useAuthGate() {
  const status = useAuthStore((s) => s.status);
  const segments = useSegments() as string[];
  const inAuth = segments[0] === 'auth';
  const onCallback = inAuth && (segments[1] === 'callback' || segments[1] === 'forgot-password');
  // The public landing page handles its own redirects (see app/welcome.tsx).
  const onLanding = segments[0] === 'welcome';

  useEffect(() => {
    if (status === 'loading' || onCallback || onLanding) return;
    if (status === 'unauthenticated' && !inAuth) router.replace(Platform.OS === 'web' ? '/welcome' : '/auth/sign-up');
    else if (status === 'authenticated' && inAuth) router.replace('/');
  }, [status, inAuth, onCallback, onLanding]);
}
