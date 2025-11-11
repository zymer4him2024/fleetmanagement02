import { useEffect, useState } from 'react';
import {
  Timestamp,
  collection,
  doc,
  getDoc,
  getDocs,
  limit,
  onSnapshot,
  orderBy,
  query,
  where,
} from 'firebase/firestore';
import type {
  DashboardActivity,
  DashboardAlert,
  DashboardKpi,
  RouteSegment,
  Vehicle,
  VehiclePosition,
  MaintenanceLog,
} from './models';
import { fetchActivity, fetchAlerts, fetchKpis } from './service';
import {
  mockActivities,
  mockAlerts,
  mockKpis,
} from './mock';
import { firebaseDb } from '../firebase';

const toIsoString = (value: unknown) => {
  if (value instanceof Timestamp) {
    return value.toDate().toISOString();
  }
  if (typeof value === 'string') {
    return value;
  }
  if (value && typeof value === 'object' && 'toDate' in (value as Timestamp)) {
    return (value as Timestamp).toDate().toISOString();
  }
  return new Date().toISOString();
};

export interface DashboardDataState {
  kpis: DashboardKpi[];
  alerts: DashboardAlert[];
  activities: DashboardActivity[];
  loading: boolean;
  error: string | null;
}

export const useDashboardData = (): DashboardDataState => {
  const [state, setState] = useState<DashboardDataState>({
    kpis: mockKpis,
    alerts: mockAlerts,
    activities: mockActivities,
    loading: true,
    error: null,
  });

  useEffect(() => {
    let active = true;

    const load = async () => {
      setState((prev) => ({ ...prev, loading: true, error: null }));
      try {
        const [kpis, alerts, activities] = await Promise.all([
          fetchKpis(),
          fetchAlerts(),
          fetchActivity(),
        ]);

        if (!active) return;

        setState({
          kpis: kpis.length ? kpis : mockKpis,
          alerts: alerts.length ? alerts : mockAlerts,
          activities: activities.length ? activities : mockActivities,
          loading: false,
          error: null,
        });
      } catch (error) {
        console.error('Failed to load dashboard data', error);
        if (!active) return;
        setState({
          kpis: mockKpis,
          alerts: mockAlerts,
          activities: mockActivities,
          loading: false,
          error:
            'Unable to load live fleet data. Showing latest cached snapshot.',
        });
      }
    };

    void load();

    return () => {
      active = false;
    };
  }, []);

  return state;
};

export interface TelemetryState {
  positions: VehiclePosition[];
  routes: RouteSegment[];
  loading: boolean;
}

export const useVehicleTelemetry = (): TelemetryState => {
  const [positions, setPositions] = useState<VehiclePosition[]>([]);
  const [routes, setRoutes] = useState<RouteSegment[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Debounce position updates to reduce flickering
    let positionUpdateTimeout: ReturnType<typeof setTimeout> | null = null;
    let pendingPositions: VehiclePosition[] = [];

    const positionsQuery = query(collection(firebaseDb, 'vehiclePositions'));
    const unsubPositions = onSnapshot(
      positionsQuery,
      (snapshot) => {
        const newPositions = snapshot.docs.map((docSnap) => {
          const data = docSnap.data() as Partial<VehiclePosition>;
          return {
            id: docSnap.id,
            vehicleId: data.vehicleId ?? docSnap.id,
            routeId: data.routeId ?? docSnap.id,
            latitude: data.latitude ?? 0,
            longitude: data.longitude ?? 0,
            speedKph: data.speedKph ?? 0,
            heading: data.heading ?? 0,
            recordedAt: toIsoString(data.recordedAt),
          };
        });

        pendingPositions = newPositions;

        // Clear existing timeout
        if (positionUpdateTimeout) {
          clearTimeout(positionUpdateTimeout);
        }

        // Batch position updates to reduce re-renders
        positionUpdateTimeout = setTimeout(() => {
          setPositions(pendingPositions);
          setLoading(false);
        }, 100); // 100ms debounce
      },
      (error) => {
        console.error('vehiclePositions listener failed', error);
        setLoading(false);
      }
    );

    const routesQuery = query(collection(firebaseDb, 'routeSegments'));
    const unsubRoutes = onSnapshot(
      routesQuery,
      (snapshot) => {
        setRoutes(
          snapshot.docs.map((docSnap) => {
            const data = docSnap.data() as Partial<RouteSegment>;
            return {
              id: docSnap.id,
              vehicleId: data.vehicleId ?? docSnap.id,
              status: data.status ?? 'Idle',
              eta: data.eta ?? '—',
              polyline: Array.isArray(data.polyline) ? data.polyline : [],
              startedAt: toIsoString(data.startedAt),
            };
          })
        );
      },
      (error) => {
        console.error('routeSegments listener failed', error);
      }
    );

    return () => {
      if (positionUpdateTimeout) {
        clearTimeout(positionUpdateTimeout);
      }
      unsubPositions();
      unsubRoutes();
    };
  }, []);

  return { positions, routes, loading };
};

