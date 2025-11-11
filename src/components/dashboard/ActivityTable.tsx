import { useFleetTheme } from '../../lib/ui';
import type { DashboardActivity } from '../../lib/data/models';
import { statusColors } from '../../lib/data/status';
import { Skeleton } from '../ui/Skeleton';

interface ActivityTableProps {
  rows: DashboardActivity[];
  highlightedId?: string | null;
  selectedId?: string | null;
  onHover?: (vehicleId: string | null) => void;
  onSelect?: (vehicleId: string) => void;
  loading?: boolean;
}

export const ActivityTable = ({
  rows,
  highlightedId,
  selectedId,
  onHover,
  onSelect,
  loading = false,
}: ActivityTableProps) => {
  const theme = useFleetTheme();

  const renderSkeletonRow = (index: number) => (
    <tr key={`activity-skeleton-${index}`}>
      <td colSpan={5} style={{ padding: `${theme.spacePx(3)} ${theme.spacePx(4)}` }}>
        <Skeleton height={16} />
      </td>
    </tr>
  );

  return (
    <div
      style={{
        borderRadius: theme.radius('lg'),
        border: `1px solid ${theme.tokens.color.border.subtle}`,
        backgroundColor: theme.tokens.color.surface.base,
        overflow: 'hidden',
      }}
    >
      <table
        style={{
          width: '100%',
          borderSpacing: 0,
          borderCollapse: 'collapse',
        }}
      >
        <thead>
          <tr
            style={{
              backgroundColor: theme.tokens.color.surface.subdued,
              textAlign: 'left',
            }}
          >
            {['Vehicle', 'Driver', 'Route', 'Status', 'ETA'].map((header) => (
              <th
                key={header}
                style={{
                  padding: `${theme.spacePx(3)} ${theme.spacePx(4)}`,
                  fontSize: theme.fontSizePx('sm'),
                  fontWeight: theme.tokens.typography.weights.medium,
                  color: theme.tokens.color.text.secondary,
                  textTransform: 'uppercase',
                  letterSpacing: 0.6,
                }}
              >
                {header}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {loading
            ? Array.from({ length: 4 }).map((_, index) => renderSkeletonRow(index))
            : rows.map((row) => {
                const isSelected = row.id === selectedId;
                const isHighlighted = row.id === highlightedId;
                const statusColor = statusColors[row.status];

                return (
                  <tr
                    key={row.id}
                    style={{
                      borderTop: `1px solid ${theme.tokens.color.border.subtle}`,
                      backgroundColor: isSelected
                        ? `${statusColor}22`
                        : isHighlighted
                        ? `${statusColor}11`
                        : 'transparent',
                      cursor: onSelect ? 'pointer' : 'default',
                      transition: 'background-color 120ms ease',
                    }}
                    onMouseEnter={() => onHover?.(row.id)}
                    onMouseLeave={() => onHover?.(null)}
                    onClick={() => onSelect?.(row.id)}
                  >
                    <td
                      style={{
                        padding: `${theme.spacePx(3)} ${theme.spacePx(4)}`,
                        fontWeight: theme.tokens.typography.weights.medium,
                        color: theme.tokens.color.text.primary,
                      }}
                    >
                      {row.vehicle}
                    </td>
                    <td
                      style={{
                        padding: `${theme.spacePx(3)} ${theme.spacePx(4)}`,
                        color: theme.tokens.color.text.secondary,
                      }}
                    >
                      {row.driver}
                    </td>
                    <td
                      style={{
                        padding: `${theme.spacePx(3)} ${theme.spacePx(4)}`,
                        color: theme.tokens.color.text.secondary,
                      }}
                    >
                      {row.route}
                    </td>
                    <td
                      style={{
                        padding: `${theme.spacePx(3)} ${theme.spacePx(4)}`,
                      }}
                    >
                      <span
                        style={{
                          display: 'inline-flex',
                          alignItems: 'center',
                          gap: theme.spacePx(2),
                          padding: `${theme.spacePx(1)} ${theme.spacePx(2)}`,
                          borderRadius: theme.radius('pill'),
                          backgroundColor: `${statusColor}22`,
                          color: statusColor,
                          fontSize: theme.fontSizePx('sm'),
                          fontWeight: theme.tokens.typography.weights.medium,
                        }}
                      >
                        <span
                          style={{
                            display: 'inline-block',
                            width: theme.spacePx(2),
                            height: theme.spacePx(2),
                            borderRadius: '50%',
                            backgroundColor: statusColor,
                          }}
                          aria-hidden
                        />
                        {row.status}
                      </span>
                    </td>
                    <td
                      style={{
                        padding: `${theme.spacePx(3)} ${theme.spacePx(4)}`,
                        color: theme.tokens.color.text.secondary,
                      }}
                    >
                      {row.eta}
                    </td>
                  </tr>
                );
              })}
        </tbody>
      </table>
    </div>
  );
};
