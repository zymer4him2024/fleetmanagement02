import type { ReactNode } from 'react';
import { useFleetTheme } from '../../lib/ui';

export interface SidebarItem {
  id: string;
  label: string;
  icon?: ReactNode;
  badge?: ReactNode;
  active?: boolean;
}

export interface SidebarNavProps {
  header?: ReactNode;
  footer?: ReactNode;
  items: SidebarItem[];
  onSelect?: (id: string) => void;
}

export const SidebarNav = ({
  header,
  footer,
  items,
  onSelect,
}: SidebarNavProps) => {
  const theme = useFleetTheme();

  return (
    <aside
      style={{
        width: theme.tokens.layout.navWidth,
        backgroundColor: theme.tokens.color.surface.subdued,
        borderRight: `1px solid ${theme.tokens.color.border.subtle}`,
        display: 'flex',
        flexDirection: 'column',
      }}
    >
      {header ? (
        <div
          style={{
            padding: theme.spacePx(4),
            borderBottom: `1px solid ${theme.tokens.color.border.subtle}`,
          }}
        >
          {header}
        </div>
      ) : null}

      <nav
        style={{
          padding: theme.spacePx(2),
          display: 'grid',
          gap: theme.spacePx(1),
          flex: 1,
          overflowY: 'auto',
        }}
      >
        {items.map((item) => (
          <button
            key={item.id}
            type="button"
            onClick={onSelect ? () => onSelect(item.id) : undefined}
            aria-current={item.active ? 'page' : undefined}
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              padding: `${theme.spacePx(2)} ${theme.spacePx(3)}`,
              borderRadius: theme.radius('md'),
              backgroundColor: item.active
                ? theme.tokens.color.surface.interactive
                : 'transparent',
              border: 'none',
              color: theme.tokens.color.text.primary,
              fontSize: theme.fontSizePx('md'),
              fontWeight: item.active
                ? theme.tokens.typography.weights.medium
                : theme.tokens.typography.weights.regular,
              cursor: onSelect ? 'pointer' : 'default',
              transition: `background-color ${theme.tokens.motion.duration.fast}ms ${theme.tokens.motion.easing}`,
            }}
          >
            <span
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: theme.spacePx(2),
              }}
            >
              {item.icon}
              {item.label}
            </span>
            {item.badge}
          </button>
        ))}
      </nav>

      {footer ? (
        <div
          style={{
            padding: theme.spacePx(4),
            borderTop: `1px solid ${theme.tokens.color.border.subtle}`,
          }}
        >
          {footer}
        </div>
      ) : null}
    </aside>
  );
};

