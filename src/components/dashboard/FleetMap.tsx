import { useEffect, useMemo, useRef, useState } from 'react';
import { MapContainer, TileLayer, Marker, Polyline, Tooltip, ZoomControl, useMap } from 'react-leaflet';
import L from 'leaflet';
import Supercluster from 'supercluster';
import { useFleetTheme } from '../../lib/ui';
import type { RouteSegment, VehiclePosition } from '../../lib/data';
import { statusColors, statusLabels } from '../../lib/data/status';
import 'leaflet/dist/leaflet.css';

const defaultCenter = { lat: -3.1190275, lng: -60.0217314 }; // Manaus, Brazil

const fallbackPositions: VehiclePosition[] = [
  {
    id: 'demo-001',
    vehicleId: 'Manaus Demo 001',
    routeId: 'demo-001',
    latitude: -3.1189,
    longitude: -60.0217,
    speedKph: 46,
    heading: 92,
    recordedAt: new Date().toISOString(),
  },
  {
    id: 'demo-002',
    vehicleId: 'Manaus Demo 002',
    routeId: 'demo-002',
    latitude: -3.1324,
    longitude: -60.0126,
    speedKph: 38,
    heading: 145,
    recordedAt: new Date().toISOString(),
  },
  {
    id: 'demo-003',
    vehicleId: 'Manaus Demo 003',
    routeId: 'demo-003',
    latitude: -3.0985,
    longitude: -60.0498,
    speedKph: 52,
    heading: 210,
    recordedAt: new Date().toISOString(),
  },
  {
    id: 'demo-004',
    vehicleId: 'Manaus Demo 004',
    routeId: 'demo-004',
    latitude: -3.1652,
    longitude: -59.9821,
    speedKph: 41,
    heading: 64,
    recordedAt: new Date().toISOString(),
  },
  {
    id: 'demo-005',
    vehicleId: 'Manaus Demo 005',
    routeId: 'demo-005',
    latitude: -3.0894,
    longitude: -59.9706,
    speedKph: 33,
    heading: 118,
    recordedAt: new Date().toISOString(),
  },
  {
    id: 'demo-006',
    vehicleId: 'Manaus Demo 006',
    routeId: 'demo-006',
    latitude: -3.1428,
    longitude: -60.0754,
    speedKph: 49,
    heading: 287,
    recordedAt: new Date().toISOString(),
  },
];

const fallbackRoutes: RouteSegment[] = fallbackPositions.map((position, index) => {
  const offsets = [
    { lat: 0.01, lng: 0.015 },
    { lat: 0.012, lng: 0.01 },
    { lat: 0.008, lng: -0.01 },
    { lat: -0.009, lng: 0.012 },
    { lat: 0.006, lng: -0.013 },
    { lat: -0.01, lng: 0.008 },
  ];
  const statusCycle: RouteSegment['status'][] = ['On Route', 'Idle', 'At Depot', 'On Route', 'Delayed'];
  const offset = offsets[index % offsets.length];
  return {
    id: position.routeId,
    vehicleId: position.vehicleId,
    status: statusCycle[index % statusCycle.length],
    eta: '—',
    polyline: [
      { latitude: position.latitude, longitude: position.longitude },
      {
        latitude: position.latitude + offset.lat,
        longitude: position.longitude + offset.lng,
      },
    ],
    startedAt: position.recordedAt,
  };
});

interface FleetMapProps {
  positions: VehiclePosition[];
  routes: RouteSegment[];
  loading: boolean;
  highlightedId?: string | null;
  selectedId?: string | null;
  onVehicleHover?: (vehicleId: string | null) => void;
  onVehicleSelect?: (vehicleId: string) => void;
}

const createVehicleIcon = (
  color: string,
  theme: ReturnType<typeof useFleetTheme>,
  { highlighted, selected }: { highlighted: boolean; selected: boolean }
) =>
  L.divIcon({
    className: 'fleet-marker',
    html: `
      <div style="
        width: ${selected ? 28 : 22}px;
        height: ${selected ? 28 : 22}px;
        border-radius: 50%;
        border: ${highlighted || selected ? 3 : 2}px solid ${color};
        background: rgba(0,0,0,0.62);
        box-shadow: 0 4px 12px rgba(0,0,0,0.35);
        display:flex;
        align-items:center;
        justify-content:center;
        color:${theme.tokens.color.text.primary};
        font-size:${theme.fontSizePx('xs')}px;
        font-weight:${theme.tokens.typography.weights.medium};
      ">
        •
      </div>
    `,
    iconAnchor: [selected ? 14 : 11, selected ? 14 : 11],
    tooltipAnchor: [0, -(selected ? 14 : 11)],
  });

