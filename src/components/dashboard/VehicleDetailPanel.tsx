import { useFleetTheme } from '../../lib/ui';
import { statusColors, statusLabels } from '../../lib/data/status';
import type {
  Vehicle,
  VehiclePosition,
  RouteSegment,
  MaintenanceLog,
} from '../../lib/data/models';

interface VehicleDetailPanelProps {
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

export const VehicleDetailPanel = ({
  vehicle,
  route,
  position,
  maintenanceLogs,
  loading,
  error,
  onClose,
}: VehicleDetailPanelProps) => {
  const theme = useFleetTheme();

  if (loading) {
    return (
      <div
        style={{
          position: 'absolute',
          top: theme.spacePx(3),
          left: theme.spacePx(3),
          width: '380px',
          maxHeight: 'calc(100vh - 200px)',
          backgroundColor: 'rgba(11, 11, 12, 0.95)',
          backdropFilter: 'blur(20px)',
          borderRadius: theme.radius('xl'),
          border: `1px solid ${theme.tokens.color.border.subtle}`,
          boxShadow: '0 20px 40px rgba(0, 0, 0, 0.4)',
          padding: theme.spacePx(4),
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          color: theme.tokens.color.text.secondary,
          fontSize: theme.fontSizePx('sm'),
          zIndex: 1000,
        }}
      >
        Loading vehicle details...
      </div>
    );
  }

  if (error || !vehicle) {
    return (
      <div
        style={{
          position: 'absolute',
          top: theme.spacePx(3),
          left: theme.spacePx(3),
          width: '380px',
          backgroundColor: 'rgba(11, 11, 12, 0.95)',
          backdropFilter: 'blur(20px)',
          borderRadius: theme.radius('xl'),
          border: `1px solid ${theme.tokens.color.border.subtle}`,
          boxShadow: '0 20px 40px rgba(0, 0, 0, 0.4)',
          padding: theme.spacePx(4),
          zIndex: 1000,
        }}
      >
        <button
          type="button"
          onClick={onClose}
          style={{
            all: 'unset',
            cursor: 'pointer',
            color: theme.tokens.color.text.secondary,
            fontSize: theme.fontSizePx('sm'),
          }}
        >
          ← Back to list
        </button>
        <div
          style={{
            marginTop: theme.spacePx(3),
            color: theme.tokens.color.intent.warning,
            fontSize: theme.fontSizePx('sm'),
          }}
        >
          {error || 'Vehicle not found'}
        </div>
      </div>
    );
  }

  const statusColor = statusColors[vehicle.status] ?? theme.tokens.color.text.secondary;

  return (
    <div
      style={{
        position: 'absolute',
        top: theme.spacePx(3),
        left: theme.spacePx(3),
        width: '380px',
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
          padding: theme.spacePx(3),
          borderBottom: `1px solid ${theme.tokens.color.border.subtle}`,
        }}
      >
        <button
          type="button"
          onClick={onClose}
          style={{
            all: 'unset',
            display: 'flex',
            alignItems: 'center',
            gap: theme.spacePx(1),
            cursor: 'pointer',
            color: theme.tokens.color.text.secondary,
            fontSize: theme.fontSizePx('sm'),
            fontWeight: theme.tokens.typography.weights.medium,
            marginBottom: theme.spacePx(2),
            transition: 'color 0.15s ease',
          }}
          onMouseEnter={(e) => {
            e.currentTarget.style.color = theme.tokens.color.brand.primary;
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.color = theme.tokens.color.text.secondary;
          }}
        >
          ← Back to fleet
        </button>

        <h2
          style={{
            margin: 0,
            fontSize: theme.fontSizePx('xl'),
            fontWeight: theme.tokens.typography.weights.semibold,
            color: theme.tokens.color.text.primary,
          }}
        >
          {vehicle.name}
        </h2>
        <div
          style={{
            marginTop: theme.spacePx(1),
            fontSize: theme.fontSizePx('sm'),
            color: theme.tokens.color.text.secondary,
          }}
        >
          {vehicle.licensePlate}
        </div>

        {/* Status Badge */}
        <div
          style={{
            marginTop: theme.spacePx(2),
            display: 'inline-flex',
            alignItems: 'center',
            gap: theme.spacePx(1),
            padding: `${theme.spacePx(1)} ${theme.spacePx(2)}`,
            borderRadius: theme.radius('pill'),
            backgroundColor: `${statusColor}22`,
            fontSize: theme.fontSizePx('sm'),
            fontWeight: theme.tokens.typography.weights.medium,
            color: statusColor,
          }}
        >
          <span
            style={{
              width: 8,
              height: 8,
              borderRadius: '50%',
              backgroundColor: statusColor,
            }}
          />
          {statusLabels[vehicle.status]}
        </div>
      </div>

      {/* Content */}
      <div
        style={{
          flex: 1,
          overflowY: 'auto',
          padding: theme.spacePx(3),
          display: 'flex',
          flexDirection: 'column',
          gap: theme.spacePx(3),
        }}
      >
        {/* Overview Section */}
        <section>
          <h3
            style={{
              margin: 0,
              marginBottom: theme.spacePx(2),
              fontSize: theme.fontSizePx('md'),
              fontWeight: theme.tokens.typography.weights.semibold,
              color: theme.tokens.color.text.primary,
            }}
          >
            Overview
          </h3>
          <div style={{ display: 'flex', flexDirection: 'column', gap: theme.spacePx(1.5) }}>
            <InfoRow label="Driver" value={vehicle.driver} theme={theme} />
            <InfoRow label="Route" value={route?.status === 'On Route' ? vehicle.route : '—'} theme={theme} />
            <InfoRow label="ETA" value={vehicle.eta} theme={theme} />
            <InfoRow label="Last update" value={formatTime(vehicle.lastUpdated)} theme={theme} />
          </div>
        </section>

        {/* Telemetry Section */}
        {position && (
          <section>
            <h3
              style={{
                margin: 0,
                marginBottom: theme.spacePx(2),
                fontSize: theme.fontSizePx('md'),
                fontWeight: theme.tokens.typography.weights.semibold,
                color: theme.tokens.color.text.primary,
              }}
            >
              Telemetry
            </h3>
            <div style={{ display: 'flex', flexDirection: 'column', gap: theme.spacePx(1.5) }}>
              <InfoRow label="Speed" value={`${position.speedKph.toFixed(1)} km/h`} theme={theme} />
              <InfoRow label="Heading" value={`${Math.round(position.heading)}°`} theme={theme} />
              <InfoRow
                label="Location"
                value={`${position.latitude.toFixed(4)}, ${position.longitude.toFixed(4)}`}
                theme={theme}
              />
              <InfoRow label="Recorded at" value={formatTime(position.recordedAt)} theme={theme} />
              {route && (
                <InfoRow label="Segment started" value={formatTime(route.startedAt)} theme={theme} />
              )}
            </div>
          </section>
        )}

        {/* Maintenance Section */}
        {maintenanceLogs.length > 0 && (
          <section>
            <h3
              style={{
                margin: 0,
                marginBottom: theme.spacePx(2),
                fontSize: theme.fontSizePx('md'),
                fontWeight: theme.tokens.typography.weights.semibold,
                color: theme.tokens.color.text.primary,
              }}
            >
              Maintenance
            </h3>
            <div style={{ display: 'flex', flexDirection: 'column', gap: theme.spacePx(2) }}>
              {maintenanceLogs.map((log) => (
                <MaintenanceCard key={log.id} log={log} theme={theme} />
              ))}
            </div>
          </section>
        )}
      </div>
    </div>
  );
};

const InfoRow = ({
  label,
  value,
  theme,
}: {
  label: string;
  value: string;
  theme: ReturnType<typeof useFleetTheme>;
}) => (
  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
    <span
      style={{
        fontSize: theme.fontSizePx('sm'),
        color: theme.tokens.color.text.secondary,
      }}
    >
      {label}
    </span>
    <span
      style={{
        fontSize: theme.fontSizePx('sm'),
        color: theme.tokens.color.text.primary,
        fontWeight: theme.tokens.typography.weights.medium,
        textAlign: 'right',
        maxWidth: '60%',
        wordBreak: 'break-word',
      }}
    >
      {value}
    </span>
  </div>
);

const MaintenanceCard = ({
  log,
  theme,
}: {
  log: MaintenanceLog;
  theme: ReturnType<typeof useFleetTheme>;
}) => {
  const statusColor =
    log.status === 'Overdue'
      ? theme.tokens.color.intent.critical
      : log.status === 'Completed'
      ? theme.tokens.color.intent.success
      : theme.tokens.color.intent.warning;

  return (
    <div
      style={{
        padding: theme.spacePx(2),
        backgroundColor: theme.tokens.color.surface.base,
        borderRadius: theme.radius('lg'),
        border: `1px solid ${theme.tokens.color.border.subtle}`,
      }}
    >
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <span
          style={{
            fontSize: theme.fontSizePx('sm'),
            fontWeight: theme.tokens.typography.weights.semibold,
            color: theme.tokens.color.text.primary,
          }}
        >
          {log.type}
        </span>
        <span
          style={{
            fontSize: theme.fontSizePx('xs'),
            fontWeight: theme.tokens.typography.weights.medium,
            color: statusColor,
            textTransform: 'uppercase',
          }}
        >
          {log.status}
        </span>
      </div>
      <div
        style={{
          marginTop: theme.spacePx(1),
          fontSize: theme.fontSizePx('xs'),
          color: theme.tokens.color.text.secondary,
        }}
      >
        Due {formatTime(log.dueDate)}
      </div>
      {log.notes && (
        <div
          style={{
            marginTop: theme.spacePx(1),
            fontSize: theme.fontSizePx('xs'),
            color: theme.tokens.color.text.secondary,
            fontStyle: 'italic',
          }}
        >
          {log.notes}
        </div>
      )}
    </div>
  );
};

