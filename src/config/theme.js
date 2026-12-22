/**
 * Centralized theme & layout constants for BRAINX - IQ CHALLENGE.
 * Brain Test inspired warm wood desk + spiral-bound lined notebook + bold comic doodle style,
 * accented with BrainX purple & blue pops.
 */
export const THEME = {
  dimensions: {
    width: 390,
    height: 844,
    paddingX: 24,
    paperLeft: 18,
    paperRight: 372,
    paperTop: 22,
    paperBottom: 822,
    headerHeight: 74,
  },
  colors: {
    // Desk & Notebook Paper
    bgPrimary: '#cfa174',
    woodLight: 0xebd0b0,
    woodMid: 0xd9b084,
    woodGrain: 0xc29364,
    paperShadow: 0xb78b5e,
    paperUnder: 0xf1ece1,
    paperBg: 0xfdfcf7,
    paperLine: 0xdce5f0,
    paperMargin: 0xf48fb1,
    spiralHole: 0xc49c74,
    spiralWire: 0x64748b,

    // Comic Ink & Typography
    ink: 0x1e1b18,
    textPrimary: '#1e1b18',
    textSecondary: '#475569',
    textMuted: '#64748b',
    textWhite: '#ffffff',
    textAccent: '#6d28d9',

    // Pop Doodle Accents (BrainX Purple/Blue + Classic Brain Test pops)
    accentPurple: 0x8b5cf6,
    accentPurpleDark: 0x6d28d9,
    accentBlue: 0x60a5fa,
    accentBlueDark: 0x2563eb,
    accentCyan: 0x7dd3fc,
    accentGold: 0xfde047,
    accentGoldDark: 0xeab308,
    accentPink: 0xf472b6,
    accentPinkDark: 0xdb2777,
    accentOrange: 0xfb923c,

    success: 0x86efac,
    successSolid: 0x22c55e,
    successDark: 0x15803d,
    danger: 0xf87171,
    dangerDark: 0xdc2626,

    cardBg: 0xffffff,
    cardBgSoft: 0xf3f0ff,
    cardBorder: 0x1e1b18,
    lockedBg: 0xe2e8f0,
    lockedBorder: 0x94a3b8,
    keyGrey: 0xb8bcc4,
  },
  fonts: {
    display: '"Comic Sans MS", "Chalkboard SE", "Trebuchet MS", system-ui, sans-serif',
  },
};

export const CATEGORIES = [
  { id: 'logic', title: 'Logic Puzzles', range: '1–10', start: 1, end: 10, color: 0xa78bfa, dark: 0x6d28d9 },
  { id: 'tricky', title: 'Tricky Questions', range: '11–20', start: 11, end: 20, color: 0xf472b6, dark: 0xdb2777 },
  { id: 'math', title: 'Math Puzzles', range: '21–30', start: 21, end: 30, color: 0x60a5fa, dark: 0x2563eb },
  { id: 'hidden', title: 'Hidden Objects', range: '31–40', start: 31, end: 40, color: 0x67e8f9, dark: 0x0891b2 },
  { id: 'observation', title: 'Observation', range: '41–50', start: 41, end: 50, color: 0xfbbf24, dark: 0xd97706 },
];
