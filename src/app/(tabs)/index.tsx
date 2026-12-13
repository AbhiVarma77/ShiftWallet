import { router } from 'expo-router';
import { useMemo, useState } from 'react';
import { Pressable, View } from 'react-native';

import { Avatar } from '@/components/brand/Logo';
import { ActiveShiftCard } from '@/components/shift/ActiveShiftCard';
import { AddJobCard, EmployerStatCard } from '@/components/shift/EmployerStatCard';
import { ShiftRow } from '@/components/shift/ShiftRow';
import { Button } from '@/components/ui/Button';
import { ChipRow, ProgressBar } from '@/components/ui/Controls';
import { Card, EmptyState, ErrorBanner, Screen, Section, SkeletonCard, TextLink } from '@/components/ui/Layout';
import { Text } from '@/components/ui/Text';
import { useActiveShifts, useJobs, useLive, useMutation, useNow } from '@/hooks/data';
import { listPayRates } from '@/repositories/jobsRepository';
import { listShifts } from '@/repositories/shiftsRepository';
import { displayNameFromUser } from '@/services/authService';
import { rateForDate } from '@/services/calculations/shifts';
import { loadReport } from '@/services/reportService';
import { startShift } from '@/services/shiftService';
import { useAuthStore } from '@/store/authStore';
import { useSettingsStore } from '@/store/settingsStore';
import { useTheme } from '@/theme/ThemeProvider';
import { heroCard } from '@/theme/tokens';
import { formatCurrencyTotals, greeting, hoursLabel, weekRangeLabel } from '@/utils/format';
import { addDays, deviceTimezone, startOfWeek, toLocalDate } from '@/utils/time';

