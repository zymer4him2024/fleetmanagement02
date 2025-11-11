import type { ReactNode } from 'react';
import { useFleetTheme } from '../../lib/ui';

export interface TopNavTab {
  id: string;
  label: string;
  badge?: ReactNode;
  active?: boolean;
}

export interface TopNavTabsProps {
  items: TopNavTab[];
  onSelect?: (id: string) => void;
  ariaLabel?: string;
}

export const TopNavTabs = ({
  items,
  onSelect,
  ariaLabel = 'Primary navigation',
}: TopNavTabsProps) => {
  const theme = useFleetTheme();

  return (
    <nav
      aria-label={ariaLabel}
      style={{
        display: 'flex',
        alignItems: 'center',
        gap: theme.spacePx(2),
        overflowX: 'auto',
        paddingBottom: theme.spacePx(1),
      }}
    >
      {items.map((item) => (
        <button
          key={item.id}
          type="button"
          onClick={onSelect ? () => onSelect(item.id) : undefined}
          aria-current={item.active ? 'page' : undefined}
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: theme.spacePx(1),
            padding: `${theme.spacePx(2)} ${theme.spacePx(3)}`,
            borderRadius: theme.radius('pill'),
            border: item.active
              ? `1px solid ${theme.tokens.color.border.default}`
              : `1px solid transparent`,
            backgroundColor: item.active
              ? theme.tokens.color.surface.interactive
              : 'transparent',
            color: theme.tokens.color.text.primary,
            fontSize: theme.fontSizePx('sm'),
            fontWeight: item.active
              ? theme.tokens.typography.weights.medium
              : theme.tokens.typography.weights.regular,
            cursor: onSelect ? 'pointer' : 'default',
            transition: `background-color ${theme.tokens.motion.duration.fast}ms ${theme.tokens.motion.easing}`,
            boxShadow: item.active ? `0 6px 14px rgba(0,0,0,0.25)` : 'none',
          }}
        >
          <span>{item.label}</span>
          {item.badge}
        </button>
      ))}
    </nav>
  );
};


