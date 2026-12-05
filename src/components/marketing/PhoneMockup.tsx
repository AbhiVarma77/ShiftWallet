import { Platform, View } from 'react-native';

import { ShiftRowView } from '@/components/shift/ShiftRow';
import { Icon } from '@/components/ui/Icon';
import { Text } from '@/components/ui/Text';
import { DEMO_EMPLOYERS, DEMO_WEEK } from '@/demo/sampleData';
import { useTheme } from '@/theme/ThemeProvider';
import { brand, heroCard, webShadows } from '@/theme/tokens';
import { formatMoney } from '@/utils/money';

/** Phone frame showing a sample weekly summary (demo data, marketing only). */
export function PhoneMockup() {
  const t = useTheme();
  const total = DEMO_WEEK.split.reduce((a, b) => a + b, 0);
  return (
    <View
      accessible
      accessibilityRole="image"
      accessibilityLabel={`App preview: this week ${formatMoney(DEMO_WEEK.total, 'GBP')} from ${DEMO_WEEK.hours} hours across 3 employers`}
      style={[
        { width: 320, borderRadius: 44, backgroundColor: brand.phoneFrame, padding: 12 },
        Platform.OS === 'web' && ({ boxShadow: webShadows.phone } as object),
      ]}>
      <View style={{ borderRadius: 34, overflow: 'hidden', backgroundColor: t.colors.background, paddingHorizontal: 16, paddingTop: 36, paddingBottom: 20, gap: 14 }}>
        <View style={{ backgroundColor: heroCard.background, borderRadius: t.radius.xl, padding: 16, gap: 10 }}>
          <Text variant="meta" style={{ color: heroCard.textMuted }}>
            This week · {DEMO_WEEK.label}
          </Text>
          <Text numeric style={{ fontFamily: t.fonts.displayBold, fontSize: 34, lineHeight: 40, letterSpacing: -1, color: heroCard.text }}>
            {formatMoney(DEMO_WEEK.total, 'GBP')}
          </Text>
          <Text variant="meta" style={{ color: heroCard.textMutedAlt }}>
            {DEMO_WEEK.hours} hrs · {DEMO_EMPLOYERS.length} employers
          </Text>
          <View style={{ flexDirection: 'row', height: 8, borderRadius: 999, overflow: 'hidden', gap: 2 }}>
            {DEMO_WEEK.split.map((v, i) => (
              <View key={i} style={{ flex: v / total, backgroundColor: i === 0 ? heroCard.text : DEMO_EMPLOYERS[i].color }} />
            ))}
          </View>
        </View>
        <View style={{ backgroundColor: t.colors.card, borderRadius: t.radius.lg, paddingHorizontal: 12, borderWidth: 1, borderColor: t.colors.border }}>
          {DEMO_WEEK.shifts.map((s, i) => (
            <ShiftRowView
              key={s.meta}
              name={DEMO_EMPLOYERS[s.employer].name}
              color={DEMO_EMPLOYERS[s.employer].color}
              meta={s.meta}
              amount={formatMoney(s.amount, 'GBP')}
              last={i === DEMO_WEEK.shifts.length - 1}
            />
          ))}
        </View>
        <View style={{ height: 48, borderRadius: t.radius.md, backgroundColor: t.colors.accent, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8 }}>
          <Icon name="add" size={18} color={t.colors.onAccent} />
          <Text variant="bodyStrong" style={{ color: t.colors.onAccent }}>
            Log a shift
          </Text>
        </View>
      </View>
    </View>
  );
}
