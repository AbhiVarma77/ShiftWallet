/**
 * Public landing page (website only). The phone app goes straight to sign-up.
 *
 * Web-only, so it uses a few CSS-only styles (gradients, blur, box shadows)
 * through `web()`; they're ignored by native and never reach it anyway.
 */
import { Redirect, router } from 'expo-router';
import { type ReactNode, useEffect, useRef, useState } from 'react';
import { type LayoutChangeEvent, Modal, Platform, Pressable, ScrollView, type ScrollViewInstance, useWindowDimensions, View, type ViewStyle } from 'react-native';
import Animated, { Easing, FadeInDown, FadeInUp, useAnimatedStyle, useSharedValue, withDelay, withRepeat, withSequence, withTiming } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { LogoMark } from '@/components/brand/Logo';
import { PhoneMockup } from '@/components/marketing/PhoneMockup';
import { Icon, type IconName } from '@/components/ui/Icon';
import { Text } from '@/components/ui/Text';
import { useAuthStore } from '@/store/authStore';
import { useTheme } from '@/theme/ThemeProvider';
import { brand } from '@/theme/tokens';

// ── Landing palette (fixed, independent of the app's light/dark theme) ──────
const C = {
  ink: '#0B1626',
  deep: '#0E1B2E',
  navy: brand.navy,
  navyDark: brand.navyDark,
  green: brand.green,
  mint: brand.greenOnNavy,
  white: '#FFFFFF',
  mist: '#C7D3E3',
  fog: '#8FA3BC',
  page: '#F6F8FC',
  text: '#0F1B2D',
  body: '#4A5668',
  line: '#E4E9F1',
} as const;

/** CSS-only styles for the web build. */
const web = (s: Record<string, unknown>) => (Platform.OS === 'web' ? (s as ViewStyle) : null);

type SectionId = 'features' | 'how' | 'compare' | 'faq';

const NAV_LINKS: { label: string; target: SectionId }[] = [
  { label: 'Features', target: 'features' },
  { label: 'How it works', target: 'how' },
  { label: 'Why ShiftWallet', target: 'compare' },
  { label: 'FAQ', target: 'faq' },
];

const STATS = [
  { value: '3', label: 'ways to log a shift: live timer, start and end, or just hours' },
  { value: '1p', label: 'precision: pay worked out to the penny, overtime included' },
  { value: '0', label: 'bars of signal needed. It works offline and syncs later' },
  { value: '3', label: 'platforms from one account: iPhone, Android and the web' },
];

const MADE_FOR = ['Students working part-time', 'Hospitality staff', 'Agency & gig workers', 'Carers & shift workers', 'Anyone with a second job'];

const SMALL_FEATURES: { icon: IconName; title: string; body: string }[] = [
  { icon: 'bolt', title: 'Overtime, done right', body: 'Daily and weekly thresholds with your multiplier. Nothing is counted twice.' },
  { icon: 'cloud', title: 'Works offline', body: 'No signal at work? Everything saves on your phone and syncs when you’re back online.' },
  { icon: 'analytics', title: 'Earnings insights', body: 'Week, month and six-month charts, weekly goals, and period comparisons.' },
  { icon: 'edit', title: 'Fix any shift', body: 'Clocked out late? Adjust times after a shift ends and your pay updates instantly.' },
  { icon: 'shield', title: 'Private by design', body: 'Your records are yours alone. Download all your data or delete your account anytime.' },
  { icon: 'moon', title: 'Easy on the eyes', body: 'Light and dark themes, large tap targets and screen-reader labels, from the first shift to the last.' },
];

const STEPS: { icon: IconName; title: string; body: string }[] = [
  { icon: 'person', title: 'Create your account', body: 'Sign up free in under a minute with email, Google or Apple.' },
  { icon: 'briefcase', title: 'Add your jobs', body: 'Give each employer a name, hourly rate and colour.' },
  { icon: 'timer', title: 'Log shifts, watch pay add up', body: 'Run a timer or add shifts later. Your week updates live.' },
];

const COMPARE = [
  'Each employer’s rate kept separate',
  'Overtime worked out for you',
  'Timer that survives closing the app',
  'Works without signal',
  'Same records on phone and web',
  'Weekly totals ready for payslip checks',
];

const FAQS = [
  { q: 'Is ShiftWallet free?', a: 'Yes, it’s free to start, and you don’t need a card to sign up.' },
  { q: 'Can I track more than one job?', a: 'That’s what it’s built for. Add as many employers as you like, each with its own rate, colour and logo, and see them side by side.' },
  { q: 'Does it work without internet?', a: 'Yes. Shifts are saved on your device first, so you can log and edit with no signal. They sync to your account when you’re back online.' },
  { q: 'Can I change a shift after it’s finished?', a: 'Any time. Open the shift and adjust the date, start, end or breaks, and your hours and pay are recalculated straight away.' },
  { q: 'Is my data private?', a: 'Your account can only ever read its own records. You can download everything as a PDF, or delete your account and data whenever you want.' },
  { q: 'Which phones does it work on?', a: 'ShiftWallet runs in any modern browser today. Add it to your home screen for a full-screen app. Native iPhone and Android apps are on the way.' },
];

export default function Welcome() {
  const status = useAuthStore((s) => s.status);
  if (Platform.OS !== 'web') return <Redirect href="/auth/sign-up" />;
  if (status === 'authenticated') return <Redirect href="/" />;
  return <Landing />;
}

