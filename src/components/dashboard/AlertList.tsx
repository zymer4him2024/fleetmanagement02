import type { ReactNode } from 'react';
import { useFleetTheme } from '../../lib/ui';
import type { DashboardAlert } from '../../lib/data/models';
import { Skeleton } from '../ui/Skeleton';

const severityLabel: Record<DashboardAlert['severity'], string> = {
  critical: 'Critical',
  high: 'High',
  medium: 'Medium',
  low: 'Low',
};

const severityIntent: Record<
  DashboardAlert['severity'],
  keyof ReturnType<typeof useFleetTheme>['tokens']['color']['intent']
> = {
  critical: 'critical',
  high: 'warning',
  medium: 'caution',
  low: 'info',
};

type AlertListItem = DashboardAlert & { action?: ReactNode };

interface AlertListProps {
  alerts: AlertListItem[];
  loading?: boolean;
}

export const AlertList = ({ alerts, loading = false }: AlertListProps) => {
  const theme = useFleetTheme();

  if (loading) {
    return (
      <section
        style={{
          display: 'grid',
          gap: theme.spacePx(2),
        }}
        aria-label="Fleet alerts loading"
      >
        {Array.from({ length: 3 }).map((_, index) => (
          <div
            key={`alert-skeleton-${index}`}
            style={{
              borderRadius: theme.radius('lg'),
              border: `1px solid ${theme.tokens.color.border.subtle}`,
              backgroundColor: theme.tokens.color.surface.base,
              padding: theme.spacePx(4),
              display: 'grid',
              gap: theme.spacePx(2),
            }}
          >
            <Skeleton height={18} width="40%" />
            <Skeleton height={14} />
            <Skeleton height={14} width="60%" />
          </div>
        ))}
      </section>
    );
  }

  if (!alerts.length) {
    return (
      <div
        style={{
          padding: theme.spacePx(4),
          borderRadius: theme.radius('lg'),
          border: `1px solid ${theme.tokens.color.border.subtle}`,
          backgroundColor: theme.tokens.color.surface.base,
          color: theme.tokens.color.text.secondary,
          textAlign: 'center',
        }}
      >
        No active alerts
      </div>
    );
  }

  return (
    <section
      style={{
        display: 'grid',
        gap: theme.spacePx(2),
      }}
      aria-label="Fleet alerts"
    >
      {alerts.map((alert) => (
        <article
          key={alert.id}
          style={{
            borderRadius: theme.radius('lg'),
            border: `1px solid ${theme.tokens.color.border.subtle}`,
            backgroundColor: theme.tokens.color.surface.base,
            display: 'grid',
            gap: theme.spacePx(2),
            padding: theme.spacePx(4),
          }}
        >
          <header
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              gap: theme.spacePx(2),
            }}
          >
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: theme.spacePx(2),
              }}
            >
              <span
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  padding: `${theme.spacePx(1)} ${theme.spacePx(2)}`,
                  borderRadius: theme.radius('pill'),
                  backgroundColor: `${theme.tokens.color.intent[severityIntent[alert.severity]]}22`,
                  color: theme.tokens.color.intent[severityIntent[alert.severity]],
                  fontSize: theme.fontSizePx('sm'),
                  fontWeight: theme.tokens.typography.weights.medium,
                  textTransform: 'uppercase',
                  letterSpacing: 0.5,
                }}
              >
                {severityLabel[alert.severity]}
              </span>
              <strong
                style={{
                  fontSize: theme.fontSizePx('md'),
                  color: theme.tokens.color.text.primary,
                }}
              >
                {alert.title}
              </strong>
            </div>
            <time
              style={{
                fontSize: theme.fontSizePx('sm'),
                color: theme.tokens.color.text.tertiary,
              }}
            >
              {alert.timestamp}
            </time>
          </header>
          <p
            style={{
              margin: 0,
              color: theme.tokens.color.text.secondary,
              fontSize: theme.fontSizePx('md'),
            }}
          >
            {alert.description}
          </p>
          {alert.action ? (
            <div
              style={{
                marginTop: theme.spacePx(1),
              }}
            >
              {alert.action}
            </div>
          ) : null}
        </article>
      ))}
    </section>
  );
};
