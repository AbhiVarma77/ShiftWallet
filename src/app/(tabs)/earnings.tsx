import { router } from 'expo-router';
import { useMemo, useState } from 'react';
import { View } from 'react-native';

import { type Bar, BarChart } from '@/components/charts/BarChart';
import { ProgressBar, Segmented, Stat } from '@/components/ui/Controls';
import { Card, ErrorBanner, IconButton, IconTile, ListRow, Screen, Section, SkeletonCard } from '@/components/ui/Layout';
import { Text } from '@/components/ui/Text';
import { useJobs, useLive, useToday } from '@/hooks/data';
import { loadReport } from '@/services/reportService';
import { useSettingsStore } from '@/store/settingsStore';
import { useTheme } from '@/theme/ThemeProvider';
import { formatCurrencyTotals, formatDate, hoursLabel, weekRangeLabel } from '@/utils/format';
import { type CurrencyTotals, formatMoney } from '@/utils/money';
import { type Period, periodBuckets, periodRange, shiftAnchor } from '@/utils/periods';
import { daysInRange, formatDuration } from '@/utils/time';

type Range = Extract<Period, 'week' | 'month' | 'sixMonths'>;

/** Whole-unit label for small chart captions, e.g. "£68". */
function shortMoney(value: number, currency: string): string {
  try {
    return new Intl.NumberFormat('en-GB', { style: 'currency', currency, maximumFractionDigits: 0 }).format(value);
  } catch {
    return String(Math.round(value));
  }
}