function Landing() {
  const t = useTheme();
  const insets = useSafeAreaInsets();
  const { width } = useWindowDimensions();
  const desktop = width >= 1000;
  const tablet = width >= 700;
  const scroll = useRef<ScrollViewInstance>(null);
  const offsets = useRef<Record<SectionId, number>>({ features: 0, how: 0, compare: 0, faq: 0 });
  const [menuOpen, setMenuOpen] = useState(false);
  const [openFaq, setOpenFaq] = useState<number | null>(0);
  const [scrolled, setScrolled] = useState(false);

  const go = (id: SectionId) => {
    setMenuOpen(false);
    scroll.current?.scrollTo({ y: Math.max(0, offsets.current[id] - 76), animated: true });
  };
  const getStarted = () => router.push('/auth/sign-up');
  const logIn = () => router.push('/auth/sign-in');

  const h1 = desktop ? 68 : tablet ? 52 : 40;
  const h2 = desktop ? 46 : 32;

  return (
    <View style={{ flex: 1, backgroundColor: C.deep }}>
      {/* ── Header: glass bar over the dark hero ───────────────────────── */}
      <View
        style={[
          { paddingTop: insets.top, zIndex: 10, borderBottomWidth: 1, borderBottomColor: scrolled ? 'rgba(255,255,255,0.08)' : 'transparent', backgroundColor: scrolled ? 'rgba(11,22,38,0.82)' : C.deep },
          web({ backdropFilter: 'saturate(180%) blur(14px)', WebkitBackdropFilter: 'saturate(180%) blur(14px)', transition: 'background-color 200ms ease, border-color 200ms ease' }),
        ]}>
        <Container style={{ height: 72, flexDirection: 'row', alignItems: 'center', gap: 8 }}>
          <Pressable accessibilityRole="link" accessibilityLabel="ShiftWallet home" onPress={() => scroll.current?.scrollTo({ y: 0, animated: true })} style={{ flex: 1, flexDirection: 'row', alignItems: 'center', gap: 10 }}>
            <View style={[{ borderRadius: 10 }, web({ boxShadow: '0 0 0 1px rgba(255,255,255,0.12), 0 6px 20px rgba(43,182,115,0.25)' })]}>
              <LogoMark size={34} />
            </View>
            <Text style={{ fontFamily: t.fonts.displayBold, fontSize: 21, color: C.white, letterSpacing: -0.3 }}>ShiftWallet</Text>
          </Pressable>
          {desktop &&
            NAV_LINKS.map((l) => (
              <Pressable key={l.label} accessibilityRole="link" onPress={() => go(l.target)} style={({ hovered }: { hovered?: boolean }) => ({ paddingHorizontal: 14, minHeight: 44, justifyContent: 'center', borderRadius: 10, backgroundColor: hovered ? 'rgba(255,255,255,0.07)' : 'transparent' })}>
                <Text style={{ fontFamily: t.fonts.medium, fontSize: 15, color: C.mist }}>{l.label}</Text>
              </Pressable>
            ))}
          {tablet && (
            <Pressable accessibilityRole="link" onPress={logIn} style={({ hovered }: { hovered?: boolean }) => ({ paddingHorizontal: 14, minHeight: 44, justifyContent: 'center', borderRadius: 10, backgroundColor: hovered ? 'rgba(255,255,255,0.07)' : 'transparent' })}>
              <Text style={{ fontFamily: t.fonts.semibold, fontSize: 15, color: C.white }}>Log in</Text>
            </Pressable>
          )}
          <CtaButton label="Get started" onPress={getStarted} compact />
          {!desktop && (
            <Pressable accessibilityRole="button" accessibilityLabel="Open menu" onPress={() => setMenuOpen(true)} style={{ width: 44, height: 44, borderRadius: 12, alignItems: 'center', justifyContent: 'center', borderWidth: 1, borderColor: 'rgba(255,255,255,0.16)', marginLeft: 4 }}>
              <Icon name="menu" size={20} color={C.white} />
            </Pressable>
          )}
        </Container>
      </View>

      <ScrollView ref={scroll} style={{ flex: 1, backgroundColor: C.page }} scrollEventThrottle={32} onScroll={(e) => setScrolled(e.nativeEvent.contentOffset.y > 8)}>
        {/* ── Hero ─────────────────────────────────────────────────────── */}
        <View
          style={[
            { backgroundColor: C.deep, overflow: 'hidden' },
            web({
              backgroundImage: [
                'radial-gradient(800px 420px at 78% 18%, rgba(59,130,246,0.22), transparent 60%)',
                'radial-gradient(620px 420px at 12% 92%, rgba(43,182,115,0.18), transparent 60%)',
                `linear-gradient(180deg, ${C.deep} 0%, ${C.ink} 100%)`,
              ].join(','),
            }),
          ]}>
          <View pointerEvents="none" style={[{ position: 'absolute', top: 0, right: 0, bottom: 0, left: 0 }, web({ backgroundImage: 'linear-gradient(rgba(255,255,255,0.035) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.035) 1px, transparent 1px)', backgroundSize: '44px 44px', maskImage: 'radial-gradient(ellipse at 40% 30%, black 20%, transparent 75%)', WebkitMaskImage: 'radial-gradient(ellipse at 40% 30%, black 20%, transparent 75%)' })]} />
          <Container style={{ paddingTop: desktop ? 88 : 48, paddingBottom: desktop ? 140 : 110, flexDirection: desktop ? 'row' : 'column', alignItems: 'center', gap: desktop ? 40 : 56 }}>
            <View style={{ flex: desktop ? 1.1 : undefined, gap: 26, alignItems: desktop ? 'flex-start' : 'center', width: desktop ? undefined : '100%' }}>
              <Animated.View entering={FadeInDown.duration(600)}>
                <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10, paddingLeft: 6, paddingRight: 14, paddingVertical: 6, borderRadius: 999, backgroundColor: 'rgba(255,255,255,0.06)', borderWidth: 1, borderColor: 'rgba(255,255,255,0.12)' }}>
                  <View style={{ paddingHorizontal: 9, paddingVertical: 3, borderRadius: 999, backgroundColor: C.green }}>
                    <Text style={{ fontFamily: t.fonts.semibold, fontSize: 12, color: C.white, letterSpacing: 0.4 }}>NEW</Text>
                  </View>
                  <Text style={{ fontFamily: t.fonts.medium, fontSize: 14, color: C.mist }}>Fix any shift after it ends, in one tap</Text>
                </View>
              </Animated.View>

              <Animated.View entering={FadeInDown.delay(80).duration(700)} style={{ width: '100%' }}>
                <Text accessibilityRole="header" align={desktop ? 'left' : 'center'} style={{ fontFamily: t.fonts.displayBold, fontSize: h1, lineHeight: h1 * 1.02, letterSpacing: desktop ? -2.6 : -1.4, color: C.white }}>
                  Every shift.{'\n'}Every employer.{'\n'}
                  <Text style={[{ fontFamily: t.fonts.displayBold, fontSize: h1, lineHeight: h1 * 1.02, letterSpacing: desktop ? -2.6 : -1.4, color: C.mint }, web({ backgroundImage: `linear-gradient(90deg, ${C.mint} 0%, #8BE3B8 45%, #7FB8FF 100%)`, WebkitBackgroundClip: 'text', backgroundClip: 'text', WebkitTextFillColor: 'transparent' })]}>
                    One clear view of your pay.
                  </Text>
                </Text>
              </Animated.View>

              <Animated.View entering={FadeInDown.delay(160).duration(700)}>
                <Text align={desktop ? 'left' : 'center'} style={{ fontFamily: t.fonts.regular, fontSize: desktop ? 20 : 17, lineHeight: desktop ? 31 : 27, color: C.mist, maxWidth: 560 }}>
                  ShiftWallet tracks your hours, breaks and earnings across every job you work, so you always know what you’ve earned. Down to the penny, even offline.
                </Text>
              </Animated.View>

              <Animated.View entering={FadeInDown.delay(240).duration(700)} style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 12, justifyContent: desktop ? 'flex-start' : 'center' }}>
                <CtaButton label="Create free account" onPress={getStarted} arrow />
                <GhostButton label="See how it works" onPress={() => go('how')} />
              </Animated.View>

              <Animated.View entering={FadeInDown.delay(320).duration(700)} style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 18, justifyContent: desktop ? 'flex-start' : 'center' }}>
                {['Free to start', 'No card needed', 'Works offline'].map((x) => (
                  <View key={x} style={{ flexDirection: 'row', alignItems: 'center', gap: 7 }}>
                    <View style={{ width: 18, height: 18, borderRadius: 9, backgroundColor: 'rgba(43,182,115,0.18)', alignItems: 'center', justifyContent: 'center' }}>
                      <Icon name="check" size={12} color={C.mint} strokeWidth={3} />
                    </View>
                    <Text style={{ fontFamily: t.fonts.medium, fontSize: 14, color: C.fog }}>{x}</Text>
                  </View>
                ))}
              </Animated.View>
            </View>

            <Animated.View entering={FadeInUp.delay(200).duration(900)} style={{ flex: desktop ? 1 : undefined, alignItems: 'center', justifyContent: 'center' }}>
              <HeroVisual showFloats={tablet} />
            </Animated.View>
          </Container>
        </View>

        {/* ── Stats: card overlapping the hero ─────────────────────────── */}
        <Container style={{ marginTop: -64, zIndex: 2 }}>
          <View
            style={[
              { backgroundColor: C.white, borderRadius: 24, borderWidth: 1, borderColor: C.line, flexDirection: 'row', flexWrap: 'wrap', paddingVertical: 8 },
              web({ boxShadow: '0 1px 2px rgba(15,27,45,0.04), 0 24px 60px rgba(15,27,45,0.12)' }),
            ]}>
            {STATS.map((s, i) => (
              <View key={s.label} style={{ flexBasis: desktop ? '25%' : '50%', paddingHorizontal: tablet ? 28 : 18, paddingVertical: tablet ? 22 : 16, gap: 6, borderLeftWidth: desktop && i > 0 ? 1 : 0, borderLeftColor: C.line }}>
                <Text style={[{ fontFamily: t.fonts.displayBold, fontSize: 40, lineHeight: 44, letterSpacing: -1.2, color: C.navy }, web({ backgroundImage: `linear-gradient(135deg, ${C.navy}, ${C.green})`, WebkitBackgroundClip: 'text', backgroundClip: 'text', WebkitTextFillColor: 'transparent' })]}>
                  {s.value}
                </Text>
                <Text style={{ fontFamily: t.fonts.regular, fontSize: 14, lineHeight: 20, color: C.body }}>{s.label}</Text>
              </View>
            ))}
          </View>
        </Container>

        {/* ── Made for ─────────────────────────────────────────────────── */}
        <Container style={{ paddingTop: 56, paddingBottom: 8, alignItems: 'center', gap: 16 }}>
          <Text style={{ fontFamily: t.fonts.semibold, fontSize: 13, letterSpacing: 1.6, color: C.fog }}>MADE FOR PEOPLE WHO WORK HARD</Text>
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center', gap: 10 }}>
            {MADE_FOR.map((m) => (
              <View key={m} style={{ backgroundColor: C.white, borderRadius: 999, borderWidth: 1, borderColor: C.line, paddingHorizontal: 16, paddingVertical: 9 }}>
                <Text style={{ fontFamily: t.fonts.medium, fontSize: 14, color: C.body }}>{m}</Text>
              </View>
            ))}
          </View>
        </Container>

        {/* ── Features: bento grid ─────────────────────────────────────── */}
        <View onLayout={(e: LayoutChangeEvent) => (offsets.current.features = e.nativeEvent.layout.y)} nativeID="features">
          <Container style={{ paddingVertical: desktop ? 112 : 72, gap: 48 }}>
            <SectionHeading eyebrow="Features" size={h2} sub="Built for real shifts: late finishes, split days, two jobs in one week, and no signal in the stockroom.">
              Everything you need to know what you’re owed
            </SectionHeading>

            <View style={{ gap: 18 }}>
              <View style={{ flexDirection: desktop ? 'row' : 'column', gap: 18 }}>
                <BentoCard dark style={{ flex: desktop ? 1.35 : undefined }}>
                  <FeatureText dark icon="timer" title="A live timer you can trust" body="Start when you clock in, pause for breaks, stop when you leave. Time comes from saved timestamps, so closing the app or a flat battery never loses a minute." />
                  <TimerVisual />
                </BentoCard>
                <BentoCard style={{ flex: desktop ? 1 : undefined }}>
                  <FeatureText icon="briefcase" title="Every employer, side by side" body="Each job keeps its own rate, colour and logo. See exactly what each one owes you this week." />
                  <EmployerBars />
                </BentoCard>
              </View>
              <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 18 }}>
                {SMALL_FEATURES.map((f) => (
                  <BentoCard key={f.title} style={{ flexGrow: 1, flexBasis: desktop ? '30%' : tablet ? '45%' : '100%' }}>
                    <FeatureText icon={f.icon} title={f.title} body={f.body} small />
                  </BentoCard>
                ))}
              </View>
            </View>
          </Container>
        </View>

        {/* ── How it works ─────────────────────────────────────────────── */}
        <View onLayout={(e: LayoutChangeEvent) => (offsets.current.how = e.nativeEvent.layout.y)} nativeID="how" style={{ backgroundColor: C.white, borderTopWidth: 1, borderBottomWidth: 1, borderColor: C.line }}>
          <Container style={{ paddingVertical: desktop ? 112 : 72, gap: 56 }}>
            <SectionHeading eyebrow="How it works" size={h2} center sub="No setup headaches. Most people log their first shift within two minutes.">
              Up and running in three steps
            </SectionHeading>
            <View style={{ flexDirection: desktop ? 'row' : 'column', gap: desktop ? 28 : 36 }}>
              {desktop && <View pointerEvents="none" style={[{ position: 'absolute', top: 36, left: '17%', right: '17%', height: 2 }, web({ backgroundImage: `linear-gradient(90deg, ${C.green} 0 8px, transparent 8px 16px)`, backgroundSize: '16px 2px', opacity: 0.45 })]} />}
              {STEPS.map((s, i) => (
                <View key={s.title} style={{ flex: desktop ? 1 : undefined, alignItems: 'center', gap: 14, paddingHorizontal: 12 }}>
                  <View style={[{ width: 72, height: 72, borderRadius: 24, backgroundColor: C.navy, alignItems: 'center', justifyContent: 'center' }, web({ backgroundImage: `linear-gradient(145deg, ${C.navy}, ${C.navyDark})`, boxShadow: '0 14px 30px rgba(31,58,95,0.28)' })]}>
                    <Icon name={s.icon} size={30} color={C.white} />
                    <View style={{ position: 'absolute', top: -8, right: -8, width: 28, height: 28, borderRadius: 14, backgroundColor: C.green, alignItems: 'center', justifyContent: 'center', borderWidth: 3, borderColor: C.white }}>
                      <Text style={{ fontFamily: t.fonts.displayBold, fontSize: 13, color: C.white }}>{i + 1}</Text>
                    </View>
                  </View>
                  <Text align="center" style={{ fontFamily: t.fonts.displaySemibold, fontSize: 21, lineHeight: 27, color: C.text, marginTop: 6 }}>{s.title}</Text>
                  <Text align="center" style={{ fontFamily: t.fonts.regular, fontSize: 16, lineHeight: 25, color: C.body, maxWidth: 300 }}>{s.body}</Text>
                </View>
              ))}
            </View>
          </Container>
        </View>

        {/* ── Comparison ───────────────────────────────────────────────── */}
        <View onLayout={(e: LayoutChangeEvent) => (offsets.current.compare = e.nativeEvent.layout.y)} nativeID="compare">
          <Container style={{ paddingVertical: desktop ? 112 : 72, gap: 44, maxWidth: 940 }}>
            <SectionHeading eyebrow="Why ShiftWallet" size={h2} center sub="Notes apps and spreadsheets weren’t built for shift work. ShiftWallet was.">
              Stop doing payday maths by hand
            </SectionHeading>
            <View style={[{ backgroundColor: C.white, borderRadius: 24, borderWidth: 1, borderColor: C.line, overflow: 'hidden' }, web({ boxShadow: '0 20px 50px rgba(15,27,45,0.08)' })]}>
              <View style={{ flexDirection: 'row', alignItems: 'center', paddingHorizontal: tablet ? 28 : 16, paddingVertical: 18, backgroundColor: C.page, borderBottomWidth: 1, borderBottomColor: C.line }}>
                <Text style={{ flex: 1, fontFamily: t.fonts.semibold, fontSize: 13, letterSpacing: 1, color: C.fog }}>WHAT YOU GET</Text>
                <Text align="center" style={{ width: tablet ? 150 : 84, fontFamily: t.fonts.semibold, fontSize: 13, color: C.fog }}>{tablet ? 'Notes / spreadsheet' : 'Notes'}</Text>
                <View style={{ width: tablet ? 150 : 96, alignItems: 'center' }}>
                  <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6, backgroundColor: C.navy, paddingHorizontal: 10, paddingVertical: 5, borderRadius: 999 }}>
                    <LogoMark size={16} />
                    <Text style={{ fontFamily: t.fonts.semibold, fontSize: 12, color: C.white }}>ShiftWallet</Text>
                  </View>
                </View>
              </View>
              {COMPARE.map((row, i) => (
                <View key={row} style={{ flexDirection: 'row', alignItems: 'center', paddingHorizontal: tablet ? 28 : 16, paddingVertical: 17, borderTopWidth: i ? 1 : 0, borderTopColor: C.line }}>
                  <Text style={{ flex: 1, fontFamily: t.fonts.medium, fontSize: 16, lineHeight: 22, color: C.text }}>{row}</Text>
                  <View style={{ width: tablet ? 150 : 84, alignItems: 'center' }}>
                    <View style={{ width: 26, height: 26, borderRadius: 13, backgroundColor: '#F1F3F7', alignItems: 'center', justifyContent: 'center' }}>
                      <Icon name="close" size={14} color="#A3AEBD" strokeWidth={2.6} />
                    </View>
                  </View>
                  <View style={{ width: tablet ? 150 : 96, alignItems: 'center' }}>
                    <View style={{ width: 26, height: 26, borderRadius: 13, backgroundColor: C.green, alignItems: 'center', justifyContent: 'center' }}>
                      <Icon name="check" size={15} color={C.white} strokeWidth={3} />
                    </View>
                  </View>
                </View>
              ))}
            </View>
          </Container>
        </View>

        {/* ── FAQ ──────────────────────────────────────────────────────── */}
        <View onLayout={(e: LayoutChangeEvent) => (offsets.current.faq = e.nativeEvent.layout.y)} nativeID="faq" style={{ backgroundColor: C.white, borderTopWidth: 1, borderColor: C.line }}>
          <Container style={{ paddingVertical: desktop ? 112 : 72, gap: 40, maxWidth: 860 }}>
            <SectionHeading eyebrow="FAQ" size={h2} center>
              Questions, answered
            </SectionHeading>
            <View style={{ gap: 12 }}>
              {FAQS.map((f, i) => {
                const open = openFaq === i;
                return (
                  <View key={f.q} style={[{ borderRadius: 18, borderWidth: 1, borderColor: open ? 'rgba(31,58,95,0.25)' : C.line, backgroundColor: open ? C.page : C.white }, web({ transition: 'background-color 160ms ease, border-color 160ms ease' })]}>
                    <Pressable accessibilityRole="button" accessibilityState={{ expanded: open }} onPress={() => setOpenFaq(open ? null : i)} style={{ minHeight: 64, flexDirection: 'row', alignItems: 'center', gap: 16, paddingHorizontal: 22, paddingVertical: 18 }}>
                      <Text style={{ flex: 1, fontFamily: t.fonts.semibold, fontSize: 17, lineHeight: 24, color: C.text }}>{f.q}</Text>
                      <View style={[{ width: 32, height: 32, borderRadius: 16, alignItems: 'center', justifyContent: 'center', backgroundColor: open ? C.navy : '#EEF2F8', transform: [{ rotate: open ? '45deg' : '0deg' }] }, web({ transition: 'transform 200ms ease, background-color 200ms ease' })]}>
                        <Icon name="add" size={16} color={open ? C.white : C.navy} strokeWidth={2.6} />
                      </View>
                    </Pressable>
                    {open && (
                      <Animated.View entering={FadeInDown.duration(220)}>
                        <Text style={{ fontFamily: t.fonts.regular, fontSize: 16, lineHeight: 26, color: C.body, paddingHorizontal: 22, paddingBottom: 22, marginTop: -4 }}>{f.a}</Text>
                      </Animated.View>
                    )}
                  </View>
                );
              })}
            </View>
          </Container>
        </View>

        {/* ── Final call to action ─────────────────────────────────────── */}
        <View style={{ backgroundColor: C.white }}>
          <Container style={{ paddingBottom: desktop ? 112 : 72 }}>
            <View
              style={[
                { backgroundColor: C.deep, borderRadius: 32, paddingVertical: desktop ? 80 : 56, paddingHorizontal: 28, alignItems: 'center', gap: 22, overflow: 'hidden' },
                web({
                  backgroundImage: [
                    'radial-gradient(500px 260px at 15% 0%, rgba(43,182,115,0.35), transparent 70%)',
                    'radial-gradient(520px 280px at 90% 100%, rgba(59,130,246,0.30), transparent 70%)',
                    `linear-gradient(135deg, ${C.navy}, ${C.ink})`,
                  ].join(','),
                  boxShadow: '0 30px 80px rgba(14,27,46,0.35)',
                }),
              ]}>
              <View style={[{ borderRadius: 16 }, web({ boxShadow: '0 0 0 6px rgba(255,255,255,0.06), 0 12px 30px rgba(0,0,0,0.3)' })]}>
                <LogoMark size={56} />
              </View>
              <Text align="center" style={{ fontFamily: t.fonts.displayBold, fontSize: desktop ? 48 : 32, lineHeight: desktop ? 54 : 38, letterSpacing: -1.2, color: C.white, maxWidth: 680 }}>
                Your next payday, with no surprises.
              </Text>
              <Text align="center" style={{ fontFamily: t.fonts.regular, fontSize: 18, lineHeight: 28, color: C.mist, maxWidth: 520 }}>
                Create your free account in under a minute and see every job’s pay in one place.
              </Text>
              <View style={{ flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center', gap: 12, marginTop: 6 }}>
                <CtaButton label="Create free account" onPress={getStarted} arrow />
                <GhostButton label="Log in" onPress={logIn} />
              </View>
            </View>
          </Container>
        </View>

        {/* ── Footer ───────────────────────────────────────────────────── */}
        <View style={{ backgroundColor: C.ink }}>
          <Container style={{ paddingTop: 56, paddingBottom: 40 + insets.bottom, gap: 40 }}>
            <View style={{ flexDirection: tablet ? 'row' : 'column', gap: 36 }}>
              <View style={{ flex: tablet ? 1.4 : undefined, gap: 14 }}>
                <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
                  <LogoMark size={30} />
                  <Text style={{ fontFamily: t.fonts.displayBold, fontSize: 19, color: C.white }}>ShiftWallet</Text>
                </View>
                <Text style={{ fontFamily: t.fonts.regular, fontSize: 15, lineHeight: 23, color: C.fog, maxWidth: 340 }}>
                  Every shift. Every employer. One clear view of your pay.
                </Text>
              </View>
              <FooterColumn title="Product" links={NAV_LINKS.map((l) => ({ label: l.label, onPress: () => go(l.target) }))} />
              <FooterColumn
                title="Account"
                links={[
                  { label: 'Create account', onPress: getStarted },
                  { label: 'Log in', onPress: logIn },
                  { label: 'Reset password', onPress: () => router.push('/auth/forgot-password') },
                ]}
              />
            </View>
            <View style={{ height: 1, backgroundColor: 'rgba(255,255,255,0.08)' }} />
            <View style={{ flexDirection: tablet ? 'row' : 'column', justifyContent: 'space-between', gap: 10 }}>
              <Text style={{ fontFamily: t.fonts.regular, fontSize: 14, color: C.fog }}>© 2026 ShiftWallet. All rights reserved.</Text>
              <Text style={{ fontFamily: t.fonts.regular, fontSize: 14, color: C.fog }}>Made for everyone working more than one job.</Text>
            </View>
          </Container>
        </View>
      </ScrollView>

      {/* ── Mobile menu sheet ──────────────────────────────────────────── */}
      <Modal visible={menuOpen} transparent animationType="fade" onRequestClose={() => setMenuOpen(false)}>
        <Pressable accessibilityLabel="Close menu" onPress={() => setMenuOpen(false)} style={{ flex: 1, backgroundColor: 'rgba(11,22,38,0.6)', justifyContent: 'flex-end' }}>
          <Pressable style={{ backgroundColor: C.white, borderTopLeftRadius: 28, borderTopRightRadius: 28, padding: 24, paddingBottom: insets.bottom + 24, gap: 4 }}>
            <View style={{ alignSelf: 'center', width: 40, height: 5, borderRadius: 3, backgroundColor: C.line, marginBottom: 12 }} />
            {NAV_LINKS.map((l) => (
              <Pressable key={l.label} accessibilityRole="link" onPress={() => go(l.target)} style={({ pressed }) => ({ minHeight: 54, flexDirection: 'row', alignItems: 'center', borderBottomWidth: 1, borderBottomColor: C.line, opacity: pressed ? 0.6 : 1 })}>
                <Text style={{ flex: 1, fontFamily: t.fonts.semibold, fontSize: 17, color: C.text }}>{l.label}</Text>
                <Icon name="chevronRight" size={18} color={C.fog} />
              </Pressable>
            ))}
            <Pressable accessibilityRole="link" onPress={() => { setMenuOpen(false); logIn(); }} style={{ minHeight: 54, justifyContent: 'center' }}>
              <Text style={{ fontFamily: t.fonts.semibold, fontSize: 17, color: C.navy }}>Log in</Text>
            </Pressable>
            <CtaButton label="Create free account" onPress={() => { setMenuOpen(false); getStarted(); }} arrow full />
          </Pressable>
        </Pressable>
      </Modal>
    </View>
  );
}

