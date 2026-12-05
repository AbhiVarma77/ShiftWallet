import Constants from 'expo-constants';
import { router } from 'expo-router';
import { type ReactNode, useState } from 'react';
import { Platform, Pressable, View } from 'react-native';

import { Avatar } from '@/components/brand/Logo';
import { Button } from '@/components/ui/Button';
import { Switch, TextField } from '@/components/ui/Controls';
import { choose } from '@/components/ui/Dialog';
import { Icon, type IconName } from '@/components/ui/Icon';
import { Card, ErrorBanner, GroupLabel, IconTile, Screen } from '@/components/ui/Layout';
import { Text } from '@/components/ui/Text';
import type { Db } from '@/database/types';
import { useDb, useJobs, useLive, useMutation } from '@/hooks/data';
import { useSignOut } from '@/hooks/useSignOut';
import { savePdf } from '@/lib/pdf';
import { enqueueSync } from '@/repositories/outbox';
import { displayNameFromUser } from '@/services/authService';
import { collectAccountData, renderAccountExportHtml } from '@/services/export/dataExport';
import { useAuthStore } from '@/store/authStore';
import { useDataStore } from '@/store/dataStore';
import { useSettingsStore } from '@/store/settingsStore';
import { syncNow, useSyncStore } from '@/store/syncStore';
import { useTheme } from '@/theme/ThemeProvider';
import { newId } from '@/utils/id';
import { formatDuration, parseDurationInput } from '@/utils/time';

const WEEK_START_LABELS: Record<string, string> = { '1': 'Monday', '0': 'Sunday', '6': 'Saturday' };

async function saveAllJobsTarget(db: Db, seconds: number | null) {
  const now = Date.now();
  await db.withTransactionAsync(async () => {
    const existing = await db.getFirstAsync<{ id: string }>('SELECT id FROM weekly_targets WHERE job_id IS NULL AND deleted_at IS NULL');
    if (seconds == null) {
      if (existing) {
        await db.runAsync('UPDATE weekly_targets SET deleted_at = ?, updated_at = ? WHERE id = ?', [now, now, existing.id]);
        await enqueueSync(db, 'weekly_targets', existing.id, now);
      }
      return;
    }
    const id = existing?.id ?? newId();
    await db.runAsync(
      `INSERT INTO weekly_targets (id, job_id, target_seconds, created_at, updated_at) VALUES (?, NULL, ?, ?, ?)
       ON CONFLICT(id) DO UPDATE SET target_seconds = excluded.target_seconds, updated_at = excluded.updated_at`,
      [id, seconds, now, now],
    );
    await enqueueSync(db, 'weekly_targets', id, now);
  });
}

