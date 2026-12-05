/**
 * Public landing page (website only). The phone app goes straight to sign-up.
 */
import { Redirect, router } from 'expo-router';
import { type ReactNode, useRef, useState } from 'react';
import { type LayoutChangeEvent, Modal, Platform, Pressable, ScrollView, type ScrollViewInstance, useWindowDimensions, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Logo } from '@/components/brand/Logo';
import { PhoneMockup } from '@/components/marketing/PhoneMockup';
import { Button } from '@/components/ui/Button';
import { Icon, type IconName } from '@/components/ui/Icon';
import { IconButton, IconTile } from '@/components/ui/Layout';
import { Text } from '@/components/ui/Text';
import { useAuthStore } from '@/store/authStore';
import { useTheme } from '@/theme/ThemeProvider';
import { brand, heroCard } from '@/theme/tokens';

type SectionId = 'features' | 'how' | 'faq';

const FEATURES: { icon: IconName; title: string; body: string }[] = [
  { icon: 'briefcase', title: 'All your employers', body: 'Keep every job separate, with its own rate and colour, so nothing gets mixed up.' },
  { icon: 'clock', title: 'Log shifts in seconds', body: 'Start a timer when you clock in, or add a shift afterwards with start, end and breaks.' },
  { icon: 'money', title: 'Know what you’ve earned', body: 'See your pay add up as you work, including overtime, before payday arrives.' },
  { icon: 'analytics', title: 'Clear summaries', body: 'Weekly and monthly totals by employer, ready when you need to check a payslip.' },
];

const STEPS = [
  { title: 'Create your account', body: 'Sign up in under a minute. Your shifts are saved and synced across your devices.' },
  { title: 'Add your employers', body: 'Enter each job’s name and hourly rate, and pick a colour to tell them apart.' },
  { title: 'Log shifts, see your pay', body: 'Add shifts as you work them and watch your week’s pay and hours update.' },
];

const FAQS = [
  { q: 'Is ShiftWallet free?', a: 'ShiftWallet is free to start. [Pricing details to be confirmed before launch.]' },
  { q: 'Why do I need an account?', a: 'Your account keeps your shifts backed up and lets you see the same records on your phone and on the web. Nothing is lost if you change phones.' },
  { q: 'Which phones does it work on?', a: 'ShiftWallet is coming to iPhone and Android. You can use it in your web browser today, on any phone or computer.' },
];

const NAV_LINKS: { label: string; target: SectionId | 'login' }[] = [
  { label: 'Features', target: 'features' },
  { label: 'How it works', target: 'how' },
  { label: 'FAQ', target: 'faq' },
  { label: 'Log in', target: 'login' },
];

