import { router } from 'expo-router';
import { Pressable, View } from 'react-native';

import { Text } from '@/components/ui/Text';
import { useTheme } from '@/theme/ThemeProvider';
import type { Job, Shift } from '@/types/domain';
import { formatClock, formatDate } from '@/utils/format';
import { formatMoney } from '@/utils/money';
import { formatDuration } from '@/utils/time';

export function shiftTimeLabel(s: Shift): string {
  if (s.entryType === 'manual_duration' || s.startAt == null) return formatDuration(s.netWorkSeconds);
  const start = formatClock(s.startAt, s.timezone);
  const end = s.endAt ? formatClock(s.endAt, s.timezone) : 'now';
  return `${start}–${end}`;
}

/** Presentational row: employer colour bar · name + meta · amount on the right. */
export function ShiftRowView({ name, color, meta, amount, onPress, last, testID }: { name: string; color: string; meta: string; amount: string; onPress?: () => void; last?: boolean; testID?: string }) {
  const t = useTheme();
  return (
    <Pressable
      testID={testID}
      disabled={!onPress}
      accessibilityRole={onPress ? 'button' : undefined}
      accessibilityLabel={`${name}, ${meta}, ${amount}`}
      onPress={onPress}
      style={({ pressed }) => ({
        flexDirection: 'row',
        alignItems: 'center',
        gap: t.spacing.md,
        minHeight: 60,
        paddingVertical: t.spacing.md,
        borderBottomWidth: last ? 0 : 1,
        borderBottomColor: t.colors.divider,
        opacity: pressed ? 0.6 : 1,
      })}>
      <View style={{ width: 6, alignSelf: 'stretch', minHeight: 36, borderRadius: 999, backgroundColor: color }} />
      <View style={{ flex: 1, gap: 2 }}>
        <Text variant="bodyStrong" numberOfLines={1}>
          {name}
        </Text>
        <Text variant="meta" color="textTertiary" numeric numberOfLines={1}>
          {meta}
        </Text>
      </View>
      <Text variant="smallStrong" numeric>
        {amount}
      </Text>
    </Pressable>
  );
}

/** A recorded shift as a row; opens the shift on press. */
export function ShiftRow({ shift, job, showDate = true, last }: { shift: Shift; job: Job | undefined; showDate?: boolean; last?: boolean }) {
  const t = useTheme();
  const meta = [showDate ? formatDate(shift.shiftDate, { weekday: 'short', day: 'numeric' }) : null, shiftTimeLabel(shift)].filter(Boolean).join(' · ');
  return (
    <ShiftRowView
      testID={`shift-row-${shift.id}`}
      name={job?.companyName ?? 'Unassigned shift'}
      color={job?.color ?? t.colors.barMuted}
      meta={meta}
      amount={shift.estimatedGrossPay && shift.currency ? formatMoney(shift.estimatedGrossPay, shift.currency) : formatDuration(shift.netWorkSeconds)}
      onPress={() => router.push({ pathname: '/shifts/[id]', params: { id: shift.id } })}
      last={last}
    />
  );
}
