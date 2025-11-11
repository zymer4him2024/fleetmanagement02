import { createContext, type ReactNode, useContext } from 'react';
import {
  spacing,
  radii,
  typography,
  motion,
  color,
  elevation,
  layout,
  breakpoints,
} from '@ui/tokens';
import { clampIndex, px } from './utils';

type Tokens = {
  spacing: typeof spacing;
  radii: typeof radii;
  typography: typeof typography;
  motion: typeof motion;
  color: typeof color;
  elevation: typeof elevation;
  layout: typeof layout;
  breakpoints: typeof breakpoints;
};

export interface FleetTheme {
  tokens: Tokens;
  space: (_step: number) => number;
  spacePx: (_step: number) => string;
  radius: (_token: keyof typeof radii) => number;
  fontSize: (_token: keyof typeof typography.sizes) => number;
  fontSizePx: (_token: keyof typeof typography.sizes) => string;
  lineHeight: (_token: keyof typeof typography.lineHeights) => number;
  lineHeightPx: (_token: keyof typeof typography.lineHeights) => string;
}

const baseTokens: Tokens = {
  spacing,
  radii,
  typography,
  motion,
  color,
  elevation,
  layout,
  breakpoints,
};

const createTheme = (): FleetTheme => ({
  tokens: baseTokens,
  space: (step: number) =>
    baseTokens.spacing[clampIndex(baseTokens.spacing.length, step)],
  spacePx: (step: number) =>
    px(baseTokens.spacing[clampIndex(baseTokens.spacing.length, step)]),
  radius: (token) => baseTokens.radii[token],
  fontSize: (token) => baseTokens.typography.sizes[token],
  fontSizePx: (token) => px(baseTokens.typography.sizes[token]),
  lineHeight: (token) => baseTokens.typography.lineHeights[token],
  lineHeightPx: (token) => px(baseTokens.typography.lineHeights[token]),
});

const FleetThemeContext = createContext<FleetTheme>(createTheme());

export const FleetThemeProvider = ({
  children,
}: {
  children: ReactNode;
}) => {
  return (
    <FleetThemeContext.Provider value={createTheme()}>
      {children}
    </FleetThemeContext.Provider>
  );
};

export const useFleetTheme = () => {
  const context = useContext(FleetThemeContext);
  if (!context) {
    throw new Error('useFleetTheme must be used within a FleetThemeProvider');
  }
  return context;
};

export const useTokens = () => useFleetTheme().tokens;

