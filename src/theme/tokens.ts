import type { TextStyle, ViewStyle } from 'react-native';

/**
 * ShiftWallet design tokens: the single source of truth for colour, type,
 * spacing, radius and elevation. Components never hardcode values.
 */

// ── Brand palette (raw values) ────────────────────────────────────────────────
export const brand = {
  navy: '#1F3A5F',
  navyDark: '#142840',
  green: '#2BB673', // fills only, never text on white
  greenText: '#17784A',
  greenSoft: '#E7F6EE',
  greenOnNavy: '#5FD39A',
  amber: '#F2A541',
  blue: '#3B82F6',
  berry: '#B23A48',
  danger: '#B42318',
  text: '#1A1A1A',
  textMuted: '#4A5462',
  textSubtle: '#5B6575',
  iconInactive: '#6B7480',
  bg: '#FFFFFF',
  bgSubtle: '#F4F7FB',
  bgTint: '#EEF2F8',
  chip: '#F1F4F8',
  border: '#E6EAF0',
  divider: '#EEF1F5',
  inputBorder: '#C9D3E0',
  barMuted: '#9FB3CC',
  stepTrack: '#D9E0EA',
  navyMutedText: '#C7D3E3',
  navyMutedTextAlt: '#D5DEEA',
  phoneFrame: '#0B0B0C',
} as const;

/** Semantic colours. Screens read these, so a theme swap is one object. */
export interface Palette {
  background: string; // screen background
  surface: string; // tracks, tinted fills, selected rows
  card: string;
  cardElevated: string;
  border: string;
  borderStrong: string; // inputs, secondary buttons
  divider: string;
  text: string;
  textSecondary: string; // paragraphs
  textTertiary: string; // captions, meta
  iconInactive: string;
  accent: string; // primary (navy)
  accentSecondary: string; // pressed primary
  accentMuted: string; // icon tiles, selected rows
  onAccent: string;
  positive: string; // green fill (bars, dots, progress)
  positiveText: string; // green text on light surfaces
  positiveMuted: string; // green badge / success background
  positiveOnAccent: string; // green on navy
  onAccentMuted: string; // secondary text on navy
  chip: string;
  barMuted: string;
  stepTrack: string;
  success: string;
  warning: string;
  warningMuted: string;
  danger: string;
  dangerMuted: string;
  info: string;
  overlay: string;
  shadow: string;
}

export const lightPalette: Palette = {
  background: brand.bgSubtle,
  surface: brand.bgTint,
  card: brand.bg,
  cardElevated: brand.bg,
  border: brand.border,
  borderStrong: brand.inputBorder,
  divider: brand.divider,
  text: brand.text,
  textSecondary: brand.textMuted,
  textTertiary: brand.textSubtle,
  iconInactive: brand.iconInactive,
  accent: brand.navy,
  accentSecondary: brand.navyDark,
  accentMuted: brand.bgTint,
  onAccent: '#FFFFFF',
  positive: brand.green,
  positiveText: brand.greenText,
  positiveMuted: brand.greenSoft,
  positiveOnAccent: brand.greenOnNavy,
  onAccentMuted: brand.navyMutedText,
  chip: brand.chip,
  barMuted: brand.barMuted,
  stepTrack: brand.stepTrack,
  success: brand.greenText,
  warning: '#8A5A00',
  warningMuted: '#FDF3E1',
  danger: brand.danger,
  dangerMuted: '#FEF3F2',
  info: '#1D4ED8',
  overlay: 'rgba(20, 40, 64, 0.45)',
  shadow: brand.navy,
};

/** Dark variant of the same system (kept for the Dark mode switch). */
export const darkPalette: Palette = {
  background: '#0E1622',
  surface: '#1A2636',
  card: '#152131',
  cardElevated: '#1B293B',
  border: '#24344A',
  borderStrong: '#3A4D66',
  divider: '#1F2E42',
  text: '#F3F6FA',
  textSecondary: '#B8C4D4',
  textTertiary: '#94A3B8',
  iconInactive: '#8A97A8',
  accent: '#8FB3E3',
  accentSecondary: '#B4CCEC',
  accentMuted: '#1E2E44',
  onAccent: '#0E1622',
  positive: brand.green,
  positiveText: brand.greenOnNavy,
  positiveMuted: 'rgba(43, 182, 115, 0.16)',
  positiveOnAccent: '#17784A',
  onAccentMuted: '#24344A',
  chip: '#1A2636',
  barMuted: '#4A6283',
  stepTrack: '#2A3B52',
  success: brand.greenOnNavy,
  warning: '#F2C46D',
  warningMuted: 'rgba(242, 165, 65, 0.14)',
  danger: '#F97066',
  dangerMuted: 'rgba(249, 112, 102, 0.12)',
  info: '#93C5FD',
  overlay: 'rgba(0, 0, 0, 0.6)',
  shadow: '#000000',
};

/**
 * Navy summary cards keep the same look in both themes (they are already
 * dark), so they use fixed colours rather than the palette.
 */
export const heroCard = {
  background: brand.navy,
  text: '#FFFFFF',
  textMuted: brand.navyMutedText,
  textMutedAlt: brand.navyMutedTextAlt,
  progress: brand.greenOnNavy,
  track: 'rgba(255, 255, 255, 0.18)',
} as const;

/** Employer identity colours, in picker order. */
export const JOB_COLORS = [brand.navy, brand.green, brand.amber, brand.blue, brand.berry] as const;
export const JOB_COLOR_NAMES: Record<string, string> = {
  [brand.navy]: 'Navy',
  [brand.green]: 'Green',
  [brand.amber]: 'Amber',
  [brand.blue]: 'Blue',
  [brand.berry]: 'Berry',
};

