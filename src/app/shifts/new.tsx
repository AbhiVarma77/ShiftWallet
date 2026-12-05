import { router } from 'expo-router';
import { useState } from 'react';
import { KeyboardAvoidingView, Platform, Pressable, ScrollView, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Button } from '@/components/ui/Button';
import { ChipRow, Segmented, TextField } from '@/components/ui/Controls';
import { confirm } from '@/components/ui/Dialog';
import { Icon } from '@/components/ui/Icon';
import { ErrorBanner, IconButton, Loading, TextLink } from '@/components/ui/Layout';
import { Text } from '@/components/ui/Text';
import { useJobs, useLive, useMutation, useToday } from '@/hooks/data';
import { listPayRates } from '@/repositories/jobsRepository';
import { paidSecondsFor, rateForDate } from '@/services/calculations/shifts';
import { DomainError } from '@/services/errors';
import { createManualShift } from '@/services/shiftService';
import { useTheme } from '@/theme/ThemeProvider';
import type { Job, PayRate } from '@/types/domain';
import { formatMoney, payForSeconds, roundMoney } from '@/utils/money';
import { addDays, isValidLocalDate, normalizeTimeInput, parseDurationInput, timeToMinutes } from '@/utils/time';
import type { ManualShiftInput } from '@/validation/schemas';

type Mode = 'times' | 'duration';
const BREAK_PRESETS = ['0', '15', '30', '60'];

export default function ManualShift() {
  const jobs = useJobs();
  const rates = useLive(async (db) => {
    const out: Record<string, PayRate[]> = {};
    for (const j of jobs.data ?? []) out[j.id] = await listPayRates(db, j.id);
    return out;
  }, [jobs.data]);
  if (jobs.loading || (jobs.data?.length && rates.loading)) return <Loading />;
  return <ManualShiftForm jobs={jobs.data ?? []} rates={rates.data ?? {}} />;
}