// ── Building blocks ──────────────────────────────────────────────────────────

/** Centres content at max 1200px with side padding. */
function Container({ children, style }: { children: ReactNode; style?: ViewStyle }) {
  return <View style={[{ width: '100%', maxWidth: 1200, alignSelf: 'center', paddingHorizontal: 24 }, style]}>{children}</View>;
}

/** Bright green call-to-action with a soft glow. */
function CtaButton({ label, onPress, arrow, compact, full }: { label: string; onPress: () => void; arrow?: boolean; compact?: boolean; full?: boolean }) {
  const t = useTheme();
  return (
    <Pressable
      accessibilityRole="button"
      onPress={onPress}
      style={({ hovered, pressed }: { hovered?: boolean; pressed: boolean }) => [
        { minHeight: compact ? 42 : 56, paddingHorizontal: compact ? 18 : 28, borderRadius: compact ? 12 : 16, backgroundColor: C.green, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 10, alignSelf: full ? 'stretch' : 'auto', marginTop: full ? 12 : 0 },
        web({
          backgroundImage: 'linear-gradient(180deg, #34C77F 0%, #23A565 100%)',
          boxShadow: hovered ? '0 0 0 1px rgba(255,255,255,0.15) inset, 0 14px 34px rgba(43,182,115,0.45)' : '0 0 0 1px rgba(255,255,255,0.12) inset, 0 8px 22px rgba(43,182,115,0.32)',
          transform: pressed ? 'translateY(1px) scale(0.99)' : hovered ? 'translateY(-1px)' : 'none',
          transition: 'transform 140ms ease, box-shadow 180ms ease',
        }),
      ]}>
      <Text style={{ fontFamily: t.fonts.semibold, fontSize: compact ? 15 : 17, color: C.white }}>{label}</Text>
      {arrow && <Icon name="chevronRight" size={18} color={C.white} strokeWidth={2.6} />}
    </Pressable>
  );
}