export default function Earnings() {
  const t = useTheme();
  const weekStartsOn = useSettingsStore((s) => s.settings.weekStartsOn);
  const currency = useSettingsStore((s) => s.settings.defaultCurrency);
  const jobs = useJobs(true);
  const today = useToday();
  const [range, setRange] = useState<Range>('week');
  const [anchor, setAnchor] = useState(today);
  const { from, to } = periodRange(range, anchor, weekStartsOn);
  const report = useLive((db) => loadReport(db, { from, to, weekStartsOn }), [from, to, weekStartsOn]);
  const jobsById = useMemo(() => new Map((jobs.data ?? []).map((j) => [j.id, j])), [jobs.data]);
  const s = report.data?.summary;

  // Chart in the main currency; other currencies still show in the totals.
  const chartCurrency = s && Object.keys(s.earnings).length && !s.earnings[currency] ? Object.keys(s.earnings)[0] : currency;
  const amountIn = (totals: CurrencyTotals | undefined) => Number(totals?.[chartCurrency] ?? 0);

  const rangeLabel =
    range === 'week'
      ? `${weekRangeLabel(from, to)} ${to.slice(0, 4)}`
      : range === 'month'
        ? formatDate(from, { month: 'long', year: 'numeric' })
        : `${formatDate(from, { month: 'short' })} – ${formatDate(to, { month: 'short', year: 'numeric' })}`;

  const bars: Bar[] = useMemo(() => {
    if (!s) return [];
    return periodBuckets(range, from, to, weekStartsOn).map((b) => {
      const days = daysInRange(b.from, b.to);
      const value = days.reduce((a, d) => a + amountIn(s.byDay[d]?.earnings), 0);
      const seconds = days.reduce((a, d) => a + (s.byDay[d]?.netSeconds ?? 0), 0);
      const label =
        range === 'week' ? formatDate(b.key, { weekday: 'short' }) : range === 'month' ? `W${Number(b.from.slice(8))}` : formatDate(b.key, { month: 'short' });
      const spoken =
        range === 'week'
          ? formatDate(b.key, { weekday: 'long' })
          : range === 'month'
            ? `Week of ${formatDate(b.from, { day: 'numeric', month: 'long' })}`
            : formatDate(b.key, { month: 'long' });
      return {
        key: b.key,
        label,
        value,
        valueLabel: shortMoney(value, chartCurrency),
        detail: `${spoken}: ${formatMoney(String(value.toFixed(2)), chartCurrency)}, ${hoursLabel(seconds)}`,
        muted: b.from > today,
      };
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [s, range, from, to, weekStartsOn, today, chartCurrency]);

  const totalForShare = s ? s.byJob.reduce((a, b) => a + amountIn(b.earnings), 0) : 0;

  return (
    <Screen title="Earnings">
      <Segmented<Range>
        label="Period"
        value={range}
        onChange={(r) => {
          setRange(r);
          setAnchor(today);
        }}
        options={[
          { value: 'week', label: 'Week' },
          { value: 'month', label: 'Month' },
          { value: 'sixMonths', label: '6 months' },
        ]}
      />

      {report.error && (
        <View style={{ marginTop: t.spacing.lg }}>
          <ErrorBanner message="Couldn't build this report." />
        </View>
      )}

      {!s ? (
        <View style={{ marginTop: 18 }}>
          <SkeletonCard lines={4} height={300} />
        </View>
      ) : (
        <>
          {/* Chart card */}
          <Card style={{ marginTop: 18, gap: t.spacing.lg, padding: t.spacing.xl }}>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: t.spacing.sm }}>
              <IconButton icon="back" label="Previous period" size={36} onPress={() => setAnchor(shiftAnchor(range, anchor, -1))} />
              <Text variant="meta" color="textTertiary" align="center" style={{ flex: 1 }}>
                {rangeLabel}
              </Text>
              <IconButton icon="chevronRight" label="Next period" size={36} onPress={() => setAnchor(shiftAnchor(range, anchor, 1))} />
            </View>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: t.spacing.md }}>
              <Text
                numeric
                adjustsFontSizeToFit
                numberOfLines={1}
                style={{ flex: 1, fontFamily: t.fonts.displayBold, fontSize: 34, lineHeight: 40, letterSpacing: -1, color: t.colors.accent }}>
                {formatCurrencyTotals(s.earnings, currency)}
              </Text>
              <View style={{ backgroundColor: t.colors.positiveMuted, borderRadius: 999, paddingHorizontal: t.spacing.md, paddingVertical: 6 }}>
                <Text variant="smallStrong" color="positiveText" numeric>
                  {hoursLabel(s.netSeconds)}
                </Text>
              </View>
            </View>
            <BarChart bars={bars} summary={`Earnings for ${rangeLabel}: ${formatCurrencyTotals(s.earnings, currency)} over ${hoursLabel(s.netSeconds)}`} />
            {s.shiftCount === 0 && (
              <Text variant="small" color="textSecondary" align="center">
                No shifts in this period yet.
              </Text>
            )}
          </Card>

          {/* By employer */}
          {s.byJob.length > 0 && (
            <Section title="By employer">
              <Card style={{ gap: t.spacing.lg }}>
                {s.byJob.map((b) => {
                  const j = b.jobId ? jobsById.get(b.jobId) : undefined;
                  const name = j?.companyName ?? 'Unassigned';
                  return (
                    <View key={b.jobId ?? 'none'} style={{ gap: t.spacing.sm }}>
                      <View style={{ flexDirection: 'row', alignItems: 'center', gap: t.spacing.sm }}>
                        <Text variant="bodyStrong" style={{ flex: 1 }} numberOfLines={1}>
                          {name}
                        </Text>
                        <Text variant="bodyStrong" numeric>
                          {formatCurrencyTotals(b.earnings, j?.currency)}
                        </Text>
                      </View>
                      <ProgressBar
                        progress={totalForShare ? amountIn(b.earnings) / totalForShare : s.netSeconds ? b.netSeconds / s.netSeconds : 0}
                        color={j?.color ?? t.colors.barMuted}
                        label={`${name} share of earnings`}
                      />
                      <Text variant="caption" color="textTertiary" numeric>
                        {hoursLabel(b.netSeconds)}
                      </Text>
                    </View>
                  );
                })}
              </Card>
            </Section>
          )}

          {/* Detail stats kept from the previous analytics screen */}
          {s.shiftCount > 0 && (
            <Section title="Breakdown">
              <Card style={{ gap: t.spacing.lg }}>
                <View style={{ flexDirection: 'row', gap: t.spacing.lg }}>
                  <Stat label="Shifts" value={String(s.shiftCount)} />
                  <Stat label="Average shift" value={formatDuration(s.averageShiftSeconds)} />
                </View>
                <View style={{ flexDirection: 'row', gap: t.spacing.lg }}>
                  <Stat label="Overtime" value={formatDuration(s.overtimeSeconds)} />
                  <Stat label="Unpaid breaks" value={formatDuration(s.unpaidBreakSeconds)} />
                </View>
              </Card>
              {s.unpricedShifts > 0 && (
                <Text variant="caption" color="textTertiary">
                  {s.unpricedShifts} shift(s) have no pay rate or employer and are not included in earnings.
                </Text>
              )}
              {s.hasActive && (
                <Text variant="caption" color="positiveText">
                  Includes a shift still in progress.
                </Text>
              )}
            </Section>
          )}

          <Section title="Tools">
            <Card padded={false} style={{ paddingHorizontal: t.spacing.lg }}>
              <ListRow
                title="Compare periods"
                subtitle="See this week or month against the last one, and employers side by side"
                leading={<IconTile icon="compare" />}
                onPress={() => router.push('/comparison')}
                last
              />
            </Card>
          </Section>

          <Text variant="caption" color="textTertiary" style={{ marginTop: t.spacing.xl }}>
            Earnings are gross estimates before tax and deductions. Different currencies are shown separately and never added together.
          </Text>
        </>
      )}
    </Screen>
  );
}
