import { Pressable, View, type ViewStyle } from 'react-native';

import { Icon } from '@/components/ui/Icon';
import { Text } from '@/components/ui/Text';
import { useTheme } from '@/theme/ThemeProvider';

/**
 * White card with a 4px top border in the employer colour: name, amount, hours.
 * Pass `onPress` to make it open the employer.
 */
export function EmployerStatCard({
  name,
  color,
  amount,
  hours,
  onPress,
}: {
  name: string;
  color: string;
  amount: string;
  hours: string;
  onPress?: () => void;
}) {
  const t = useTheme();
  const base: ViewStyle = {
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
  };
  const content = (
    <>
      <Text variant="meta" color="textTertiary" numberOfLines={1}>
        {name}
      </Text>
      <Text variant="stat" numeric numberOfLines={1} adjustsFontSizeToFit style={{ fontSize: 18, lineHeight: 24 }}>
        {amount}
      </Text>
      <Text variant="caption" color="textTertiary" numeric>
        {hours}
      </Text>
    </>
  );

  if (!onPress) {
    return (
      <View accessible accessibilityLabel={`${name}: ${amount}, ${hours}`} style={[base, t.scheme === 'light' && t.shadows.card]}>
        {content}
      </View>
    );
  }
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`${name}: ${amount}, ${hours}. Open employer`}
      onPress={onPress}
      style={({ pressed }) => [base, t.scheme === 'light' && t.shadows.card, pressed && { opacity: 0.85, transform: [{ scale: 0.98 }] }]}>
      {content}
    </Pressable>
  );
}

/** Dashed card that sits after the employer cards and opens "Add employer". */
export function AddJobCard({ onPress }: { onPress: () => void }) {
  const t = useTheme();
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel="Add a new job"
      testID="home-add-job"
      onPress={onPress}
      style={({ pressed }) => ({
        flex: 1,
        minWidth: 0,
        minHeight: 92,
        borderRadius: t.radius.lg,
        borderWidth: 1.5,
        borderStyle: 'dashed',
        borderColor: pressed ? t.colors.accent : t.colors.borderStrong,
        backgroundColor: pressed ? t.colors.accentMuted : 'transparent',
        alignItems: 'center',
        justifyContent: 'center',
        gap: 6,
        padding: t.spacing.md,
      })}>
      <View style={{ width: 32, height: 32, borderRadius: 16, backgroundColor: t.colors.accentMuted, alignItems: 'center', justifyContent: 'center' }}>
        <Icon name="add" size={18} color={t.colors.accent} strokeWidth={2.4} />
      </View>
      <Text variant="meta" color="accent" style={{ fontFamily: t.fonts.semibold }}>
        Add job
      </Text>
    </Pressable>
  );
}
