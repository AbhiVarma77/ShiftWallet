import { Image } from 'expo-image';
import { View } from 'react-native';

import { Text } from '@/components/ui/Text';
import { useTheme } from '@/theme/ThemeProvider';
import { textOn } from '@/theme/tokens';
import type { Job } from '@/types/domain';

/** Company logo if one is set, otherwise the first letter on the job's colour. */
export function JobAvatar({ job, size = 40 }: { job: Pick<Job, 'companyName' | 'companyLogo' | 'color'>; size?: number }) {
  const t = useTheme();
  const radius = Math.round(size * 0.3);
  if (job.companyLogo) {
    return (
      <Image
        source={{ uri: job.companyLogo }}
        accessibilityIgnoresInvertColors
        style={{ width: size, height: size, borderRadius: radius, backgroundColor: t.colors.surface }}
        contentFit="cover"
      />
    );
  }
  return (
    <View style={{ width: size, height: size, borderRadius: radius, backgroundColor: job.color, alignItems: 'center', justifyContent: 'center' }}>
      <Text style={{ color: textOn(job.color), fontFamily: t.fonts.displayBold, fontSize: size * 0.45 }}>
        {(job.companyName.trim()[0] ?? '?').toUpperCase()}
      </Text>
    </View>
  );
}
