import {
  collection,
  getDocs,
  limit,
  orderBy,
  query,
  Timestamp,
  where,
} from 'firebase/firestore';
import { firebaseDb } from '../firebase';
import type {
  DashboardActivity,
  DashboardAlert,
  DashboardKpi,
  KpiDeltaTone,
  Vehicle,
} from './models';

const defaultTone: KpiDeltaTone = 'neutral';

export const fetchKpis = async (): Promise<DashboardKpi[]> => {
  const snapshot = await getDocs(collection(firebaseDb, 'kpis'));
  return snapshot.docs.map((doc) => {
    const data = doc.data() as {
      label?: string;
      value?: string;
      delta?: { value?: string; tone?: KpiDeltaTone };
    };
    return {
      id: doc.id,
      label: data.label ?? doc.id,
      value: data.value ?? '—',
      delta: data.delta?.value
        ? {
            value: data.delta.value,
            tone: data.delta.tone ?? defaultTone,
          }
        : undefined,
    };
  });
};

export const fetchAlerts = async (): Promise<DashboardAlert[]> => {
  const alertsQuery = query(
    collection(firebaseDb, 'alerts'),
    where('resolved', '==', false),
    orderBy('timestamp', 'desc'),
    limit(10)
  );
  const snapshot = await getDocs(alertsQuery);

  return snapshot.docs.map((doc) => {
    const data = doc.data() as {
      title?: string;
      description?: string;
      severity?: DashboardAlert['severity'];
      timestamp?: Timestamp;
    };

    return {
      id: doc.id,
      title: data.title ?? 'Untitled alert',
      description: data.description ?? '',
      severity: data.severity ?? 'medium',
      timestamp: data.timestamp
        ? data.timestamp.toDate().toLocaleString()
        : '—',
    };
  });
};

export const fetchActivity = async (): Promise<DashboardActivity[]> => {
  const vehiclesSnapshot = await getDocs(collection(firebaseDb, 'vehicles'));

  if (!vehiclesSnapshot.empty) {
    return vehiclesSnapshot.docs.map((doc) => {
      const data = doc.data() as Partial<Vehicle> & {
        vehicle?: string;
        driver?: string;
        route?: string;
        eta?: string;
      };

      return {
        id: doc.id,
        vehicle: data.name ?? data.vehicle ?? doc.id,
        driver: data.driver ?? '—',
        route: data.route ?? '—',
        status: data.status ?? 'Idle',
        eta: data.eta ?? '—',
      };
    });
  }

  const activitiesSnapshot = await getDocs(collection(firebaseDb, 'activities'));

  return activitiesSnapshot.docs.map((doc) => {
    const data = doc.data() as {
      vehicle?: string;
      driver?: string;
      route?: string;
      status?: DashboardActivity['status'];
      eta?: string;
    };

    return {
      id: doc.id,
      vehicle: data.vehicle ?? 'Unknown vehicle',
      driver: data.driver ?? '—',
      route: data.route ?? '—',
      status: data.status ?? 'Idle',
      eta: data.eta ?? '—',
    };
  });
};