/** Translucent secondary button for dark backgrounds. */
function GhostButton({ label, onPress }: { label: string; onPress: () => void }) {
  const t = useTheme();
  return (
    <Pressable
      accessibilityRole="button"
      onPress={onPress}
      style={({ hovered }: { hovered?: boolean }) => [
        { minHeight: 56, paddingHorizontal: 26, borderRadius: 16, borderWidth: 1, borderColor: 'rgba(255,255,255,0.2)', backgroundColor: hovered ? 'rgba(255,255,255,0.12)' : 'rgba(255,255,255,0.06)', alignItems: 'center', justifyContent: 'center' },
        web({ transition: 'background-color 160ms ease' }),
      ]}>
      <Text style={{ fontFamily: t.fonts.semibold, fontSize: 17, color: C.white }}>{label}</Text>
    </Pressable>
  );
}

function SectionHeading({ eyebrow, children, size, center, sub }: { eyebrow: string; children: string; size: number; center?: boolean; sub?: string }) {
  const t = useTheme();
  return (
    <View style={{ gap: 16, alignItems: center ? 'center' : 'flex-start', maxWidth: 760, alignSelf: center ? 'center' : 'flex-start' }}>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8, backgroundColor: 'rgba(43,182,115,0.1)', paddingHorizontal: 12, paddingVertical: 5, borderRadius: 999 }}>
        <View style={{ width: 6, height: 6, borderRadius: 3, backgroundColor: C.green }} />
        <Text style={{ fontFamily: t.fonts.semibold, fontSize: 13, letterSpacing: 1.2, color: brand.greenText }}>{eyebrow.toUpperCase()}</Text>
      </View>
      <Text accessibilityRole="header" align={center ? 'center' : undefined} style={{ fontFamily: t.fonts.displayBold, fontSize: size, lineHeight: size * 1.1, letterSpacing: -1.2, color: C.text }}>
        {children}
      </Text>
      {sub && (
        <Text align={center ? 'center' : undefined} style={{ fontFamily: t.fonts.regular, fontSize: 18, lineHeight: 28, color: C.body, maxWidth: 620 }}>
          {sub}
        </Text>
      )}
    </View>
  );
}