const MADE_FOR = ['Students working part-time', 'Hospitality staff', 'Agency and gig workers', 'Carers and shift workers'];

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
  const desktop = width >= 960;
  const scroll = useRef<ScrollViewInstance>(null);
  const offsets = useRef<Record<SectionId, number>>({ features: 0, how: 0, faq: 0 });
  const [menuOpen, setMenuOpen] = useState(false);
  const [openFaq, setOpenFaq] = useState<number | null>(0);

  const go = (id: SectionId) => {
    setMenuOpen(false);
    scroll.current?.scrollTo({ y: Math.max(0, offsets.current[id] - 72), animated: true });
  };
  const getStarted = () => router.push('/auth/sign-up');
  const logIn = () => router.push('/auth/sign-in');
  const onNav = (target: SectionId | 'login') => (target === 'login' ? logIn() : go(target));

  const h1 = desktop ? 60 : 38;
  const h2 = desktop ? 42 : 30;

  return (
    <View style={{ flex: 1, backgroundColor: t.colors.card }}>
      {/* Header */}
      <View style={{ paddingTop: insets.top, backgroundColor: t.colors.card, borderBottomWidth: 1, borderBottomColor: t.colors.border, zIndex: 2 }}>
        <Container style={{ height: 72, flexDirection: 'row', alignItems: 'center', gap: t.spacing.lg }}>
          <View style={{ flex: 1 }}>
            <Logo />
          </View>
          {desktop &&
            NAV_LINKS.map((l) => (
              <Pressable key={l.label} accessibilityRole="link" onPress={() => onNav(l.target)} hitSlop={8} style={({ pressed }) => ({ paddingHorizontal: t.spacing.sm, minHeight: 44, justifyContent: 'center', opacity: pressed ? 0.6 : 1 })}>
                <Text variant="smallStrong" color={l.label === 'Log in' ? 'accent' : 'textSecondary'}>
                  {l.label}
                </Text>
              </Pressable>
            ))}
          <Button label="Get started" onPress={getStarted} haptic={false} />
          {!desktop && <IconButton icon="menu" label="Open menu" onPress={() => setMenuOpen(true)} />}
        </Container>
      </View>

      <ScrollView ref={scroll} style={{ flex: 1 }}>
        {/* Hero */}
        <View style={[{ backgroundColor: t.colors.background }, Platform.OS === 'web' && ({ backgroundImage: `linear-gradient(180deg, ${brand.bgSubtle} 0%, ${brand.bg} 100%)` } as object)]}>
          <Container style={{ paddingVertical: desktop ? 96 : 48, flexDirection: desktop ? 'row' : 'column', alignItems: 'center', gap: desktop ? 64 : 48 }}>
            <View style={{ flex: desktop ? 1 : undefined, gap: t.spacing.xxl, alignItems: 'flex-start' }}>
              <View style={{ backgroundColor: t.colors.positiveMuted, borderRadius: 999, paddingHorizontal: 14, paddingVertical: 6 }}>
                <Text variant="smallStrong" color="positiveText">
                  For anyone working more than one job
                </Text>
              </View>
              <Text accessibilityRole="header" style={{ fontFamily: t.fonts.displayBold, fontSize: h1, lineHeight: h1 * 1.08, letterSpacing: desktop ? -2 : -1, color: t.colors.text }}>
                Every shift. Every employer. <Text style={{ fontFamily: t.fonts.displayBold, fontSize: h1, lineHeight: h1 * 1.08, letterSpacing: desktop ? -2 : -1, color: t.colors.accent }}>One clear view of your pay.</Text>
              </Text>
              <Text variant="bodyLarge" color="textSecondary" style={{ fontSize: desktop ? 18 : 16, lineHeight: desktop ? 28 : 24, maxWidth: 540 }}>
                ShiftWallet tracks your shifts, hours and earnings across all your jobs, so you always know what you’ve worked and what you’re owed.
              </Text>
              <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: t.spacing.md, alignSelf: desktop ? 'flex-start' : 'stretch' }}>
                <Button label="Create free account" size="lg" onPress={getStarted} haptic={false} style={desktop ? undefined : { flexGrow: 1 }} />
                <Button label="See how it works" size="lg" variant="secondary" onPress={() => go('how')} haptic={false} style={desktop ? undefined : { flexGrow: 1 }} />
              </View>
              <Text variant="meta" color="textTertiary">
                Coming to iOS and Android · Sign up takes under a minute
              </Text>
            </View>
            <View style={{ alignItems: 'center', flex: desktop ? 1 : undefined }}>
              <PhoneMockup />
            </View>
          </Container>
        </View>

        {/* Made for */}
        <Container style={{ paddingVertical: t.spacing.xxxl, flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center', alignItems: 'center', gap: t.spacing.sm }}>
          <Text variant="smallStrong" color="textTertiary" style={{ marginRight: t.spacing.sm }}>
            Made for
          </Text>
          {MADE_FOR.map((m) => (
            <View key={m} style={{ backgroundColor: t.colors.chip, borderRadius: 999, paddingHorizontal: 14, paddingVertical: 8 }}>
              <Text variant="small" color="textSecondary">
                {m}
              </Text>
            </View>
          ))}
        </Container>

        {/* Features */}
        <View onLayout={(e: LayoutChangeEvent) => (offsets.current.features = e.nativeEvent.layout.y)} nativeID="features">
          <Container style={{ paddingVertical: desktop ? 96 : 64, gap: t.spacing.xxxl }}>
            <SectionHeading eyebrow="Features" size={h2}>
              Everything you need to keep track of your work, and nothing you don’t.
            </SectionHeading>
            <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: t.spacing.lg }}>
              {FEATURES.map((f) => (
                <View key={f.title} style={{ flexGrow: 1, flexBasis: 250, backgroundColor: t.colors.card, borderRadius: t.radius.card, borderWidth: 1, borderColor: t.colors.border, padding: t.spacing.xxl, gap: t.spacing.md }}>
                  <IconTile icon={f.icon} size={48} />
                  <Text style={{ fontFamily: t.fonts.displaySemibold, fontSize: 20, lineHeight: 26, color: t.colors.text }}>{f.title}</Text>
                  <Text variant="body" color="textSecondary">
                    {f.body}
                  </Text>
                </View>
              ))}
            </View>
          </Container>
        </View>

        {/* How it works */}
        <View onLayout={(e: LayoutChangeEvent) => (offsets.current.how = e.nativeEvent.layout.y)} nativeID="how" style={{ backgroundColor: t.colors.background }}>
          <Container style={{ paddingVertical: desktop ? 96 : 64, gap: t.spacing.xxxl }}>
            <SectionHeading eyebrow="How it works" size={h2}>
              Up and running in three steps
            </SectionHeading>
            <View style={{ flexDirection: desktop ? 'row' : 'column', gap: t.spacing.lg }}>
              {STEPS.map((s, i) => (
                <View key={s.title} style={{ flex: desktop ? 1 : undefined, backgroundColor: t.colors.card, borderRadius: t.radius.card, borderWidth: 1, borderColor: t.colors.border, padding: t.spacing.xxl, gap: t.spacing.md }}>
                  <View style={{ width: 40, height: 40, borderRadius: 20, backgroundColor: t.colors.accent, alignItems: 'center', justifyContent: 'center' }}>
                    <Text style={{ fontFamily: t.fonts.displayBold, fontSize: 18, color: t.colors.onAccent }}>{i + 1}</Text>
                  </View>
                  <Text style={{ fontFamily: t.fonts.displaySemibold, fontSize: 20, lineHeight: 26, color: t.colors.text }}>{s.title}</Text>
                  <Text variant="body" color="textSecondary">
                    {s.body}
                  </Text>
                </View>
              ))}
            </View>
          </Container>
        </View>

        {/* FAQ */}
        <View onLayout={(e: LayoutChangeEvent) => (offsets.current.faq = e.nativeEvent.layout.y)} nativeID="faq">
          <Container style={{ paddingVertical: desktop ? 96 : 64, gap: t.spacing.xxl, maxWidth: 820 }}>
            <SectionHeading eyebrow="FAQ" size={h2} center>
              Questions, answered
            </SectionHeading>
            <View style={{ borderTopWidth: 1, borderTopColor: t.colors.border }}>
              {FAQS.map((f, i) => {
                const open = openFaq === i;
                return (
                  <View key={f.q} style={{ borderBottomWidth: 1, borderBottomColor: t.colors.border }}>
                    <Pressable
                      accessibilityRole="button"
                      accessibilityState={{ expanded: open }}
                      onPress={() => setOpenFaq(open ? null : i)}
                      style={{ minHeight: 64, flexDirection: 'row', alignItems: 'center', gap: t.spacing.md, paddingVertical: t.spacing.lg }}>
                      <Text variant="bodyLarge" style={{ flex: 1, fontFamily: t.fonts.semibold }}>
                        {f.q}
                      </Text>
                      <View style={{ transform: [{ rotate: open ? '90deg' : '0deg' }] }}>
                        <Icon name="chevronRight" size={20} color={t.colors.accent} />
                      </View>
                    </Pressable>
                    {open && (
                      <Text variant="body" color="textSecondary" style={{ paddingBottom: t.spacing.xl }}>
                        {f.a}
                      </Text>
                    )}
                  </View>
                );
              })}
            </View>
          </Container>
        </View>

        {/* CTA band */}
        <Container style={{ paddingBottom: desktop ? 96 : 64 }}>
          <View style={{ backgroundColor: heroCard.background, borderRadius: t.radius.xxl, paddingVertical: desktop ? 64 : 48, paddingHorizontal: t.spacing.xxl, alignItems: 'center', gap: t.spacing.lg }}>
            <Text align="center" style={{ fontFamily: t.fonts.displayBold, fontSize: desktop ? 40 : 28, lineHeight: desktop ? 46 : 34, letterSpacing: -0.8, color: heroCard.text }}>
              Start tracking your next shift
            </Text>
            <Text variant="bodyLarge" align="center" style={{ color: heroCard.textMutedAlt, maxWidth: 520 }}>
              Create your free account in under a minute and see every job’s pay in one place.
            </Text>
            <Button label="Create free account" size="lg" variant="inverse" onPress={getStarted} haptic={false} />
          </View>
        </Container>

        {/* Footer */}
        <View style={{ borderTopWidth: 1, borderTopColor: t.colors.border }}>
          <Container style={{ paddingVertical: t.spacing.xxl, flexDirection: desktop ? 'row' : 'column', alignItems: desktop ? 'center' : 'flex-start', gap: t.spacing.lg }}>
            <Text variant="small" color="textTertiary" style={{ flex: desktop ? 1 : undefined }}>
              © 2026 ShiftWallet
            </Text>
            <View style={{ flexDirection: 'row', gap: t.spacing.xl }}>
              {['Privacy', 'Terms', 'Contact'].map((l) => (
                <Text key={l} variant="small" color="textTertiary">
                  {l}
                </Text>
              ))}
            </View>
          </Container>
        </View>
      </ScrollView>

      {/* Mobile menu sheet */}
      <Modal visible={menuOpen} transparent animationType="fade" onRequestClose={() => setMenuOpen(false)}>
        <Pressable accessibilityLabel="Close menu" onPress={() => setMenuOpen(false)} style={{ flex: 1, backgroundColor: t.colors.overlay, justifyContent: 'flex-end' }}>
          <Pressable style={{ backgroundColor: t.colors.card, borderTopLeftRadius: t.radius.xxl, borderTopRightRadius: t.radius.xxl, padding: t.spacing.xxl, paddingBottom: insets.bottom + t.spacing.xxl, gap: t.spacing.sm }}>
            {NAV_LINKS.map((l) => (
              <Pressable key={l.label} accessibilityRole="link" onPress={() => onNav(l.target)} style={({ pressed }) => ({ minHeight: 52, justifyContent: 'center', borderBottomWidth: 1, borderBottomColor: t.colors.divider, opacity: pressed ? 0.6 : 1 })}>
                <Text variant="bodyLarge" style={{ fontFamily: t.fonts.semibold }} color={l.label === 'Log in' ? 'accent' : 'text'}>
                  {l.label}
                </Text>
              </Pressable>
            ))}
            <Button label="Get started" size="lg" fullWidth onPress={getStarted} haptic={false} style={{ marginTop: t.spacing.md }} />
          </Pressable>
        </Pressable>
      </Modal>
    </View>
  );
}

/** Centres content at max 1200px with 24px side padding. */
function Container({ children, style }: { children: ReactNode; style?: object }) {
  return <View style={[{ width: '100%', maxWidth: 1200, alignSelf: 'center', paddingHorizontal: 24 }, style]}>{children}</View>;
}

function SectionHeading({ eyebrow, children, size, center }: { eyebrow: string; children: string; size: number; center?: boolean }) {
  const t = useTheme();
  return (
    <View style={{ gap: t.spacing.md, alignItems: center ? 'center' : 'flex-start', maxWidth: 760, alignSelf: center ? 'center' : 'flex-start' }}>
      <Text variant="overline" color="positiveText" style={{ textTransform: 'uppercase' }}>
        {eyebrow}
      </Text>
      <Text accessibilityRole="header" align={center ? 'center' : undefined} style={{ fontFamily: t.fonts.displayBold, fontSize: size, lineHeight: size * 1.15, letterSpacing: -0.8, color: t.colors.text }}>
        {children}
      </Text>
    </View>
  );
}
