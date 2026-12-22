export const colors = {
  background: '#F8F8F7',
  surface: '#FFFFFF',
  surfaceMuted: '#F1F1EF',
  ink: '#17191B',
  text: '#292C2F',
  textSecondary: '#6E7377',
  textMuted: '#969B9E',
  border: '#E1E3E2',
  primary: '#17191B',
  primaryText: '#FFFFFF',
  warning: '#9A6B2F',
  accent: '#5C768D',
  accentSoft: '#E9EEF1',
  danger: '#A44143',
  dangerSoft: '#F7EDEE',
  success: '#476C5A',
  successSoft: '#EAF1EC',
};

export const spacing = {
  xxs: 4,
  xs: 8,
  sm: 12,
  md: 16,
  lg: 20,
  xl: 24,
  xxl: 32,
  xxxl: 40,
  huge: 48,
  display: 64,
};

export const fontSizes = {
  xs: 12,
  sm: 14,
  md: 16,
  lg: 20,
  xl: 24,
};

export const radii = {
  sm: 8,
  md: 14,
  lg: 22,
  xl: 30,
  pill: 999,
};

export const radius = {
  sm: radii.sm,
  md: radii.md,
  lg: radii.lg,
  xl: radii.xl,
  full: radii.pill,
};

export const typography = {
  fontFamily: {
    display: 'serif',
    body: 'System',
    mono: 'monospace',
  },
  fontSize: {
    caption: 12,
    small: 14,
    body: 16,
    subtitle: 18,
    heading: 25,
    display: 34,
    hero: 40,
  },
  lineHeight: {
    compact: 18,
    body: 24,
    heading: 32,
    display: 44,
  },
  letterSpacing: {
    label: 1.5,
    body: 0.1,
  },
};

export const borders = {
  hairline: 1,
  color: colors.border,
};

export const shadows = {
  card: {
    shadowColor: '#17191B',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.045,
    shadowRadius: 20,
    elevation: 2,
  },
};

const theme = {
  colors,
  spacing,
  radii,
  radius,
  typography,
  fontSizes,
  borders,
  shadows,
};

export default theme;
