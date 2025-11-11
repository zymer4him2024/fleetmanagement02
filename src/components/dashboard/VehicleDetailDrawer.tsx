import { createPortal } from 'react-dom';
import { useFleetTheme } from '../../lib/ui';
import type {
  Vehicle,
  VehiclePosition,
  RouteSegment,
  MaintenanceLog,
} from '../../lib/data/models';
import { statusColors, statusLabels } from '../../lib/data/status';

interface VehicleDetailDrawerProps {
  open: boolean;
  vehicle: Vehicle | null;
  route: RouteSegment | null;
  position: VehiclePosition | null;
  maintenanceLogs: MaintenanceLog[];
  loading: boolean;
  error: string | null;
  onClose: () => void;
}

const formatTime = (iso: string | null | undefined) =>
  iso ? new Date(iso).toLocaleString() : '—';

const Heading = ({ title }: { title: string }) => {
  const theme = useFleetTheme();
  return (
    <h3
      style={{
        margin: `${theme.spacePx(3)} 0 ${theme.spacePx(2)}`,
        fontSize: theme.fontSizePx('md'),
        fontWeight: theme.tokens.typography.weights.semibold,
        color: theme.tokens.color.text.primary,
      }}
    >
      {title}
    </h3>
  );
};

export const VehicleDetailDrawer = ({
  open,
  vehicle,
  route,
  position,
  maintenanceLogs,
  loading,
  error,
  onClose,
}: VehicleDetailDrawerProps) => {
  const theme = useFleetTheme();

  if (!open) return null;

  return createPortal(
    <div
      style={{
        position: 'fixed',
        inset: 0,
        display: 'flex',
        justifyContent: 'flex-end',
        background: 'rgba(5,5,5,0.55)',
        backdropFilter: 'blur(6px)',
        zIndex: 1000,
      }}
      onClick={onClose}
    >
      <aside
        style={{
          width: 400,
          maxWidth: '90vw',
          height: '100%',
          background: theme.tokens.color.surface.base,
          borderLeft: `1px solid ${theme.tokens.color.border.subtle}`,
          padding: `${theme.spacePx(5)} ${theme.spacePx(4)}`,
          overflowY: 'auto',
          boxShadow: '-8px 0 24px rgba(0,0,0,0.35)',
        }}
        onClick={(event) => event.stopPropagation()}
      >
        <header
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'flex-start',
            gap: theme.spacePx(3),
          }}
        >
          <div>
            <h2
              style={{
                margin: 0,
                fontSize: theme.fontSizePx('lg'),
                fontWeight: theme.tokens.typography.weights.semibold,
                color: theme.tokens.color.text.primary,
              }}
            >
              {vehicle?.name ?? 'Vehicle detail'}
            </h2>
            <p
              style={{
                margin: `${theme.spacePx(1)} 0 0`,
                color: theme.tokens.color.text.secondary,
              }}
            >
              {vehicle?.licensePlate}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            style={{
              border: 'none',
              background: 'transparent',
              color: theme.tokens.color.text.secondary,
              fontSize: theme.fontSizePx('lg'),
              cursor: 'pointer',
            }}
            aria-label="Close vehicle detail"
          >
            ×
          </button>
        </header>

        {vehicle ? (
          <span
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: theme.spacePx(2),
              marginTop: theme.spacePx(3),
              padding: `${theme.spacePx(1)} ${theme.spacePx(2)}`,
              borderRadius: theme.radius('pill'),
              background: `${statusColors[vehicle.status]}22`,
              color: statusColors[vehicle.status],
              fontSize: theme.fontSizePx('sm'),
              fontWeight: theme.tokens.typography.weights.medium,
            }}
          >
            <span
              style={{
                width: theme.spacePx(2),
                height: theme.spacePx(2),
                borderRadius: '50%',
                background: statusColors[vehicle.status],
              }}
            />
            {statusLabels[vehicle.status]}
          </span>
        ) : null}

        {error ? (
          <div
            style={{
              marginTop: theme.spacePx(3),
              padding: theme.spacePx(3),
              borderRadius: theme.radius('lg'),
              border: `1px solid ${theme.tokens.color.intent.warning}`,
              background: `${theme.tokens.color.intent.warning}22`,
              color: theme.tokens.color.intent.warning,
              fontSize: theme.fontSizePx('sm'),
            }}
          >
            {error}
          </div>
        ) : null}

        {loading ? (
          <p
            style={{
              marginTop: theme.spacePx(4),
              color: theme.tokens.color.text.secondary,
              fontSize: theme.fontSizePx('sm'),
            }}
          >
            Loading vehicle detail…
          </p>
        ) : null}

        {vehicle ? (
          <section style={{ marginTop: theme.spacePx(4) }}>
            <Heading title="Overview" />
            <dl
              style={{
                display: 'grid',
                gridTemplateColumns: 'max-content 1fr',
                gap: `${theme.spacePx(2)} ${theme.spacePx(3)}`,
                margin: 0,
              }}
            >
              <dt style={{ color: theme.tokens.color.text.secondary }}>Driver</dt>
              <dd style={{ margin: 0 }}>{vehicle.driver}</dd>

              <dt style={{ color: theme.tokens.color.text.secondary }}>Route</dt>
              <dd style={{ margin: 0 }}>{vehicle.route}</dd>

              <dt style={{ color: theme.tokens.color.text.secondary }}>ETA</dt>
              <dd style={{ margin: 0 }}>{vehicle.eta}</dd>

              <dt style={{ color: theme.tokens.color.text.secondary }}>Last update</dt>
              <dd style={{ margin: 0 }}>{formatTime(vehicle.lastUpdated)}</dd>
            </dl>
          </section>
        ) : null}

        <section style={{ marginTop: theme.spacePx(4) }}>
          <Heading title="Telemetry" />
          <dl
            style={{
              display: 'grid',
              gridTemplateColumns: 'max-content 1fr',
              gap: `${theme.spacePx(2)} ${theme.spacePx(3)}`,
              margin: 0,
            }}
          >
            <dt style={{ color: theme.tokens.color.text.secondary }}>Speed</dt>
            <dd style={{ margin: 0 }}>
              {position ? `${position.speedKph.toFixed(1)} km/h` : '—'}
            </dd>

            <dt style={{ color: theme.tokens.color.text.secondary }}>Heading</dt>
            <dd style={{ margin: 0 }}>
              {position ? `${Math.round(position.heading)}°` : '—'}
            </dd>

            <dt style={{ color: theme.tokens.color.text.secondary }}>Location</dt>
            <dd style={{ margin: 0 }}>
              {position
                ? `${position.latitude.toFixed(4)}, ${position.longitude.toFixed(4)}`
                : '—'}
            </dd>

            <dt style={{ color: theme.tokens.color.text.secondary }}>Recorded at</dt>
            <dd style={{ margin: 0 }}>{position ? formatTime(position.recordedAt) : '—'}</dd>

            <dt style={{ color: theme.tokens.color.text.secondary }}>Segment started</dt>
            <dd style={{ margin: 0 }}>{route ? formatTime(route.startedAt) : '—'}</dd>
          </dl>
        </section>

        <section style={{ marginTop: theme.spacePx(4) }}>
          <Heading title="Maintenance" />
          {maintenanceLogs.length === 0 ? (
            <p style={{ color: theme.tokens.color.text.secondary }}>No maintenance records yet.</p>
          ) : (
            <ul
              style={{
                listStyle: 'none',
                padding: 0,
                margin: 0,
                display: 'grid',
                gap: theme.spacePx(3),
              }}
            >
              {maintenanceLogs.map((log) => (
                <li
                  key={log.id}
                  style={{
                    padding: theme.spacePx(3),
                    borderRadius: theme.radius('lg'),
                    border: `1px solid ${theme.tokens.color.border.subtle}`,
                    background: theme.tokens.color.surface.subdued,
                  }}
                >
                  <div
                    style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'baseline',
                      gap: theme.spacePx(2),
                    }}
                  >
                    <strong>{log.type}</strong>
                    <span
                      style={{
                        fontSize: theme.fontSizePx('xs'),
                        textTransform: 'uppercase',
                        letterSpacing: 0.6,
                        color: theme.tokens.color.text.tertiary,
                      }}
                    >
                      {log.status}
                    </span>
                  </div>
                  <p
                    style={{
                      margin: `${theme.spacePx(1)} 0 0`,
                      color: theme.tokens.color.text.secondary,
                      fontSize: theme.fontSizePx('sm'),
                    }}
                  >
                    Due {formatTime(log.dueDate)}
                  </p>
                  {log.notes ? (
                    <p
                      style={{
                        margin: `${theme.spacePx(1)} 0 0`,
                        color: theme.tokens.color.text.secondary,
                        fontSize: theme.fontSizePx('sm'),
                      }}
                    >
                      {log.notes}
                    </p>
                  ) : null}
                </li>
              ))}
            </ul>
          )}
        </section>
      </aside>
    </div>,
    document.body
  );
};