const createClusterIcon = (
  count: number,
  theme: ReturnType<typeof useFleetTheme>
) =>
  L.divIcon({
    className: 'fleet-cluster',
    html: `
      <div style="
        width: 38px;
        height: 38px;
        border-radius: 50%;
        background: ${theme.tokens.color.brand.primary};
        color: ${theme.tokens.color.text.inverse};
        display:flex;
        align-items:center;
        justify-content:center;
        font-size:${theme.fontSizePx('sm')}px;
        font-weight:${theme.tokens.typography.weights.semibold};
        box-shadow: 0 6px 16px rgba(0,0,0,0.4);
      ">${count}</div>
    `,
    iconAnchor: [19, 19],
  });

interface ClusterFeatureProperties {
  cluster?: boolean;
  cluster_id?: number;
  point_count?: number;
  vehicleId?: string;
  status?: RouteSegment['status'];
}

const AutoCenter = ({ positions }: { positions: VehiclePosition[] }) => {
  const map = useMap();
  const hasCenteredRef = useRef(false);

  useEffect(() => {
    if (!positions.length || hasCenteredRef.current) return;

    const bounds = L.latLngBounds(
      positions.map((position) => [position.latitude, position.longitude] as [number, number])
    );

    map.whenReady(() => {
      map.flyToBounds(bounds.pad(0.15), {
        duration: 0.9,
      });
    });

    hasCenteredRef.current = true;
  }, [positions, map]);

  return null;
};

const Clusters = ({
  positions,
  routes,
  theme,
  highlightedId,
  selectedId,
  onVehicleHover,
  onVehicleSelect,
}: {
  positions: VehiclePosition[];
  routes: RouteSegment[];
  theme: ReturnType<typeof useFleetTheme>;
  highlightedId?: string | null;
  selectedId?: string | null;
  onVehicleHover?: (vehicleId: string | null) => void;
  onVehicleSelect?: (vehicleId: string) => void;
}) => {
  const map = useMap();
  const [clusters, setClusters] = useState<Supercluster.PointFeature<ClusterFeatureProperties>[]>([]);

  const routeByVehicle = useMemo(() => {
    return routes.reduce<Record<string, RouteSegment>>((acc, route) => {
      acc[route.vehicleId] = route;
      return acc;
    }, {});
  }, [routes]);

  const points = useMemo(() => {
    return positions.map((position) => {
      const route = routeByVehicle[position.vehicleId];
      return {
        type: 'Feature' as const,
        geometry: {
          type: 'Point' as const,
          coordinates: [position.longitude, position.latitude] as [number, number],
        },
        properties: {
          vehicleId: position.vehicleId,
          status: route?.status ?? 'Idle',
        },
      };
    });
  }, [positions, routeByVehicle]);

  const index = useMemo(() => {
    const sc = new Supercluster<ClusterFeatureProperties>({
      radius: 60,
      maxZoom: 18,
    });
    return sc.load(points as Supercluster.PointFeature<ClusterFeatureProperties>[]);
  }, [points]);

  useEffect(() => {
    const updateClusters = () => {
      if (!map) return;
      const bounds = map.getBounds();
      const zoom = map.getZoom();
      const clusterPoints = index.getClusters(
        [bounds.getWest(), bounds.getSouth(), bounds.getEast(), bounds.getNorth()],
        Math.round(zoom)
      );
      setClusters(clusterPoints);
    };

    updateClusters();
    map.on('moveend', updateClusters);
    map.on('zoomend', updateClusters);

    return () => {
      map.off('moveend', updateClusters);
      map.off('zoomend', updateClusters);
    };
  }, [map, index]);

  useEffect(() => {
    if (!selectedId) return;
    const match = positions.find((position) => position.vehicleId === selectedId);
    if (match) {
      const targetZoom = Math.max(map.getZoom(), 11);
      map.flyTo({ lat: match.latitude, lng: match.longitude }, targetZoom, {
        animate: true,
        duration: 0.9,
      });
    }
  }, [selectedId, positions, map]);

  return (
    <>
      {clusters.map((cluster) => {
        if (cluster.properties?.cluster) {
          const clusterId = cluster.properties.cluster_id!;
          const count = cluster.properties.point_count!;
          const [lng, lat] = cluster.geometry.coordinates as [number, number];
          return (
            <Marker
              key={`cluster-${clusterId}`}
              position={{ lat, lng }}
              icon={createClusterIcon(count, theme)}
              eventHandlers={{
                click: () => {
                  const expansionZoom = Math.min(
                    index.getClusterExpansionZoom(clusterId),
                    18
                  );
                  map.setView({ lat, lng }, expansionZoom, { animate: true });
                },
              }}
            />
          );
        }

        const vehicleId = cluster.properties?.vehicleId!;
        const route = routeByVehicle[vehicleId];
        const status = route?.status ?? 'Idle';
        const color = statusColors[status];
        const [lng, lat] = cluster.geometry.coordinates as [number, number];
        const isSelected = vehicleId === selectedId;
        const isHighlighted = vehicleId === highlightedId;

        return (
          <Marker
            key={vehicleId}
            position={{ lat, lng }}
            icon={createVehicleIcon(color, theme, {
              highlighted: Boolean(isHighlighted),
              selected: Boolean(isSelected),
            })}
            eventHandlers={{
              click: () => onVehicleSelect?.(vehicleId),
              mouseover: () => onVehicleHover?.(vehicleId),
              mouseout: () => onVehicleHover?.(null),
            }}
          >
            <Tooltip direction="top" offset={[0, -18]} opacity={0.95} permanent={isSelected}>
              <div style={{ fontSize: theme.fontSizePx('sm') }}>
                <strong>{vehicleId}</strong>
                <br />
                Status: {status}
                {route?.eta ? (
                  <>
                    <br />ETA: {route.eta}
                  </>
                ) : null}
              </div>
            </Tooltip>
          </Marker>
        );
      })}
      {routes.map((route) => (
        <Polyline
          key={route.id}
          pathOptions={{
            color: statusColors[route.status] ?? theme.tokens.color.brand.primary,
            weight: 3,
            opacity: 0.6,
          }}
          positions={route.polyline.map((point) => [point.latitude, point.longitude])}
        />
      ))}
    </>
  );
};