export default function Profile() {
  const t = useTheme();
  const db = useDb();
  const settings = useSettingsStore((s) => s.settings);
  const update = useSettingsStore((s) => s.update);
  const jobs = useJobs(true);
  const pending = useLive((d) => d.getFirstAsync<{ n: number }>('SELECT COUNT(*) AS n FROM sync_queue'), []);
  const target = useLive((d) => d.getFirstAsync<{ target_seconds: number }>('SELECT target_seconds FROM weekly_targets WHERE job_id IS NULL AND deleted_at IS NULL'), []);
  const user = useAuthStore((s) => s.user);
  const { signOut, signingOut } = useSignOut();
  const [open, setOpen] = useState<'goal' | 'currency' | 'data' | null>(null);
  const toggle = (k: typeof open) => setOpen((o) => (o === k ? null : k));

  const activeCount = (jobs.data ?? []).filter((j) => j.isActive).length;
  const name = displayNameFromUser(user, { fallbackToEmail: false }) || 'Your profile';

  const pickWeekStart = async () => {
    const v = await choose({
      title: 'Week starts on',
      options: ['1', '0', '6'].map((value) => ({ value, label: WEEK_START_LABELS[value] })),
    });
    if (v) update(db, 'weekStartsOn', Number(v) as 0 | 1 | 6);
  };

  return (
    <Screen title="Profile">
      {/* Profile card */}
      <Card style={{ flexDirection: 'row', alignItems: 'center', gap: t.spacing.lg }}>
        <Avatar name={name} size={56} />
        <View style={{ flex: 1, gap: 2 }}>
          <Text variant="heading" numberOfLines={1}>
            {name}
          </Text>
          {user?.email && (
            <Text variant="meta" color="textTertiary" numberOfLines={1}>
              {user.email}
            </Text>
          )}
        </View>
        <Button label="Edit" variant="secondary" onPress={() => router.push('/account')} accessibilityHint="Edit your name, email and password" />
      </Card>

      <GroupLabel>Work</GroupLabel>
      <Card padded={false}>
        <SettingRow icon="briefcase" title="Employers" value={String(activeCount)} onPress={() => router.push('/jobs')} />
        <SettingRow icon="target" title="Weekly goal" value={target.data?.target_seconds ? formatDuration(target.data.target_seconds) : 'Not set'} onPress={() => toggle('goal')} expanded={open === 'goal'}>
          {!target.loading && <TargetEditor key={target.data?.target_seconds ?? 0} initialSeconds={target.data?.target_seconds ?? null} onDone={() => setOpen(null)} />}
        </SettingRow>
        <SettingRow icon="calendar" title="Week starts on" value={WEEK_START_LABELS[String(settings.weekStartsOn)]} onPress={pickWeekStart} />
        <SettingRow icon="money" title="Currency" value={settings.defaultCurrency} onPress={() => toggle('currency')} expanded={open === 'currency'} last>
          <CurrencyEditor key={settings.defaultCurrency} onDone={() => setOpen(null)} />
        </SettingRow>
      </Card>

      <GroupLabel>Preferences</GroupLabel>
      <Card padded={false}>
        <SettingRow
          icon="moon"
          title="Dark mode"
          trailing={<Switch label="Dark mode" value={t.scheme === 'dark'} onValueChange={(v) => update(db, 'theme', v ? 'dark' : 'light')} />}
        />
        <SettingRow
          icon="timer"
          title="Simultaneous shifts"
          subtitle="Run timers at two employers at once"
          trailing={<Switch label="Allow simultaneous shifts" value={settings.allowConcurrentShifts} onValueChange={(v) => update(db, 'allowConcurrentShifts', v)} />}
          last
        />
      </Card>

      <GroupLabel>Data</GroupLabel>
      <Card padded={false}>
        <View style={{ padding: t.spacing.lg, borderBottomWidth: 1, borderBottomColor: t.colors.divider }}>
          <CloudSyncStatus pending={pending.data?.n ?? 0} />
        </View>
        <SettingRow icon="download" title="Export my data (PDF)" onPress={() => toggle('data')} expanded={open === 'data'}>
          <ExportButton />
        </SettingRow>
        <SettingRow icon="shield" title="Privacy and data" onPress={() => router.push('/account')} subtitle="Saved on this device and backed up to your account" last />
      </Card>

      <Button label="Sign out" variant="danger" size="lg" fullWidth loading={signingOut} onPress={signOut} style={{ marginTop: t.spacing.xxl }} testID="sign-out" />
      <Text variant="caption" color="textTertiary" align="center" style={{ marginTop: t.spacing.lg }}>
        ShiftWallet {Constants.expoConfig?.version ?? ''}
      </Text>
    </Screen>
  );
}

/** One row in a grouped list: icon tile, title, value or control, optional inline editor. */
function SettingRow({
  icon,
  title,
  subtitle,
  value,
  trailing,
  onPress,
  expanded,
  children,
  last,
}: {
  icon: IconName;
  title: string;
  subtitle?: string;
  value?: string;
  trailing?: ReactNode;
  onPress?: () => void;
  expanded?: boolean;
  children?: ReactNode;
  last?: boolean;
}) {
  const t = useTheme();
  const row = (
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: t.spacing.md, minHeight: 56, paddingHorizontal: t.spacing.lg, paddingVertical: t.spacing.sm }}>
      <IconTile icon={icon} size={36} />
      <View style={{ flex: 1, gap: 2 }}>
        <Text variant="bodyStrong">{title}</Text>
        {subtitle && (
          <Text variant="caption" color="textTertiary">
            {subtitle}
          </Text>
        )}
      </View>
      {value && (
        <Text variant="small" color="textTertiary" numeric>
          {value}
        </Text>
      )}
      {trailing}
      {onPress && (
        <View style={{ transform: [{ rotate: expanded ? '90deg' : '0deg' }] }}>
          <Icon name="chevronRight" size={18} color={t.colors.iconInactive} />
        </View>
      )}
    </View>
  );
  return (
    <View style={{ borderBottomWidth: last ? 0 : 1, borderBottomColor: t.colors.divider }}>
      {onPress ? (
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={[title, value].filter(Boolean).join(', ')}
          accessibilityState={children ? { expanded: !!expanded } : undefined}
          onPress={onPress}
          style={({ pressed }) => ({ backgroundColor: pressed ? t.colors.surface : 'transparent' })}>
          {row}
        </Pressable>
      ) : (
        row
      )}
      {expanded && children && <View style={{ paddingHorizontal: t.spacing.lg, paddingBottom: t.spacing.lg }}>{children}</View>}
    </View>
  );
}