export default function HomeScreen() {
  const t = useTheme();
  const settings = useSettingsStore((s) => s.settings);
  const user = useAuthStore((s) => s.user);
  const jobs = useJobs();
  const active = useActiveShifts();
  const jobsById = useMemo(() => new Map((jobs.data ?? []).map((j) => [j.id, j])), [jobs.data]);

  // Refresh totals each minute while a shift runs; the timer itself ticks every second.
  const minute = useNow(60_000, !!active.data?.length);
  const today = toLocalDate(minute, deviceTimezone());
  const weekStart = startOfWeek(today, settings.weekStartsOn);
  const weekEnd = addDays(weekStart, 6);

  const weekReport = useLive((db) => loadReport(db, { from: weekStart, to: weekEnd, weekStartsOn: settings.weekStartsOn }), [weekStart, minute]);
  const recent = useLive((db) => listShifts(db, { limit: 3 }), []);
  const target = useLive(
    (db) => db.getFirstAsync<{ target_seconds: number }>('SELECT target_seconds FROM weekly_targets WHERE deleted_at IS NULL AND job_id IS NULL'),
    [],
  );
  const activeRates = useLive(async (db) => {
    const out: Record<string, string | null> = {};
    for (const a of active.data ?? []) {
      out[a.shift.id] = a.shift.jobId ? (rateForDate(await listPayRates(db, a.shift.jobId), a.shift.shiftDate)?.hourlyRate ?? null) : null;
    }
    return out;
  }, [active.data]);

  const [selectedJob, setSelectedJob] = useState<string | null>(null);
  const start = useMutation((db, id: string) => startShift(db, { jobId: id }, { allowConcurrentShifts: settings.allowConcurrentShifts }));

  const activeJobs = useMemo(() => jobs.data ?? [], [jobs.data]);
  const startJobId = selectedJob ?? activeJobs[0]?.id;
  const running = active.data ?? [];
  const week = weekReport.data?.summary;
  const name = displayNameFromUser(user, { fallbackToEmail: false }) || 'there';
  const firstName = name.split(' ')[0];
  const goal = target.data?.target_seconds ?? 0;
  const goalPct = goal ? Math.round(((week?.netSeconds ?? 0) / goal) * 100) : 0;

  // One card per job, including jobs with no shifts yet this week, then any unassigned pay.
  const jobCards = useMemo(() => {
    const byJob = new Map((week?.byJob ?? []).map((b) => [b.jobId, b]));
    const cards = activeJobs.map((j) => ({
      key: j.id,
      jobId: j.id as string | null,
      name: j.companyName,
      color: j.color,
      currency: j.currency,
      earnings: byJob.get(j.id)?.earnings ?? {},
      netSeconds: byJob.get(j.id)?.netSeconds ?? 0,
    }));
    const unassigned = byJob.get(null);
    if (unassigned) {
      cards.push({ key: 'none', jobId: null, name: 'Unassigned', color: t.colors.barMuted, currency: settings.defaultCurrency, earnings: unassigned.earnings, netSeconds: unassigned.netSeconds });
    }
    return cards;
  }, [activeJobs, week?.byJob, t.colors.barMuted, settings.defaultCurrency]);

  const header = (
    <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: 18 }}>
      <View style={{ flex: 1, gap: 2 }}>
        <Text variant="small" color="textTertiary">
          {greeting()}
        </Text>
        <Text variant="display" accessibilityRole="header" numberOfLines={1}>
          {firstName}
        </Text>
      </View>
      <Pressable accessibilityRole="button" accessibilityLabel="Open profile" onPress={() => router.navigate('/profile')} hitSlop={4}>
        <Avatar name={name} size={44} />
      </Pressable>
    </View>
  );

  if (jobs.data && activeJobs.length === 0 && !running.length) {
    return (
      <Screen>
        {header}
        <Card>
          <EmptyState
            icon="briefcase"
            title="Add your first employer"
            message="ShiftWallet tracks hours and pay for each place you work. Add an employer to log your first shift."
            action={<Button label="Add employer" icon="add" onPress={() => router.push('/jobs/form')} testID="add-first-job" />}
          />
        </Card>
      </Screen>
    );
  }

  return (
    <Screen>
      {header}

      {/* Week summary */}
      {week ? (
        <View style={{ backgroundColor: heroCard.background, borderRadius: t.radius.hero, padding: t.spacing.xl, gap: t.spacing.md }}>
          <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
            <Text variant="small" style={{ color: heroCard.textMuted }}>
              This week · {weekRangeLabel(weekStart, weekEnd)}
            </Text>
            <TextLink label="Details" accessibilityLabel="Earnings details" onPress={() => router.navigate('/earnings')} color={heroCard.text} />
          </View>
          <View style={{ gap: 2 }}>
            <Text variant="money" numeric style={{ color: heroCard.text }} adjustsFontSizeToFit numberOfLines={1}>
              {formatCurrencyTotals(week.earnings, settings.defaultCurrency)}
            </Text>
            <Text variant="small" numeric style={{ color: heroCard.textMutedAlt }}>
              {hoursLabel(week.netSeconds)} · {week.shiftCount} shift{week.shiftCount === 1 ? '' : 's'}
            </Text>
          </View>
          {goal > 0 && (
            <View style={{ gap: t.spacing.sm, marginTop: t.spacing.xs }}>
              <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
                <Text variant="meta" style={{ color: heroCard.textMuted }}>
                  Weekly goal {hoursLabel(goal)}
                </Text>
                <Text variant="meta" numeric style={{ color: heroCard.text, fontFamily: t.fonts.semibold }}>
                  {goalPct}%
                </Text>
              </View>
              <ProgressBar progress={goalPct / 100} color={heroCard.progress} trackColor={heroCard.track} label="Weekly goal progress" />
            </View>
          )}
        </View>
      ) : (
        <SkeletonCard lines={2} height={170} />
      )}

      {/* Running shifts and quick start */}
      <View style={{ marginTop: 18, gap: t.spacing.md }}>
        {running.map((a) => (
          <ActiveShiftCard key={a.shift.id} active={a} job={a.shift.jobId ? jobsById.get(a.shift.jobId) : undefined} rate={activeRates.data?.[a.shift.id] ?? null} />
        ))}
        {(running.length === 0 || settings.allowConcurrentShifts) && startJobId && (
          <Card style={{ gap: t.spacing.md }}>
            <Text variant="heading">Start a shift timer</Text>
            {activeJobs.length > 1 && (
              <ChipRow value={startJobId} onChange={setSelectedJob} options={activeJobs.map((j) => ({ value: j.id, label: j.companyName, color: j.color }))} />
            )}
            {start.error && <ErrorBanner message={start.error} />}
            <Button
              label={`Start at ${jobsById.get(startJobId)?.companyName ?? 'work'}`}
              icon="play"
              size="lg"
              fullWidth
              onPress={() => start.run(startJobId).catch(() => {})}
              loading={start.pending}
              testID="start-shift"
            />
          </Card>
        )}
      </View>

      {/* Your jobs: every employer (with this week's pay), plus a card to add another. */}
      {week && (
        <Section title="Your jobs" action={<TextLink label="Manage" accessibilityLabel="Manage employers" onPress={() => router.push('/jobs')} />}>
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: t.spacing.sm }}>
            {jobCards.map((c) => (
              <View key={c.key} style={{ flexBasis: '30%', flexGrow: 1, maxWidth: '50%' }}>
                <EmployerStatCard
                  name={c.name}
                  color={c.color}
                  amount={formatCurrencyTotals(c.earnings, c.currency)}
                  hours={hoursLabel(c.netSeconds)}
                  onPress={c.jobId ? () => router.push({ pathname: '/jobs/[id]', params: { id: c.jobId! } }) : undefined}
                />
              </View>
            ))}
            <View style={{ flexBasis: '30%', flexGrow: 1, maxWidth: '50%' }}>
              <AddJobCard onPress={() => router.push('/jobs/form')} />
            </View>
          </View>
        </Section>
      )}

      {/* Recent shifts */}
      <Section title="Recent shifts" action={<TextLink label="See all" accessibilityLabel="See all shifts" onPress={() => router.navigate('/shifts')} />}>
        {recent.data ? (
          recent.data.length ? (
            <Card padded={false} style={{ paddingHorizontal: t.spacing.lg }}>
              {recent.data.map((s, i, arr) => (
                <ShiftRow key={s.id} shift={s} job={s.jobId ? jobsById.get(s.jobId) : undefined} last={i === arr.length - 1} />
              ))}
            </Card>
          ) : (
            <Card>
              <EmptyState icon="calendar" title="No shifts yet" message="Log your first shift to see your pay add up." action={<Button label="Log a shift" icon="add" onPress={() => router.push('/shifts/new')} />} />
            </Card>
          )
        ) : (
          <SkeletonCard lines={3} />
        )}
      </Section>

      {weekReport.error && <ErrorBanner message="Couldn't load your totals. Pull down to retry." />}
    </Screen>
  );
}