function BentoCard({ children, dark, style }: { children: ReactNode; dark?: boolean; style?: ViewStyle }) {
  return (
    <View
      style={[
        { borderRadius: 26, padding: 28, gap: 24, overflow: 'hidden', backgroundColor: dark ? C.deep : C.white, borderWidth: 1, borderColor: dark ? 'rgba(255,255,255,0.06)' : C.line },
        web(
          dark
            ? { backgroundImage: `radial-gradient(420px 240px at 100% 0%, rgba(59,130,246,0.25), transparent 70%), linear-gradient(160deg, ${C.navy}, ${C.ink})`, boxShadow: '0 24px 60px rgba(14,27,46,0.28)' }
            : { boxShadow: '0 1px 2px rgba(15,27,45,0.04), 0 12px 32px rgba(15,27,45,0.06)' },
        ),
        style,
      ]}>
      {children}
    </View>
  );
}

function FeatureText({ icon, title, body, dark, small }: { icon: IconName; title: string; body: string; dark?: boolean; small?: boolean }) {
  const t = useTheme();
  return (
    <View style={{ gap: 12 }}>
      <View style={[{ width: 48, height: 48, borderRadius: 14, alignItems: 'center', justifyContent: 'center', backgroundColor: dark ? 'rgba(255,255,255,0.08)' : '#EEF3FA', borderWidth: 1, borderColor: dark ? 'rgba(255,255,255,0.1)' : '#E1E8F2' }]}>
        <Icon name={icon} size={22} color={dark ? C.mint : C.navy} />
      </View>
      <Text style={{ fontFamily: t.fonts.displaySemibold, fontSize: small ? 19 : 24, lineHeight: small ? 25 : 30, letterSpacing: -0.4, color: dark ? C.white : C.text, marginTop: 4 }}>{title}</Text>
      <Text style={{ fontFamily: t.fonts.regular, fontSize: 15.5, lineHeight: 24, color: dark ? C.mist : C.body, maxWidth: 520 }}>{body}</Text>
    </View>
  );
}

