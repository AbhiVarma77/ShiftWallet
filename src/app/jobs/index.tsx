import { Big } from 'big.js';
import { router } from 'expo-router';
import { useMemo } from 'react';
import { Pressable, View } from 'react-native';

import { JobAvatar } from '@/components/job/JobAvatar';
import { Button } from '@/components/ui/Button';
import { Icon } from '@/components/ui/Icon';
import { Card, EmptyState, IconButton, Screen, Section, SkeletonCard } from '@/components/ui/Layout';
import { Text } from '@/components/ui/Text';
import { useJobs, useLive, useToday } from '@/hooks/data';
import { listOvertimeRules, listPayRates } from '@/repositories/jobsRepository';
import { rateForDate } from '@/services/calculations/shifts';
import { loadReport } from '@/services/reportService';
import { useSettingsStore } from '@/store/settingsStore';
import { useTheme } from '@/theme/ThemeProvider';
import { EMPLOYMENT_TYPE_LABELS, type Job } from '@/types/domain';
import { hoursLabel } from '@/utils/format';
import { formatMoney, roundMoney } from '@/utils/money';
import { endOfMonth, startOfMonth } from '@/utils/time';

interface JobFacts {
  rate: string | null;
  overtimeRate: string | null;
  currency: string;
}

export default function Employers() {
  const t = useTheme();
  const today = useToday();
  const weekStartsOn = useSettingsStore((s) => s.settings.weekStartsOn);
  const jobs = useJobs(true);
  const facts = useLive(async (db) => {
    const out: Record<string, JobFacts> = {};
    for (const j of jobs.data ?? []) {
      const [rates, rules] = await Promise.all([listPayRates(db, j.id), listOvertimeRules(db, j.id)]);
      const r = rateForDate(rates, today);
      const rule = rules.find((x) => x.effectiveUntil == null);
      out[j.id] = {
        rate: r?.hourlyRate ?? null,
        overtimeRate: r && rule ? roundMoney(new Big(r.hourlyRate).times(rule.multiplier), r.currency) : null,
        currency: r?.currency ?? j.currency,
      };
    }
    return out;
  }, [jobs.data, today]);
  const month = useLive((db) => loadReport(db, { from: startOfMonth(today), to: endOfMonth(today), weekStartsOn }), [today, weekStartsOn]);
  const monthHours = useMemo(() => new Map((month.data?.summary.byJob ?? []).map((b) => [b.jobId, b.netSeconds])), [month.data]);

  const active = (jobs.data ?? []).filter((j) => j.isActive);
  const archived = (jobs.data ?? []).filter((j) => !j.isActive);

  return (
    <Screen back title="Employers" subtitle={jobs.data ? `${active.length} active` : undefined} inTabs={false}>
      {!jobs.data && <SkeletonCard lines={3} />}
      {jobs.data && jobs.data.length === 0 && (
        <Card>
          <EmptyState icon="briefcase" title="No employers yet" message="Add each place you work to track their hours and pay separately." action={<Button label="Add employer" icon="add" onPress={() => router.push('/jobs/form')} />} />
        </Card>
      )}

      <View style={{ gap: t.spacing.md }}>
        {active.map((j) => (
          <EmployerCard key={j.id} job={j} facts={facts.data?.[j.id]} monthSeconds={monthHours.get(j.id) ?? 0} />
        ))}
      </View>

      {jobs.data && (
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Add employer"
          onPress={() => router.push('/jobs/form')}
          testID="add-employer"
          style={({ pressed }) => ({
            marginTop: t.spacing.md,
            minHeight: 56,
            borderRadius: t.radius.card,
            borderWidth: 1.5,
            borderStyle: 'dashed',
            borderColor: t.colors.borderStrong,
            backgroundColor: pressed ? t.colors.surface : 'transparent',
            flexDirection: 'row',
            alignItems: 'center',
            justifyContent: 'center',
            gap: t.spacing.sm,
          })}>
          <Icon name="add" size={20} color={t.colors.accent} />
          <Text variant="bodyStrong" color="accent">
            Add employer
          </Text>
        </Pressable>
      )}

      {archived.length > 0 && (
        <Section title="Archived">
          <View style={{ gap: t.spacing.md, opacity: 0.8 }}>
            {archived.map((j) => (
              <EmployerCard key={j.id} job={j} facts={facts.data?.[j.id]} monthSeconds={monthHours.get(j.id) ?? 0} archived />
            ))}
          </View>
        </Section>
      )}
    </Screen>
  );
}

function EmployerCard({ job, facts, monthSeconds, archived }: { job: Job; facts: JobFacts | undefined; monthSeconds: number; archived?: boolean }) {
  const t = useTheme();
  const subtitle = archived ? 'Archived · history kept' : [job.jobTitle, EMPLOYMENT_TYPE_LABELS[job.employmentType]].filter(Boolean).join(' · ');
  const stats = [
    { label: 'Rate', value: facts?.rate ? `${formatMoney(facts.rate, facts.currency)}/hr` : '—' },
    { label: 'Overtime', value: facts?.overtimeRate ? `${formatMoney(facts.overtimeRate, facts.currency)}/hr` : 'None' },
    { label: 'This month', value: hoursLabel(monthSeconds) },
  ];
  return (
    <Card padded={false} style={{ overflow: 'hidden' }}>
      {/* The edit button is a sibling of the row, not a child: a button inside a button is invalid on web. */}
      <View style={{ flexDirection: 'row', alignItems: 'center', paddingRight: t.spacing.md }}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={`${job.companyName}, ${subtitle}. Open details`}
          onPress={() => router.push({ pathname: '/jobs/[id]', params: { id: job.id } })}
          style={({ pressed }) => ({ flex: 1, flexDirection: 'row', alignItems: 'center', gap: t.spacing.md, padding: t.spacing.lg, opacity: pressed ? 0.7 : 1 })}>
          <JobAvatar job={job} size={40} />
          <View style={{ flex: 1, gap: 2 }}>
            <Text variant="bodyStrong" numberOfLines={1}>
              {job.companyName}
            </Text>
            {subtitle ? (
              <Text variant="meta" color="textTertiary" numberOfLines={1}>
                {subtitle}
              </Text>
            ) : null}
          </View>
        </Pressable>
        <IconButton icon="edit" label={`Edit ${job.companyName}`} onPress={() => router.push({ pathname: '/jobs/form', params: { id: job.id } })} />
      </View>
      <View style={{ flexDirection: 'row', backgroundColor: t.colors.background, paddingVertical: t.spacing.md }}>
        {stats.map((s, i) => (
          <View key={s.label} accessible accessibilityLabel={`${s.label}: ${s.value}`} style={{ flex: 1, alignItems: 'center', gap: 2, borderLeftWidth: i ? 1 : 0, borderLeftColor: t.colors.border }}>
            <Text variant="caption" color="textTertiary">
              {s.label}
            </Text>
            <Text variant="smallStrong" numeric numberOfLines={1} adjustsFontSizeToFit>
              {s.value}
            </Text>
          </View>
        ))}
      </View>
    </Card>
  );
}
