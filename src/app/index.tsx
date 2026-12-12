import { Redirect } from 'expo-router';
import { useEffect, useState } from 'react';
import { Platform } from 'react-native';

import { Loading } from '@/components/ui/Layout';
import { useAuthStore } from '@/store/authStore';
import { useSettingsStore } from '@/store/settingsStore';
import { useSyncStore } from '@/store/syncStore';

/** Longest we hold the entry screen for the first sync before carrying on (e.g. a slow network). */
const FIRST_SYNC_WAIT_MS = 6_000;

/** Entry: sign up / sign in first, then onboarding (once), then the app. */
export default function Index() {
  const status = useAuthStore((s) => s.status);
  const onboardingDone = useSettingsStore((s) => s.settings.onboardingComplete);
  const synced = useSyncStore((s) => s.settled);
  const [gaveUp, setGaveUp] = useState(false);

  // An existing account on a new device hasn't downloaded its settings yet, so
  // "onboarding not done" may just mean "not synced yet". Wait for the first
  // sync before sending anyone to onboarding.
  const waiting = status === 'authenticated' && !onboardingDone && !synced && !gaveUp;
  useEffect(() => {
    if (!waiting) return;
    const t = setTimeout(() => setGaveUp(true), FIRST_SYNC_WAIT_MS);
    return () => clearTimeout(t);
  }, [waiting]);

  if (status === 'loading') return null;
  // Website visitors see the landing page first; the phone app goes straight to sign-up.
  if (status === 'unauthenticated') return <Redirect href={Platform.OS === 'web' ? '/welcome' : '/auth/sign-up'} />;
  if (waiting) return <Loading />;
  return <Redirect href={onboardingDone ? '/(tabs)' : '/onboarding'} />;
}