/** Phone preview with floating status cards and a soft glow. */
function HeroVisual({ showFloats }: { showFloats: boolean }) {
  return (
    <View style={{ width: showFloats ? 580 : 340, maxWidth: '100%', height: 620, alignItems: 'center', justifyContent: 'center' }}>
      <View pointerEvents="none" style={[{ position: 'absolute', width: 460, height: 460, borderRadius: 230 }, web({ backgroundImage: 'radial-gradient(circle, rgba(43,182,115,0.35) 0%, rgba(59,130,246,0.18) 40%, transparent 70%)', filter: 'blur(10px)' })]} />
      <Float delay={0} amplitude={6}>
        <View style={web({ transform: 'perspective(1400px) rotateY(-8deg) rotateX(4deg)' })}>
          <PhoneMockup />
        </View>
      </Float>
      {showFloats && (
        <>
          <Float delay={300} style={{ position: 'absolute', top: 54, left: -36 }}>
            <FloatCard icon="check" tint={C.green} title="Shift saved" sub="Corner Café · +£68.40" />
          </Float>
          <Float delay={900} style={{ position: 'absolute', top: 300, right: -34 }}>
            <LiveTimerCard />
          </Float>
          <Float delay={600} style={{ position: 'absolute', bottom: 118, left: -28 }}>
            <FloatCard icon="cloud" tint={brand.blue} title="Synced" sub="Phone · Laptop · Tablet" />
          </Float>
        </>
      )}
    </View>
  );
}

