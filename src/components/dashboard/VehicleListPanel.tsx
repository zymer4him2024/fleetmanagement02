import { useFleetTheme } from '../../lib/ui';
import { statusColors, statusLabels } from '../../lib/data/status';
import type { DashboardActivity } from '../../lib/data/models';

interface VehicleListPanelProps {
  vehicles: DashboardActivity[];
  selectedId: string | null;
  highlightedId: string | null;
  onSelect: (vehicleId: string) => void;
  onHover: (vehicleId: string | null) => void;
  loading: boolean;
}

export const VehicleListPanel = ({
  vehicles,
  selectedId,
  highlightedId,
  onSelect,
  onHover,
  loading,
}: VehicleListPanelProps) => {
  const theme = useFleetTheme();

  if (loading) {
    return (
      <div
        style={{
          position: 'absolute',
          top: theme.spacePx(3),
          left: theme.spacePx(3),
          width: '340px',
          maxHeight: 'calc(100vh - 200px)',
          backgroundColor: 'rgba(11, 11, 12, 0.95)',
          backdropFilter: 'blur(20px)',
          borderRadius: theme.radius('xl'),
          border: `1px solid ${theme.tokens.color.border.subtle}`,
          boxShadow: '0 20px 40px rgba(0, 0, 0, 0.4)',
          padding: theme.spacePx(3),
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          color: theme.tokens.color.text.secondary,
          fontSize: theme.fontSizePx('sm'),
          zIndex: 1000,
        }}
      >
        Loading fleet...
      </div>
    );
  }

  return (
    <div
      style={{
        position: 'absolute',
        top: theme.spacePx(3),
        left: theme.spacePx(3),
        width: '340px',
        maxHeight: 'calc(100vh - 200px)',
        backgroundColor: 'rgba(11, 11, 12, 0.95)',
        backdropFilter: 'blur(20px)',
        borderRadius: theme.radius('xl'),
        border: `1px solid ${theme.tokens.color.border.subtle}`,
        boxShadow: '0 20px 40px rgba(0, 0, 0, 0.4)',
        display: 'flex',
        flexDirection: 'column',
        overflow: 'hidden',
        zIndex: 1000,
      }}
    >
      {/* Header */}
      <div
        style={{
          padding: `${theme.spacePx(3)} ${theme.spacePx(3)} ${theme.spacePx(2)}`,
          borderBottom: `1px solid ${theme.tokens.color.border.subtle}`,
        }}
      >
        <h3
          style={{
            margin: 0,
            fontSize: theme.fontSizePx('lg'),
            fontWeight: theme.tokens.typography.weights.semibold,
            color: theme.tokens.color.text.primary,
          }}
        >
          Fleet ({vehicles.length})
        </h3>
        <p
          style={{
            margin: `${theme.spacePx(1)} 0 0`,
            fontSize: theme.fontSizePx('xs'),
            color: theme.tokens.color.text.secondary,
          }}
        >
          Click vehicle for details
        </p>
      </div>

      {/* Vehicle List */}
      <div
        style={{
          flex: 1,
          overflowY: 'auto',
          padding: theme.spacePx(2),
          display: 'flex',
          flexDirection: 'column',
          gap: theme.spacePx(2),
        }}
      >
        {vehicles.length === 0 ? (
          <div
            style={{
              padding: theme.spacePx(4),
              textAlign: 'center',
              color: theme.tokens.color.text.secondary,
              fontSize: theme.fontSizePx('sm'),
            }}
          >
            No vehicles available
          </div>
        ) : (
          vehicles.map((vehicle) => {
            const isSelected = vehicle.id === selectedId;
            const isHighlighted = vehicle.id === highlightedId;
            const statusColor = statusColors[vehicle.status] ?? theme.tokens.color.text.secondary;

            return (
              <button
                key={vehicle.id}
                type="button"
                onClick={() => onSelect(vehicle.id)}
                onMouseEnter={() => onHover(vehicle.id)}
                onMouseLeave={() => onHover(null)}
                style={{
                  all: 'unset',
                  display: 'flex',
                  flexDirection: 'column',
                  padding: theme.spacePx(2.5),
                  backgroundColor: isSelected
                    ? theme.tokens.color.surface.interactive
                    : isHighlighted
                    ? theme.tokens.color.surface.subdued
                    : 'transparent',
                  borderRadius: theme.radius('lg'),
                  border: isSelected
                    ? `2px solid ${theme.tokens.color.brand.primary}`
                    : `1px solid ${theme.tokens.color.border.subtle}`,
                  cursor: 'pointer',
                  transition: 'all 0.15s ease',
                  boxShadow: isSelected ? '0 4px 12px rgba(76, 142, 255, 0.2)' : 'none',
                }}
              >
                {/* Top row: Vehicle name + status badge */}
                <div
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    marginBottom: theme.spacePx(1),
                  }}
                >
                  <span
                    style={{
                      fontSize: theme.fontSizePx('md'),
                      fontWeight: theme.tokens.typography.weights.semibold,
                      color: theme.tokens.color.text.primary,
                    }}
                  >
                    {vehicle.vehicle}
                  </span>
                  <span
                    style={{
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: theme.spacePx(1),
                      padding: `${theme.spacePx(0.5)} ${theme.spacePx(1.5)}`,
                      borderRadius: theme.radius('pill'),
                      backgroundColor: `${statusColor}22`,
                      fontSize: theme.fontSizePx('xs'),
                      fontWeight: theme.tokens.typography.weights.medium,
                      color: statusColor,
                    }}
                  >
                    <span
                      style={{
                        width: 6,
                        height: 6,
                        borderRadius: '50%',
                        backgroundColor: statusColor,
                      }}
                    />
                    {statusLabels[vehicle.status]}
                  </span>
                </div>

                {/* Driver and route info */}
                <div
                  style={{
                    display: 'flex',
                    flexDirection: 'column',
                    gap: theme.spacePx(0.5),
                  }}
                >
                  <div
                    style={{
                      fontSize: theme.fontSizePx('xs'),
                      color: theme.tokens.color.text.secondary,
                      overflow: 'hidden',
                      textOverflow: 'ellipsis',
                      whiteSpace: 'nowrap',
                    }}
                  >
                    👤 {vehicle.driver}
                  </div>
                  <div
                    style={{
                      fontSize: theme.fontSizePx('xs'),
                      color: theme.tokens.color.text.secondary,
                      overflow: 'hidden',
                      textOverflow: 'ellipsis',
                      whiteSpace: 'nowrap',
                    }}
                  >
                    🚌 {vehicle.route}
                  </div>
                  {vehicle.eta && vehicle.eta !== '—' && (
                    <div
                      style={{
                        fontSize: theme.fontSizePx('xs'),
                        color: theme.tokens.color.brand.primary,
                        fontWeight: theme.tokens.typography.weights.medium,
                      }}
                    >
                      ETA: {vehicle.eta}
                    </div>
                  )}
                </div>
              </button>
            );
          })
        )}
      </div>
    </div>
  );
};

