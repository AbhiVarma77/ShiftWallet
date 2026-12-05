import { Redirect } from 'expo-router';
import { Platform } from 'react-native';

import { useAuthStore } from '@/store/authStore';
import { useSettingsStore } from '@/store/settingsStore';

/** Entry: sign up / sign in first, then onboarding (once), then the app. */
export default function Index() {
  const status = useAuthStore((s) => s.status);
  const onboardingDone = useSettingsStore((s) => s.settings.onboardingComplete);

  if (status === 'loading') return null;
  // Website visitors see the landing page first; the phone app goes straight to sign-up.
  if (status === 'unauthenticated') return <Redirect href={Platform.OS === 'web' ? '/welcome' : '/auth/sign-up'} />;
  return <Redirect href={onboardingDone ? '/(tabs)' : '/onboarding'} />;
}
