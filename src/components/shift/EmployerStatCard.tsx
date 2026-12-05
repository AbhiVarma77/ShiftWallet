import { View } from 'react-native';

import { Text } from '@/components/ui/Text';
import { useTheme } from '@/theme/ThemeProvider';

/** White card with a 4px top border in the employer colour: name, amount, hours. */
export function EmployerStatCard({ name, color, amount, hours }: { name: string; color: string; amount: string; hours: string }) {
  const t = useTheme();
  return (
    <View
      accessible
      accessibilityLabel={`${name}: ${amount}, ${hours}`}
      style={[
        {
          flex: 1,
          minWidth: 0,
          backgroundColor: t.colors.card,
          borderRadius: t.radius.lg,
          borderWidth: 1,
          borderColor: t.colors.border,
          borderTopWidth: 4,
          borderTopColor: color,
          padding: t.spacing.md,
          gap: 4,
        },
        t.scheme === 'light' && t.shadows.card,
      ]}>
      <Text variant="meta" color="textTertiary" numberOfLines={1}>
        {name}
      </Text>
      <Text variant="stat" numeric numberOfLines={1} adjustsFontSizeToFit style={{ fontSize: 18, lineHeight: 24 }}>
        {amount}
      </Text>
      <Text variant="caption" color="textTertiary" numeric>
        {hours}
      </Text>
    </View>
  );
}
