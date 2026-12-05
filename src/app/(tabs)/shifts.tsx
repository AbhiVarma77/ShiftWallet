import { router } from 'expo-router';
import { useMemo, useState } from 'react';
import { Pressable, View } from 'react-native';

import { shiftTimeLabel } from '@/components/shift/ShiftRow';
import { Button } from '@/components/ui/Button';
import { ChipRow } from '@/components/ui/Controls';
import { confirm } from '@/components/ui/Dialog';
import { Icon } from '@/components/ui/Icon';
import { Card, EmptyState, ErrorBanner, IconButton, Screen, SkeletonCard } from '@/components/ui/Layout';
import { Text } from '@/components/ui/Text';
import { useJobs, useLive, useMutation, useToday } from '@/hooks/data';
import { loadReport } from '@/services/reportService';
import { deleteShiftsOnDate } from '@/services/shiftService';
import { useSettingsStore } from '@/store/settingsStore';
import { useTheme } from '@/theme/ThemeProvider';
import type { Shift } from '@/types/domain';
import { formatCurrencyTotals, formatDate, hoursLabel, weekRangeLabel } from '@/utils/format';
import { formatMoney } from '@/utils/money';
import { addDays, daysInRange, startOfWeek } from '@/utils/time';

const ALL = '__all__';

export default function Shifts() {
  const t = useTheme();
  const today = useToday();
  const weekStartsOn = useSettingsStore((s) => s.settings.weekStartsOn);
  const currency = useSettingsStore((s) => s.settings.defaultCurrency);
  const jobs = useJobs(true);
  const [weekStart, setWeekStart] = useState(() => startOfWeek(today, weekStartsOn));
  const [selected, setSelected] = useState(today);
  const [filter, setFilter] = useState(ALL);
  const jobId = filter === ALL ? undefined : filter;
  const weekEnd = addDays(weekStart, 6);
  const days = daysInRange(weekStart, weekEnd);
  const report = useLive((db) => loadReport(db, { from: weekStart, to: weekEnd, jobId, weekStartsOn }), [weekStart, weekEnd, jobId, weekStartsOn]);
  const jobsById = useMemo(() => new Map((jobs.data ?? []).map((j) => [j.id, j])), [jobs.data]);

  const s = report.data?.summary;
  const dayShifts = (report.data?.shifts ?? []).filter((sh) => sh.shiftDate === selected);
  const daySummary = s?.byDay[selected];

  const moveWeek = (delta: number) => {
    const next = addDays(weekStart, delta * 7);
    setWeekStart(next);
    const dayIndex = days.indexOf(selected);
    setSelected(addDays(next, dayIndex < 0 ? 0 : dayIndex));
  };

  const removeDay = useMutation((db, date: string) => deleteShiftsOnDate(db, date, jobId));
  const confirmDeleteDay = async () => {
    const ok = await confirm({
      title: `Delete ${formatDate(selected, { weekday: 'long', day: 'numeric', month: 'long' })}?`,
      message: `All ${dayShifts.length} shift${dayShifts.length === 1 ? '' : 's'} on this day and their breaks will be permanently erased from every report. This cannot be undone.`,
      confirmLabel: `Delete ${dayShifts.length} shift${dayShifts.length === 1 ? '' : 's'}`,
      destructive: true,
    });
    if (ok) removeDay.run(selected).catch(() => {});
  };

  return (
    <Screen
      title="Shifts"
      subtitle={`${weekRangeLabel(weekStart, weekEnd)} ${weekEnd.slice(0, 4)}`}
      right={
        <View style={{ flexDirection: 'row', gap: t.spacing.sm }}>
          <IconButton icon="back" label="Previous week" onPress={() => moveWeek(-1)} />
          <IconButton icon="chevronRight" label="Next week" onPress={() => moveWeek(1)} />
        </View>
      }>
      {(jobs.data?.length ?? 0) > 1 && (
        <View style={{ marginBottom: t.spacing.lg }}>
          <ChipRow
            value={filter}
            onChange={setFilter}
            options={[{ value: ALL, label: 'All employers' }, ...(jobs.data ?? []).map((j) => ({ value: j.id, label: j.companyName, color: j.color }))]}
          />
        </View>
      )}

      {/* Week strip */}
      <View accessibilityRole="tablist" style={{ flexDirection: 'row', gap: 6 }}>
        {days.map((d) => {
          const isSel = d === selected;
          const has = (s?.byDay[d]?.netSeconds ?? 0) > 0 || (report.data?.shifts ?? []).some((sh) => sh.shiftDate === d);
          return (
            <Pressable
              key={d}
              accessibilityRole="tab"
              accessibilityState={{ selected: isSel }}
              accessibilityLabel={`${formatDate(d, { weekday: 'long', day: 'numeric', month: 'long' })}${has ? ', has shifts' : ''}${d === today ? ', today' : ''}`}
              onPress={() => setSelected(d)}
              style={{
                flex: 1,
                minHeight: 64,
                alignItems: 'center',
                justifyContent: 'center',
                gap: 4,
                borderRadius: t.radius.lg,
                backgroundColor: isSel ? t.colors.accent : t.colors.card,
                borderWidth: 1,
                borderColor: isSel ? t.colors.accent : d === today ? t.colors.borderStrong : t.colors.border,
              }}>
              <Text variant="caption" style={{ color: isSel ? t.colors.onAccentMuted : t.colors.textTertiary }}>
                {formatDate(d, { weekday: 'short' })}
              </Text>
              <Text variant="bodyStrong" numeric style={{ color: isSel ? t.colors.onAccent : t.colors.text, fontFamily: t.fonts.displaySemibold }}>
                {Number(d.slice(8))}
              </Text>
              <View style={{ width: 5, height: 5, borderRadius: 3, backgroundColor: has ? (isSel ? t.colors.positiveOnAccent : t.colors.positive) : 'transparent' }} />
            </Pressable>
          );
        })}
      </View>

      {/* Selected day */}
      <View style={{ marginTop: 18, flexDirection: 'row', alignItems: 'center', gap: t.spacing.md }}>
        <View style={{ flex: 1 }}>
          <Text variant="heading">{formatDate(selected, { weekday: 'long', day: 'numeric' })}</Text>
          <Text variant="meta" color="textTertiary" numeric>
            {daySummary && daySummary.netSeconds > 0 ? `${hoursLabel(daySummary.netSeconds)} · ${formatCurrencyTotals(daySummary.earnings, currency)}` : 'Day off'}
          </Text>
        </View>
        {dayShifts.length > 0 && (
          <IconButton icon="trash" label={`Delete all shifts on ${formatDate(selected, { weekday: 'long', day: 'numeric', month: 'long' })}`} onPress={confirmDeleteDay} />
        )}
      </View>

      <View style={{ marginTop: t.spacing.md, gap: t.spacing.sm }}>
        {removeDay.error && <ErrorBanner message={removeDay.error} />}
        {report.error && <ErrorBanner message="Couldn't load your shifts." />}
        {!report.data && !report.error && <SkeletonCard lines={2} />}
        {report.data && dayShifts.length === 0 && (
          <Card>
            <EmptyState icon="calendar" title="No shifts on this day." message="Worked today? Add it in a few seconds." action={<Button label="Log a shift" icon="add" onPress={() => router.push('/shifts/new')} />} />
          </Card>
        )}
        {dayShifts.map((sh) => (
          <ShiftCard key={sh.id} shift={sh} name={sh.jobId ? (jobsById.get(sh.jobId)?.companyName ?? 'Employer') : 'Unassigned shift'} color={sh.jobId ? jobsById.get(sh.jobId)?.color : undefined} />
        ))}
      </View>

      {/* Week totals */}
      {s && (
        <Card style={{ marginTop: 18, flexDirection: 'row', paddingVertical: t.spacing.lg }}>
          {[
            { label: 'Shifts', value: String(s.shiftCount) },
            { label: 'Hours', value: hoursLabel(s.netSeconds).replace(/ hrs?$/, '') },
            { label: 'Earned', value: formatCurrencyTotals(s.earnings, currency) },
          ].map((x, i) => (
            <View
              key={x.label}
              accessible
              accessibilityLabel={`Week ${x.label.toLowerCase()}: ${x.value}`}
              style={{ flex: 1, alignItems: 'center', gap: 2, borderLeftWidth: i ? 1 : 0, borderLeftColor: t.colors.divider }}>
              <Text variant="meta" color="textTertiary">
                {x.label}
              </Text>
              <Text variant="stat" numeric adjustsFontSizeToFit numberOfLines={1}>
                {x.value}
              </Text>
            </View>
          ))}
        </Card>
      )}
    </Screen>
  );
}