/** Gentle up-and-down bob. */
function Float({ children, delay, amplitude = 9, style }: { children: ReactNode; delay: number; amplitude?: number; style?: ViewStyle }) {
  const y = useSharedValue(0);
  useEffect(() => {
    y.value = withDelay(delay, withRepeat(withSequence(withTiming(-amplitude, { duration: 2600, easing: Easing.inOut(Easing.sin) }), withTiming(0, { duration: 2600, easing: Easing.inOut(Easing.sin) })), -1));
  }, [y, delay, amplitude]);
  const anim = useAnimatedStyle(() => ({ transform: [{ translateY: y.value }] }));
  return <Animated.View style={[style, anim]}>{children}</Animated.View>;
}

function FloatCard({ icon, tint, title, sub }: { icon: IconName; tint: string; title: string; sub: string }) {
  const t = useTheme();
  return (
    <View style={[{ flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 12, paddingLeft: 12, paddingRight: 18, borderRadius: 18, backgroundColor: 'rgba(255,255,255,0.96)' }, web({ boxShadow: '0 18px 40px rgba(0,0,0,0.28), 0 0 0 1px rgba(255,255,255,0.6) inset', backdropFilter: 'blur(10px)' })]}>
      <View style={{ width: 38, height: 38, borderRadius: 12, backgroundColor: tint, alignItems: 'center', justifyContent: 'center' }}>
        <Icon name={icon} size={19} color={C.white} strokeWidth={2.6} />
      </View>
      <View style={{ gap: 1 }}>
        <Text style={{ fontFamily: t.fonts.semibold, fontSize: 15, color: C.text }}>{title}</Text>
        <Text style={{ fontFamily: t.fonts.regular, fontSize: 13, color: C.body }}>{sub}</Text>
      </View>
    </View>
  );
}