export const spacing = { xxs: 2, xs: 4, sm: 8, md: 12, lg: 16, xl: 20, xxl: 24, xxxl: 32, huge: 48, giant: 64 } as const;

export const radius = { bar: 8, sm: 10, md: 12, lg: 14, card: 18, xl: 20, hero: 22, xxl: 28, pill: 999 } as const;

export const fonts = {
  regular: 'Inter_400Regular',
  medium: 'Inter_500Medium',
  semibold: 'Inter_600SemiBold',
  bold: 'Inter_700Bold',
  displayMedium: 'SpaceGrotesk_500Medium',
  displaySemibold: 'SpaceGrotesk_600SemiBold',
  displayBold: 'SpaceGrotesk_700Bold',
} as const;

type TypeStyle = Pick<TextStyle, 'fontFamily' | 'fontSize' | 'lineHeight' | 'letterSpacing'>;

export const typography = {
  timer: { fontFamily: fonts.displayBold, fontSize: 56, lineHeight: 62, letterSpacing: -1.5 },
  money: { fontFamily: fonts.displayBold, fontSize: 40, lineHeight: 46, letterSpacing: -1 },
  display: { fontFamily: fonts.displayBold, fontSize: 26, lineHeight: 32, letterSpacing: -0.5 },
  title: { fontFamily: fonts.displayBold, fontSize: 24, lineHeight: 30, letterSpacing: -0.4 },
  heading: { fontFamily: fonts.displaySemibold, fontSize: 18, lineHeight: 24, letterSpacing: -0.2 },
  bodyLarge: { fontFamily: fonts.regular, fontSize: 16, lineHeight: 24, letterSpacing: 0 },
  body: { fontFamily: fonts.regular, fontSize: 15, lineHeight: 22, letterSpacing: 0 },
  bodyStrong: { fontFamily: fonts.semibold, fontSize: 15, lineHeight: 22, letterSpacing: 0 },
  button: { fontFamily: fonts.semibold, fontSize: 16, lineHeight: 22, letterSpacing: 0 },
  small: { fontFamily: fonts.regular, fontSize: 14, lineHeight: 20, letterSpacing: 0 },
  smallStrong: { fontFamily: fonts.semibold, fontSize: 14, lineHeight: 20, letterSpacing: 0 },
  label: { fontFamily: fonts.semibold, fontSize: 14, lineHeight: 20, letterSpacing: 0 },
  meta: { fontFamily: fonts.regular, fontSize: 13, lineHeight: 18, letterSpacing: 0 },
  caption: { fontFamily: fonts.regular, fontSize: 12, lineHeight: 16, letterSpacing: 0 },
  tab: { fontFamily: fonts.medium, fontSize: 11, lineHeight: 14, letterSpacing: 0 },
  overline: { fontFamily: fonts.semibold, fontSize: 12, lineHeight: 16, letterSpacing: 0.8 },
  stat: { fontFamily: fonts.displayBold, fontSize: 22, lineHeight: 28, letterSpacing: -0.5 },
} satisfies Record<string, TypeStyle>;

export type TypographyVariant = keyof typeof typography;

export const shadows = {
  card: { shadowColor: brand.navy, shadowOpacity: 0.08, shadowRadius: 3, shadowOffset: { width: 0, height: 1 }, elevation: 1 },
  fab: { shadowColor: brand.navy, shadowOpacity: 0.3, shadowRadius: 18, shadowOffset: { width: 0, height: 8 }, elevation: 8 },
  segment: { shadowColor: brand.navy, shadowOpacity: 0.1, shadowRadius: 3, shadowOffset: { width: 0, height: 1 }, elevation: 1 },
} satisfies Record<string, ViewStyle>;

/** CSS box-shadows for web-only surfaces (marketing pages). */
export const webShadows = {
  card: '0 1px 3px rgba(31,58,95,0.08)',
  fab: '0 8px 18px rgba(31,58,95,0.3)',
  phone: '0 30px 60px rgba(31,58,95,0.22)',
} as const;

/** 150–200ms ease for presses, tab switches and segmented changes. */
export const motion = { fast: 150, base: 200, slow: 320 } as const;

/** Minimum touch target. */
export const HIT_TARGET = 44;

export interface Theme {
  scheme: 'light' | 'dark';
  colors: Palette;
  spacing: typeof spacing;
  radius: typeof radius;
  typography: typeof typography;
  fonts: typeof fonts;
  shadows: typeof shadows;
}

export const makeTheme = (scheme: 'light' | 'dark'): Theme => ({
  scheme,
  colors: scheme === 'dark' ? darkPalette : lightPalette,
  spacing,
  radius,
  typography,
  fonts,
  shadows,
});

/** Text colour (dark or white) with the better contrast on a given background hex. */
export function textOn(hex: string): string {
  const m = /^#?([0-9a-f]{6})/i.exec(hex);
  if (!m) return '#FFFFFF';
  const lin = (i: number) => {
    const c = parseInt(m[1].slice(i, i + 2), 16) / 255;
    return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  };
  const l = 0.2126 * lin(0) + 0.7152 * lin(2) + 0.0722 * lin(4);
  // Contrast vs white = 1.05 / (l + 0.05); vs near-black text ≈ (l + 0.05) / 0.06.
  return 1.05 / (l + 0.05) >= (l + 0.05) / 0.06 ? '#FFFFFF' : brand.text;
}