function CurrencyEditor({ onDone }: { onDone: () => void }) {
  const t = useTheme();
  const db = useDb();
  const current = useSettingsStore((s) => s.settings.defaultCurrency);
  const update = useSettingsStore((s) => s.update);
  const [draft, setDraft] = useState(current);
  const valid = /^[A-Z]{3}$/.test(draft);
  return (
    <View style={{ gap: t.spacing.md }}>
      <TextField label="Default currency for new employers" value={draft} onChangeText={(v) => setDraft(v.toUpperCase())} maxLength={3} autoCapitalize="characters" hint="Three-letter code, e.g. GBP, EUR, USD" />
      <Button
        label="Save currency"
        variant="secondary"
        disabled={!valid || draft === current}
        onPress={async () => {
          await update(db, 'defaultCurrency', draft);
          onDone();
        }}
      />
    </View>
  );
}

function TargetEditor({ initialSeconds, onDone }: { initialSeconds: number | null; onDone: () => void }) {
  const t = useTheme();
  const [draft, setDraft] = useState(initialSeconds ? formatDuration(initialSeconds) : '');
  const save = useMutation((d, secs: number | null) => saveAllJobsTarget(d, secs));
  return (
    <View style={{ gap: t.spacing.md }}>
      <TextField label="Weekly goal (hours, all employers)" value={draft} onChangeText={setDraft} placeholder="e.g. 30h" hint="Leave blank for no goal" />
      {save.error && <ErrorBanner message={save.error} />}
      <Button
        label="Save goal"
        variant="secondary"
        loading={save.pending}
        onPress={() => {
          const trimmed = draft.trim();
          const secs = trimmed ? parseDurationInput(trimmed) : null;
          if (trimmed && (secs == null || secs <= 0 || secs > 168 * 3600)) return save.setError('Enter hours like "30" or "37h 30m".');
          save
            .run(secs)
            .then(onDone)
            .catch(() => {});
        }}
      />
    </View>
  );
}

function CloudSyncStatus({ pending }: { pending: number }) {
  const t = useTheme();
  const db = useDb();
  const user = useAuthStore((s) => s.user);
  const invalidate = useDataStore((s) => s.invalidate);
  const { phase, lastSyncedAt, message } = useSyncStore();

  const status =
    phase === 'syncing'
      ? 'Syncing…'
      : phase === 'offline'
        ? 'Offline — will sync when you reconnect'
        : phase === 'setup'
          ? 'Cloud database not set up'
          : phase === 'auth'
            ? 'Sync not allowed'
            : phase === 'rejected'
              ? 'Some changes failed to upload'
              : pending > 0
                ? `${pending} change(s) waiting to upload`
                : lastSyncedAt
                  ? `Up to date · ${new Date(lastSyncedAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}`
                  : 'Not synced yet';
  const problem = phase === 'setup' || phase === 'auth' || phase === 'rejected';

  return (
    <View style={{ gap: t.spacing.sm }}>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: t.spacing.sm }}>
        <Icon name={problem ? 'warning' : 'lock'} size={16} color={problem ? t.colors.warning : t.colors.accent} />
        <Text variant="bodyStrong" style={{ flex: 1 }}>{status}</Text>
        <Button
          label="Sync now"
          variant="secondary"
          loading={phase === 'syncing'}
          onPress={() => {
            if (user) syncNow(db, user).then((r) => r && r.pulled + r.deleted > 0 && invalidate());
          }}
        />
      </View>
      {message && phase !== 'ok' && (
        <Text variant="caption" color="textSecondary">{message}</Text>
      )}
    </View>
  );
}

function ExportButton() {
  const db = useDb();
  const user = useAuthStore((s) => s.user);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const download = async () => {
    setBusy(true);
    setError(null);
    try {
      const data = await collectAccountData(db, {
        name: (user?.user_metadata?.full_name as string | undefined) ?? null,
        email: user?.email ?? null,
      });
      await savePdf(renderAccountExportHtml(data), `ShiftWallet data ${new Date().toISOString().slice(0, 10)}`);
    } catch (e) {
      console.error(e);
      setError("Couldn't create the PDF. Please try again.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <View style={{ gap: 6 }}>
      {error && <ErrorBanner message={error} />}
      <Button label="Download all my data (PDF)" variant="secondary" fullWidth loading={busy} onPress={download} />
      <Text variant="caption" color="textTertiary" align="center">
        {Platform.OS === 'web' ? 'Choose "Save as PDF" in the print window.' : 'Save it to Files or share it.'}
      </Text>
    </View>
  );
}