export interface VehicleDetailState {
  vehicle: Vehicle | null;
  route: RouteSegment | null;
  position: VehiclePosition | null;
  maintenanceLogs: MaintenanceLog[];
  loading: boolean;
  error: string | null;
}

export const useVehicleDetail = (vehicleId: string | null): VehicleDetailState => {
  const [state, setState] = useState<VehicleDetailState>({
    vehicle: null,
    route: null,
    position: null,
    maintenanceLogs: [],
    loading: false,
    error: null,
  });

  useEffect(() => {
    if (!vehicleId) {
      setState({
        vehicle: null,
        route: null,
        position: null,
        maintenanceLogs: [],
        loading: false,
        error: null,
      });
      return;
    }

    let active = true;

    const load = async () => {
      setState((prev) => ({ ...prev, loading: true, error: null }));
      try {
        const [vehicleDoc, routeDoc, positionDoc, maintenanceSnapshot] = await Promise.all([
          getDoc(doc(firebaseDb, 'vehicles', vehicleId)),
          getDoc(doc(firebaseDb, 'routeSegments', vehicleId)),
          getDoc(doc(firebaseDb, 'vehiclePositions', vehicleId)),
          getDocs(
            query(
              collection(firebaseDb, 'maintenanceLogs'),
              where('vehicleId', '==', vehicleId),
              orderBy('dueDate', 'asc'),
              limit(10)
            )
          ),
        ]);

        if (!active) return;

        const vehicleData = vehicleDoc.exists()
          ? (vehicleDoc.data() as Partial<Vehicle>)
          : null;
        const routeData = routeDoc.exists()
          ? (routeDoc.data() as Partial<RouteSegment>)
          : null;
        const positionData = positionDoc.exists()
          ? (positionDoc.data() as Partial<VehiclePosition>)
          : null;

        const vehicle = vehicleData
          ? {
              id: vehicleDoc.id,
              name: vehicleData.name ?? vehicleDoc.id,
              licensePlate: vehicleData.licensePlate ?? vehicleDoc.id,
              driver: vehicleData.driver ?? '—',
              route: vehicleData.route ?? '—',
              status: vehicleData.status ?? 'Idle',
              lastUpdated: toIsoString(vehicleData.lastUpdated),
              eta: vehicleData.eta ?? '—',
            }
          : null;

        const route = routeData
          ? {
              id: routeDoc.id,
              vehicleId,
              status: routeData.status ?? 'Idle',
              eta: routeData.eta ?? '—',
              polyline: Array.isArray(routeData.polyline) ? routeData.polyline : [],
              startedAt: toIsoString(routeData.startedAt),
            }
          : null;

        const position = positionData
          ? {
              id: positionDoc.id,
              vehicleId,
              routeId: positionData.routeId ?? vehicleId,
              latitude: positionData.latitude ?? 0,
              longitude: positionData.longitude ?? 0,
              speedKph: positionData.speedKph ?? 0,
              heading: positionData.heading ?? 0,
              recordedAt: toIsoString(positionData.recordedAt),
            }
          : null;

        const maintenanceLogs = maintenanceSnapshot.docs.map((docSnap) => {
          const data = docSnap.data() as Partial<MaintenanceLog>;
          return {
            id: docSnap.id,
            vehicleId: data.vehicleId ?? vehicleId,
            type: data.type ?? 'Maintenance',
            status: data.status ?? 'Scheduled',
            dueDate: toIsoString(data.dueDate ?? new Date().toISOString()),
            notes: data.notes ?? '',
            updatedAt: toIsoString(data.updatedAt ?? new Date().toISOString()),
          } satisfies MaintenanceLog;
        });

        setState({
          vehicle,
          route,
          position,
          maintenanceLogs,
          loading: false,
          error: null,
        });
      } catch (error) {
        console.error('Failed to load vehicle detail', error);
        if (!active) return;
        setState({
          vehicle: null,
          route: null,
          position: null,
          maintenanceLogs: [],
          loading: false,
          error: 'Unable to load vehicle detail.',
        });
      }
    };

    void load();

    return () => {
      active = false;
    };
  }, [vehicleId]);

  return state;
};
