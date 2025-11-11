import type { ReactNode } from 'react';
import { useFleetTheme } from '../../lib/ui';
import type { DashboardKpi } from '../../lib/data/models';

export type MetricTileProps = DashboardKpi & {
  icon?: ReactNode;
  trend?: ReactNode;
};

const deltaColors = {
  positive: 'success',
  negative: 'critical',
  neutral: 'info',
} as const;

export const MetricTile = ({
  label,
  value,
  delta,
  icon,
  trend,
}: MetricTileProps) => {
  const theme = useFleetTheme();
  const deltaTone = delta?.tone ?? 'neutral';
  const deltaIntentKey = deltaColors[deltaTone];
  const deltaColor = theme.tokens.color.intent[deltaIntentKey];

  return (
    <article
      style={{
        position: 'relative',
        display: 'grid',
        gap: theme.spacePx(1),
        padding: theme.spacePx(4),
        borderRadius: theme.radius('lg'),
        backgroundColor: theme.tokens.color.surface.base,
        border: `1px solid ${theme.tokens.color.border.subtle}`,
        minHeight: 160,
      }}
      aria-label={`${label} metric`}
    >
      <header
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: theme.spacePx(2),
        }}
      >
        <span
          style={{
            fontSize: theme.fontSizePx('sm'),
            color: theme.tokens.color.text.secondary,
            textTransform: 'uppercase',
            letterSpacing: 0.6,
          }}
        >
          {label}
        </span>
        {icon ? (
          <span
            aria-hidden
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              justifyContent: 'center',
              width: theme.spacePx(6),
              height: theme.spacePx(6),
              borderRadius: theme.radius('pill'),
              backgroundColor: theme.tokens.color.surface.subdued,
              color: theme.tokens.color.brand.primary,
            }}
          >
            {icon}
          </span>
        ) : null}
      </header>
      <div
        style={{
          display: 'flex',
          alignItems: 'baseline',
          gap: theme.spacePx(2),
          flexWrap: 'wrap',
        }}
      >
        <span
          style={{
            fontSize: theme.fontSizePx('display'),
            fontWeight: theme.tokens.typography.weights.semibold,
            letterSpacing: -0.4,
          }}
        >
          {value}
        </span>
        {delta ? (
          <span
            style={{
              fontSize: theme.fontSizePx('sm'),
              fontWeight: theme.tokens.typography.weights.medium,
              color: deltaColor,
              backgroundColor: `${deltaColor}22`,
              borderRadius: theme.radius('pill'),
              padding: `${theme.spacePx(1)} ${theme.spacePx(2)}`,
            }}
          >
            {delta.value}
          </span>
        ) : null}
      </div>
      {trend ? (
        <div
          style={{
            marginTop: theme.spacePx(2),
            height: 56,
          }}
        >
          {trend}
        </div>
      ) : (
        <p
          style={{
            margin: `${theme.spacePx(2)} 0 0`,
            fontSize: theme.fontSizePx('sm'),
            color: theme.tokens.color.text.tertiary,
          }}
        >
          Trend data coming soon
        </p>
      )}
    </article>
  );
};

