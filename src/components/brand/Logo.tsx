import { View } from 'react-native';
import Svg, { Circle, Line } from 'react-native-svg';

import { Text } from '@/components/ui/Text';
import { useTheme } from '@/theme/ThemeProvider';
import { brand, fonts } from '@/theme/tokens';

/** Navy rounded square with a white clock face and a green hand. */
export function LogoMark({ size = 32 }: { size?: number }) {
  return (
    <View style={{ width: size, height: size, borderRadius: (size * 9) / 32, backgroundColor: brand.navy, alignItems: 'center', justifyContent: 'center' }}>
      <Svg width={size * 0.62} height={size * 0.62} viewBox="0 0 20 20">
        <Circle cx={10} cy={10} r={8} stroke={brand.bg} strokeWidth={2} fill="none" />
        <Line x1={10} y1={10} x2={10} y2={5.5} stroke={brand.bg} strokeWidth={2} strokeLinecap="round" />
        <Line x1={10} y1={10} x2={13.5} y2={11.5} stroke={brand.green} strokeWidth={2.2} strokeLinecap="round" />
      </Svg>
    </View>
  );
}

export function Logo({ size = 32 }: { size?: number }) {
  const t = useTheme();
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }} accessible accessibilityRole="image" accessibilityLabel="ShiftWallet">
      <LogoMark size={size} />
      <Text style={{ fontFamily: t.fonts.displayBold, fontSize: size * 0.62, color: t.colors.accent, letterSpacing: -0.3 }}>ShiftWallet</Text>
    </View>
  );
}

/** Round initial avatar. */
export function Avatar({ name, size = 44 }: { name: string; size?: number }) {
  const initial = (name.trim()[0] ?? '?').toUpperCase();
  return (
    <View style={{ width: size, height: size, borderRadius: size / 2, backgroundColor: brand.navy, alignItems: 'center', justifyContent: 'center' }}>
      <Text style={{ color: brand.bg, fontFamily: fonts.displayBold, fontSize: size * 0.42 }}>{initial}</Text>
    </View>
  );
}