function ShiftCard({ shift, name, color }: { shift: Shift; name: string; color?: string }) {
  const t = useTheme();
  const pay = shift.estimatedGrossPay && shift.currency ? formatMoney(shift.estimatedGrossPay, shift.currency) : null;
  const rate = shift.hourlyRateSnapshot && shift.currency ? `${formatMoney(shift.hourlyRateSnapshot, shift.currency)}/hr` : null;
  const meta = [shiftTimeLabel(shift), hoursLabel(shift.netWorkSeconds), rate].filter(Boolean).join(' · ');
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`${name}, ${meta}${pay ? `, ${pay}` : ''}`}
      onPress={() => router.push({ pathname: '/shifts/[id]', params: { id: shift.id } })}
      style={({ pressed }) => [
        {
          backgroundColor: t.colors.card,
          borderRadius: t.radius.lg,
          borderWidth: 1,
          borderColor: t.colors.border,
          borderLeftWidth: 6,
          borderLeftColor: color ?? t.colors.barMuted,
          padding: t.spacing.lg,
          gap: 4,
          opacity: pressed ? 0.7 : 1,
        },
        t.scheme === 'light' && t.shadows.card,
      ]}>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: t.spacing.sm }}>
        <Text variant="bodyStrong" style={{ flex: 1 }} numberOfLines={1}>
          {name}
        </Text>
        {pay ? (
          <Text variant="bodyStrong" numeric>
            {pay}
          </Text>
        ) : (
          <Icon name="chevronRight" size={18} color={t.colors.iconInactive} />
        )}
      </View>
      <Text variant="meta" color="textTertiary" numeric>
        {meta}
        {shift.status !== 'completed' ? ' · in progress' : ''}
      </Text>
    </Pressable>
  );
}