function ManualShiftForm({ jobs, rates }: { jobs: Job[]; rates: Record<string, PayRate[]> }) {
  const t = useTheme();
  const insets = useSafeAreaInsets();
  const today = useToday();
  const first = jobs[0];
  const [mode, setMode] = useState<Mode>('times');
  const [jobId, setJobIdRaw] = useState<string>(first?.id ?? '');
  const [date, setDate] = useState(today);
  const [start, setStart] = useState(first?.defaultStartTime ?? '');
  const [end, setEnd] = useState(first?.defaultEndTime ?? '');
  const [duration, setDuration] = useState('');
  const [paid, setPaid] = useState(String(Math.round((first?.defaultPaidBreakSeconds ?? 0) / 60)));
  const [unpaid, setUnpaid] = useState(String(Math.round((first?.defaultUnpaidBreakSeconds ?? 0) / 60)));
  const [notes, setNotes] = useState('');
  const [more, setMore] = useState(false);
  const [localError, setLocalError] = useState<string | null>(null);

  /** Switching employer applies that employer's defaults (an event handler, not an effect). */
  const setJobId = (id: string) => {
    setJobIdRaw(id);
    const j = jobs.find((x) => x.id === id);
    if (!j) return;
    if (j.defaultStartTime) setStart(j.defaultStartTime);
    if (j.defaultEndTime) setEnd(j.defaultEndTime);
    setPaid(String(Math.round(j.defaultPaidBreakSeconds / 60)));
    setUnpaid(String(Math.round(j.defaultUnpaidBreakSeconds / 60)));
  };

  const job = jobs.find((j) => j.id === jobId);
  const rate = job && isValidLocalDate(date) ? rateForDate(rates[job.id] ?? [], date) : null;
  const unpaidMin = Number(unpaid) || 0;
  const startN = normalizeTimeInput(start);
  const endN = normalizeTimeInput(end);
  const overnight = !!startN && !!endN && timeToMinutes(endN) <= timeToMinutes(startN);
  const parsedDuration = parseDurationInput(duration);
  const paidSeconds = mode === 'times' ? (startN && endN ? paidSecondsFor(startN, endN, unpaidMin) : null) : parsedDuration != null ? Math.max(0, parsedDuration - unpaidMin * 60) : null;
  const currency = rate?.currency ?? job?.currency ?? 'GBP';
  const pay = paidSeconds != null && rate ? roundMoney(payForSeconds(rate.hourlyRate, paidSeconds), currency) : null;
  const hours = String(Number(((paidSeconds ?? 0) / 3600).toFixed(2)));

  const breakOptions = BREAK_PRESETS.includes(unpaid) ? BREAK_PRESETS : [...BREAK_PRESETS, unpaid];
  const save = useMutation((db, input: ManualShiftInput, allowOverlap: boolean) => createManualShift(db, input, { allowOverlapWithOtherJobs: allowOverlap }));

  const submit = async (allowOverlap = false) => {
    setLocalError(null);
    if (!isValidLocalDate(date)) return setLocalError('Enter the date as YYYY-MM-DD.');
    const common = { jobId: jobId || null, shiftDate: date, paidBreakMinutes: Number(paid) || 0, unpaidBreakMinutes: unpaidMin, notes: notes.trim() || null };
    let input: ManualShiftInput;
    if (mode === 'times') {
      if (!startN || !endN) return setLocalError('Enter times like 09:00, 9:30 or 17:00.');
      input = { mode: 'times', startTime: startN, endTime: endN, ...common };
    } else {
      if (parsedDuration == null) return setLocalError('Try a duration like "7h 45m", "5:30" or "8".');
      input = { mode: 'duration', durationSeconds: parsedDuration, ...common };
    }
    try {
      const s = await save.run(input, allowOverlap);
      if (s) router.replace({ pathname: '/shifts/[id]', params: { id: s.id } });
    } catch (e) {
      if (e instanceof DomainError && e.code === 'OVERLAPS_OTHER_JOB') {
        save.setError(null);
        const ok = await confirm({
          title: 'Overlapping shift',
          message: 'This overlaps a shift at another employer. Did you really work both at the same time?',
          confirmLabel: 'Save anyway',
        });
        if (ok) submit(true);
      }
    }
  };

  return (
    <KeyboardAvoidingView style={{ flex: 1, backgroundColor: t.colors.background }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      {/* Top bar */}
      <View style={{ paddingTop: insets.top + t.spacing.md, paddingHorizontal: t.spacing.xl, paddingBottom: t.spacing.md, flexDirection: 'row', alignItems: 'center' }}>
        <IconButton icon="close" label="Close" onPress={() => (router.canGoBack() ? router.back() : router.replace('/'))} />
        <Text variant="heading" align="center" style={{ flex: 1 }} accessibilityRole="header">
          Log a shift
        </Text>
        <View style={{ width: 44 }} />
      </View>

      <ScrollView contentContainerStyle={{ paddingHorizontal: t.spacing.xl, paddingBottom: t.spacing.xxl, gap: 18, width: '100%', maxWidth: 720, alignSelf: 'center' }} keyboardShouldPersistTaps="handled">
        {/* Employer */}
        <View style={{ gap: t.spacing.sm }}>
          <Text variant="label">Employer</Text>
          {jobs.length === 0 && (
            <Text variant="small" color="textSecondary">
              No employers yet, so this shift will be saved as unassigned. You can assign it later.
            </Text>
          )}
          {jobs.map((j) => {
            const sel = j.id === jobId;
            const r = rateForDate(rates[j.id] ?? [], isValidLocalDate(date) ? date : today);
            return (
              <Pressable
                key={j.id}
                accessibilityRole="radio"
                accessibilityState={{ selected: sel }}
                accessibilityLabel={`${j.companyName}${r ? `, ${formatMoney(r.hourlyRate, r.currency)} per hour` : ''}`}
                onPress={() => setJobId(j.id)}
                style={{
                  minHeight: 52,
                  flexDirection: 'row',
                  alignItems: 'center',
                  gap: t.spacing.md,
                  paddingHorizontal: t.spacing.lg,
                  borderRadius: t.radius.lg,
                  backgroundColor: sel ? t.colors.accentMuted : t.colors.card,
                  borderWidth: sel ? 2 : 1,
                  borderColor: sel ? t.colors.accent : t.colors.border,
                }}>
                <View style={{ width: 12, height: 12, borderRadius: 6, backgroundColor: j.color }} />
                <Text variant="bodyStrong" style={{ flex: 1 }} numberOfLines={1}>
                  {j.companyName}
                </Text>
                {r && (
                  <Text variant="meta" color="textTertiary" numeric>
                    {formatMoney(r.hourlyRate, r.currency)}/hr
                  </Text>
                )}
              </Pressable>
            );
          })}
        </View>

        {/* Date */}
        <View style={{ gap: t.spacing.sm }}>
          <TextField label="Date" value={date} onChangeText={setDate} placeholder="YYYY-MM-DD" maxLength={10} keyboardType="numbers-and-punctuation" />
          <ChipRow
            value={date}
            onChange={setDate}
            options={[
              { value: today, label: 'Today' },
              { value: addDays(today, -1), label: 'Yesterday' },
              { value: addDays(today, -2), label: '2 days ago' },
            ]}
          />
        </View>

        {/* Times */}
        {mode === 'times' ? (
          <View style={{ flexDirection: 'row', gap: t.spacing.md }}>
            <View style={{ flex: 1 }}>
              <TextField label="Start" value={start} onChangeText={setStart} onBlur={() => startN && setStart(startN)} error={start.trim() && !startN ? 'Try 09:00' : null} placeholder="09:00" maxLength={5} keyboardType="numbers-and-punctuation" testID="manual-start" />
            </View>
            <View style={{ flex: 1 }}>
              <TextField label="End" value={end} onChangeText={setEnd} onBlur={() => endN && setEnd(endN)} error={end.trim() && !endN ? 'Try 17:00' : null} placeholder="17:00" maxLength={5} keyboardType="numbers-and-punctuation" hint={overnight ? 'Ends next day' : undefined} testID="manual-end" />
            </View>
          </View>
        ) : (
          <TextField label="Time worked" value={duration} onChangeText={setDuration} placeholder="e.g. 7h 45m" hint="Accepts 8, 5:30 or 7h 45m" error={duration && parsedDuration == null ? 'Not a recognised duration.' : null} />
        )}

        {/* Unpaid break */}
        <View style={{ gap: t.spacing.sm }}>
          <Text variant="label">Unpaid break</Text>
          <Segmented label="Unpaid break" value={unpaid} onChange={setUnpaid} options={breakOptions.map((m) => ({ value: m, label: m === '0' ? 'None' : `${m} min` }))} />
        </View>

        <TextField label="Notes" value={notes} onChangeText={setNotes} multiline style={{ minHeight: 88, textAlignVertical: 'top', paddingTop: 12 }} placeholder="Optional" />

        {/* Less common options */}
        <View style={{ gap: t.spacing.md }}>
          <Pressable
            accessibilityRole="button"
            accessibilityState={{ expanded: more }}
            onPress={() => setMore((m) => !m)}
            style={{ flexDirection: 'row', alignItems: 'center', gap: 6, minHeight: 44 }}>
            <Text variant="smallStrong" color="accent">
              More options
            </Text>
            <View style={{ transform: [{ rotate: more ? '90deg' : '0deg' }] }}>
              <Icon name="chevronRight" size={16} color={t.colors.accent} />
            </View>
          </Pressable>
          {more && (
            <View style={{ gap: t.spacing.md }}>
              <TextField label="Paid break (minutes)" value={paid} onChangeText={(v) => setPaid(v.replace(/\D/g, ''))} keyboardType="number-pad" hint="Paid breaks count as working time." />
              <TextLink label={mode === 'times' ? 'Enter total hours instead of times' : 'Enter start and end times instead'} onPress={() => setMode(mode === 'times' ? 'duration' : 'times')} />
            </View>
          )}
        </View>
      </ScrollView>

      {/* Sticky footer */}
      <View style={{ backgroundColor: t.colors.card, borderTopWidth: 1, borderTopColor: t.colors.border, paddingHorizontal: t.spacing.xl, paddingTop: t.spacing.lg, paddingBottom: insets.bottom + t.spacing.lg, gap: t.spacing.md }}>
        <View style={{ width: '100%', maxWidth: 680, alignSelf: 'center', gap: t.spacing.md }}>
          {(localError || save.error) && <ErrorBanner message={(localError ?? save.error)!} />}
          <View style={{ flexDirection: 'row', alignItems: 'center' }} accessible accessibilityLiveRegion="polite" accessibilityLabel={`${hours} hours paid${rate ? `, ${pay ? formatMoney(pay, currency) : ''}` : ''}`}>
            <View style={{ flex: 1 }}>
              <Text variant="bodyStrong" numeric>
                {hours} hrs paid
              </Text>
              <Text variant="meta" color="textTertiary" numeric>
                {rate ? `at ${formatMoney(rate.hourlyRate, rate.currency)}/hr` : 'No pay rate set'}
              </Text>
            </View>
            <Text numeric style={{ fontFamily: t.fonts.displayBold, fontSize: 28, lineHeight: 34, letterSpacing: -0.5, color: t.colors.accent }}>
              {pay ? formatMoney(pay, currency) : '—'}
            </Text>
          </View>
          <Button label="Save shift" size="lg" fullWidth onPress={() => submit(false)} loading={save.pending} testID="manual-save" />
        </View>
      </View>
    </KeyboardAvoidingView>
  );
}