export const FleetMap = ({
  positions,
  routes,
  loading,
  highlightedId,
  selectedId,
  onVehicleHover,
  onVehicleSelect,
}: FleetMapProps) => {
  const theme = useFleetTheme();

  const hasLivePositions = positions.length > 0;
  const mapPositions = hasLivePositions ? positions : fallbackPositions;
  const mapRoutes = hasLivePositions ? routes : fallbackRoutes;

  const center = useMemo(() => {
    if (!mapPositions.length) return defaultCenter;
    const [first] = mapPositions;
    return { lat: first.latitude, lng: first.longitude };
  }, [mapPositions]);

  const legendItems = useMemo(
    () =>
      (Object.keys(statusColors) as Array<keyof typeof statusColors>).map((status) => ({
        status,
        color: statusColors[status],
        label: statusLabels[status],
      })),
    []
  );

  return (
    <div
      style={{
        position: 'relative',
        width: '100%',
        height: '100%',
        overflow: 'hidden',
      }}
    >
      <MapContainer
        center={center}
        zoom={12}
        style={{ height: '100%', width: '100%' }}
        zoomControl={false}
        scrollWheelZoom
      >
        <TileLayer
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          attribution='© <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
        />
        <ZoomControl position="topright" />
        <AutoCenter positions={mapPositions} />
        <Clusters
          positions={mapPositions}
          routes={mapRoutes}
          theme={theme}
          highlightedId={highlightedId}
          selectedId={selectedId}
          onVehicleHover={onVehicleHover}
          onVehicleSelect={onVehicleSelect}
        />
      </MapContainer>
      <div
        style={{
          position: 'absolute',
          bottom: theme.spacePx(3),
          left: theme.spacePx(3),
          padding: `${theme.spacePx(2)} ${theme.spacePx(3)}`,
          borderRadius: theme.radius('lg'),
          backgroundColor: 'rgba(10,12,16,0.72)',
          backdropFilter: 'blur(8px)',
          display: 'flex',
          gap: theme.spacePx(3),
          color: theme.tokens.color.text.primary,
          fontSize: theme.fontSizePx('sm'),
        }}
      >
        {legendItems.map((item) => (
          <span key={item.status} style={{ display: 'inline-flex', alignItems: 'center', gap: theme.spacePx(1) }}>
            <span
              style={{
                width: 10,
                height: 10,
                borderRadius: '50%',
                backgroundColor: item.color,
              }}
            />
            {item.label}
          </span>
        ))}
      </div>
      {loading ? (
        <div
          style={{
            position: 'absolute',
            top: theme.spacePx(3),
            right: theme.spacePx(3),
            backgroundColor: 'rgba(10, 12, 16, 0.72)',
            borderRadius: theme.radius('pill'),
            padding: `${theme.spacePx(1)} ${theme.spacePx(3)}`,
            color: theme.tokens.color.text.primary,
            fontSize: theme.fontSizePx('sm'),
            backdropFilter: 'blur(6px)',
          }}
        >
          Syncing telemetry…
        </div>
      ) : null}
      <div
        style={{
          position: 'absolute',
          top: theme.spacePx(3),
          left: theme.spacePx(3),
          padding: `${theme.spacePx(1)} ${theme.spacePx(2)}`,
          borderRadius: theme.radius('pill'),
          backgroundColor: 'rgba(10, 12, 16, 0.72)',
          color: theme.tokens.color.text.primary,
          fontSize: theme.fontSizePx('xs'),
          backdropFilter: 'blur(6px)',
        }}
      >
        Vehicles: {mapPositions.length}
      </div>
      {!hasLivePositions && !loading ? (
        <div
          style={{
            position: 'absolute',
            inset: 0,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            backgroundColor: 'rgba(11,11,12,0.6)',
            color: theme.tokens.color.text.primary,
            fontSize: theme.fontSizePx('md'),
            textAlign: 'center',
            padding: theme.spacePx(4),
          }}
        >
          Showing demo telemetry. Start the simulator to stream live fleet data.
        </div>
      ) : null}
    </div>
  );
};
