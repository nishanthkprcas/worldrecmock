export const colors = {
  background: '#0f172a',
  surface: '#1e293b',
  surfaceAlt: '#0b1220',
  border: '#334155',
  primary: '#38bdf8',
  primaryText: '#0f172a',
  danger: '#ef4444',
  dangerBg: '#7f1d1d',
  dangerText: '#fecaca',
  successBg: '#14532d',
  successText: '#bbf7d0',
  textPrimary: '#f8fafc',
  textSecondary: '#94a3b8',
  textMuted: '#64748b',
} as const;

export const spacing = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 24,
  xxl: 32,
} as const;

export const radii = {
  sm: 6,
  md: 8,
  lg: 12,
} as const;

export const typography = {
  h1: { fontSize: 28, fontWeight: '700' as const, color: colors.textPrimary },
  h2: { fontSize: 20, fontWeight: '700' as const, color: colors.textPrimary },
  cardTitle: { fontSize: 15, fontWeight: '600' as const, color: colors.textPrimary },
  body: { fontSize: 15, color: colors.textPrimary },
  caption: { fontSize: 13, color: colors.textSecondary },
  label: { fontSize: 13, fontWeight: '600' as const, color: colors.textSecondary },
};
