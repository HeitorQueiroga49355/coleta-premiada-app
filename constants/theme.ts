export const colors = {
  ink: '#1a1a1a',
  ink2: '#3d3d3d',
  ink3: '#6b6b6b',
  inkSoft: '#9a9a9a',
  paper: '#fbfaf6',
  paper2: '#f1efe7',
  accent: '#5c9a70',
  accentSoft: '#e0f2e8',
  accentInk: '#1e5534',
  selectedNavOption: '#258347',
  warn: '#cc7a35',
  warnSoft: '#fbeadb',
  hair: 'rgba(26,26,26,0.35)',
  hair2: 'rgba(26,26,26,0.18)',
} as const;

// Keep legacy export for existing imports
export const Colors = {
  light: {
    text: colors.ink,
    background: colors.paper,
    tint: colors.accentInk,
    icon: colors.ink3,
    tabIconDefault: colors.ink3,
    tabIconSelected: colors.accentInk,
  },
  dark: {
    text: '#f1efe7',
    background: '#1c1b18',
    tint: '#72c490',
    icon: '#a3a19a',
    tabIconDefault: '#a3a19a',
    tabIconSelected: '#72c490',
  },
};
