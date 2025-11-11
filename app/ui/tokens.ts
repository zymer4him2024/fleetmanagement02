// Fleet management design tokens inspired by Samsara console and Apple UI guidelines
export const spacing = [0, 4, 8, 12, 16, 20, 24, 32, 40, 48] as const;

export const radii = {
  none: 0,
  sm: 6,
  md: 10,
  lg: 14,
  xl: 22,
  pill: 9999,
} as const;

export const typography = {
  font: "'SF Pro Text', -apple-system, BlinkMacSystemFont, 'Segoe UI', system-ui, sans-serif",
  mono: "'SF Mono', 'Menlo', 'Monaco', 'Consolas', monospace",
  sizes: {
    xs: 12,
    sm: 14,
    md: 16,
    lg: 20,
    xl: 28,
    display: 44,
  },
  lineHeights: {
    tight: 1.2,
    normal: 1.4,
    relaxed: 1.6,
  },
  weights: {
    regular: 400,
    medium: 500,
    semibold: 600,
    bold: 700,
  },
} as const;

export const motion = {
  duration: {
    fast: 120,
    normal: 180,
    slow: 300,
  },
  easing: 'cubic-bezier(0.2, 0.8, 0.2, 1)',
} as const;

export const color = {
  background: {
    base: '#0B0B0C',
    raised: '#121214',
    overlay: 'rgba(0, 0, 0, 0.6)',
  },
  surface: {
    base: '#121214',
    subdued: '#1C1C1E',
    interactive: '#1F2933',
  },
  text: {
    primary: '#F5F5F7',
    secondary: '#B5B8BD',
    tertiary: '#8E8E93',
    inverse: '#050505',
  },
  border: {
    subtle: '#1C1C1E',
    default: '#2C2C2E',
    muted: '#3A3A3C',
  },
  brand: {
    primary: '#4C8EFF',
    accent: '#64B5F6',
    highlight: '#90CAF9',
  },
  intent: {
    critical: '#FF453A',
    warning: '#FF9F0A',
    caution: '#FFD60A',
    success: '#32D74B',
    info: '#64B5F6',
  },
} as const;

export const elevation = {
  sm: '0 1px 2px rgba(0, 0, 0, 0.2)',
  md: '0 8px 24px rgba(10, 12, 16, 0.35)',
  lg: '0 20px 40px rgba(10, 12, 16, 0.45)',
} as const;

export const layout = {
  contentMaxWidth: 1360,
  navWidth: 288,
  headerHeight: 64,
} as const;

export const breakpoints = {
  mobile: 320,
  tablet: 768,
  desktop: 1280,
  wide: 1680,
} as const;
