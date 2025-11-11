import type { ReactNode } from 'react';
import { useFleetTheme } from '../../lib/ui';

export interface PageHeaderProps {
  title: string;
  subtitle?: string;
  actions?: ReactNode;
  breadcrumbs?: ReactNode;
}

export const PageHeader = ({
  title,
  subtitle,
  actions,
  breadcrumbs,
}: PageHeaderProps) => {
  const theme = useFleetTheme();

  return (
    <header
      style={{
        display: 'grid',
        gap: theme.spacePx(2),
        paddingBottom: theme.spacePx(4),
        borderBottom: `1px solid ${theme.tokens.color.border.subtle}`,
      }}
    >
      {breadcrumbs ? (
        <nav aria-label="Breadcrumb">{breadcrumbs}</nav>
      ) : null}
      <div
        style={{
          display: 'flex',
          gap: theme.spacePx(4),
          alignItems: 'flex-start',
          justifyContent: 'space-between',
        }}
      >
        <div>
          <h1
            style={{
              margin: 0,
              fontSize: theme.fontSizePx('xl'),
              fontWeight: theme.tokens.typography.weights.semibold,
              color: theme.tokens.color.text.primary,
              letterSpacing: -0.3,
            }}
          >
            {title}
          </h1>
          {subtitle ? (
            <p
              style={{
                margin: `${theme.spacePx(2)} 0 0`,
                fontSize: theme.fontSizePx('md'),
                color: theme.tokens.color.text.secondary,
              }}
            >
              {subtitle}
            </p>
          ) : null}
        </div>
        {actions ? (
          <div
            style={{
              display: 'flex',
              gap: theme.spacePx(2),
              alignItems: 'center',
            }}
          >
            {actions}
          </div>
        ) : null}
      </div>
    </header>
  );
};