/** A real ticking clock, so the hero feels alive. */
function LiveTimerCard() {
  const t = useTheme();
  const [secs, setSecs] = useState(4 * 3600 + 12 * 60 + 33);
  useEffect(() => {
    const id = setInterval(() => setSecs((s) => s + 1), 1000);
    return () => clearInterval(id);
  }, []);
  const pad = (n: number) => String(n).padStart(2, '0');
  const clock = `${pad(Math.floor(secs / 3600))}:${pad(Math.floor((secs % 3600) / 60))}:${pad(secs % 60)}`;
  return (
    <View style={[{ padding: 16, borderRadius: 20, backgroundColor: C.navy, gap: 6, minWidth: 190, borderWidth: 1, borderColor: 'rgba(255,255,255,0.12)' }, web({ boxShadow: '0 18px 40px rgba(0,0,0,0.35)' })]}>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 7 }}>
        <View style={[{ width: 8, height: 8, borderRadius: 4, backgroundColor: C.mint }, web({ boxShadow: '0 0 0 4px rgba(95,211,154,0.2)' })]} />
        <Text style={{ fontFamily: t.fonts.semibold, fontSize: 12, letterSpacing: 0.8, color: C.mint }}>ON THE CLOCK</Text>
      </View>
      <Text numeric style={{ fontFamily: t.fonts.displayBold, fontSize: 30, lineHeight: 34, letterSpacing: -0.5, color: C.white }}>{clock}</Text>
      <Text style={{ fontFamily: t.fonts.regular, fontSize: 13, color: C.mist }}>Northside Warehouse</Text>
    </View>
  );
}

/** Mini timer mock inside the timer feature card. */
function TimerVisual() {
  const t = useTheme();
  return (
    <View style={{ borderRadius: 20, padding: 20, backgroundColor: 'rgba(255,255,255,0.05)', borderWidth: 1, borderColor: 'rgba(255,255,255,0.1)', gap: 16 }}>
      <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
          <View style={{ width: 10, height: 10, borderRadius: 5, backgroundColor: brand.amber }} />
          <Text style={{ fontFamily: t.fonts.semibold, fontSize: 15, color: C.white }}>City Events Co.</Text>
        </View>
        <View style={{ paddingHorizontal: 10, paddingVertical: 4, borderRadius: 999, backgroundColor: 'rgba(95,211,154,0.15)' }}>
          <Text style={{ fontFamily: t.fonts.semibold, fontSize: 12, color: C.mint }}>Working</Text>
        </View>
      </View>
      <Text numeric style={{ fontFamily: t.fonts.displayBold, fontSize: 52, lineHeight: 56, letterSpacing: -1.5, color: C.white }}>06:42:18</Text>
      <View style={{ flexDirection: 'row', gap: 10 }}>
        {[
          { label: 'Break', icon: 'coffee' as IconName },
          { label: 'Pause', icon: 'pause' as IconName },
        ].map((b) => (
          <View key={b.label} style={{ flex: 1, height: 44, borderRadius: 12, borderWidth: 1, borderColor: 'rgba(255,255,255,0.14)', flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 6 }}>
            <Icon name={b.icon} size={16} color={C.mist} />
            <Text style={{ fontFamily: t.fonts.semibold, fontSize: 14, color: C.mist }}>{b.label}</Text>
          </View>
        ))}
        <View style={{ flex: 1, height: 44, borderRadius: 12, backgroundColor: '#E5484D', flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 6 }}>
          <Icon name="stop" size={14} color={C.white} />
          <Text style={{ fontFamily: t.fonts.semibold, fontSize: 14, color: C.white }}>Stop</Text>
        </View>
      </View>
    </View>
  );
}

/** Mini per-employer bars inside the employers feature card. */
function EmployerBars() {
  const t = useTheme();
  const rows = [
    { name: 'Corner Café', color: brand.navy, amount: '£188.10', pct: 1 },
    { name: 'Northside Warehouse', color: brand.green, amount: '£138.05', pct: 0.73 },
    { name: 'City Events Co.', color: brand.amber, amount: '£96.00', pct: 0.51 },
  ];
  return (
    <View style={{ gap: 16, padding: 20, borderRadius: 20, backgroundColor: C.page, borderWidth: 1, borderColor: C.line }}>
      <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'baseline' }}>
        <Text style={{ fontFamily: t.fonts.medium, fontSize: 13, color: C.body }}>This week</Text>
        <Text numeric style={{ fontFamily: t.fonts.displayBold, fontSize: 24, color: C.text, letterSpacing: -0.5 }}>£422.15</Text>
      </View>
      {rows.map((r) => (
        <View key={r.name} style={{ gap: 7 }}>
          <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
            <Text style={{ fontFamily: t.fonts.medium, fontSize: 14, color: C.text }}>{r.name}</Text>
            <Text numeric style={{ fontFamily: t.fonts.semibold, fontSize: 14, color: C.text }}>{r.amount}</Text>
          </View>
          <View style={{ height: 8, borderRadius: 4, backgroundColor: '#E3E9F2', overflow: 'hidden' }}>
            <View style={{ width: `${r.pct * 100}%`, height: 8, borderRadius: 4, backgroundColor: r.color }} />
          </View>
        </View>
      ))}
    </View>
  );
}

function FooterColumn({ title, links }: { title: string; links: { label: string; onPress: () => void }[] }) {
  const t = useTheme();
  return (
    <View style={{ flex: 1, gap: 12 }}>
      <Text style={{ fontFamily: t.fonts.semibold, fontSize: 13, letterSpacing: 1.2, color: C.white }}>{title.toUpperCase()}</Text>
      {links.map((l) => (
        <Pressable key={l.label} accessibilityRole="link" onPress={l.onPress} style={({ hovered }: { hovered?: boolean }) => ({ opacity: hovered ? 1 : 0.85 })}>
          {({ hovered }: { hovered?: boolean }) => <Text style={{ fontFamily: t.fonts.regular, fontSize: 15, color: hovered ? C.white : C.fog }}>{l.label}</Text>}
        </Pressable>
      ))}
    </View>
  );
}
