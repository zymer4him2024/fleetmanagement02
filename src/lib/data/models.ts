export type KpiDeltaTone = 'positive' | 'negative' | 'neutral';

export interface DashboardKpi {
  id: string;
  label: string;
  value: string;
  delta?: {
    value: string;
    tone: KpiDeltaTone;
  };
}

export type AlertSeverity = 'critical' | 'high' | 'medium' | 'low';

export interface DashboardAlert {
  id: string;
  title: string;
  description: string;
  severity: AlertSeverity;
  /**
   * ISO string or human friendly label for now.
   * When sourced from Firestore it will be derived from a Timestamp.
   */
  timestamp: string;
}

export type ActivityStatus = 'On Route' | 'Idle' | 'At Depot' | 'Delayed';

export interface DashboardActivity {
  id: string;
  vehicle: string;
  driver: string;
  route: string;
  status: ActivityStatus;
  eta: string;
}

export interface Vehicle {
  id: string;
  name: string;
  licensePlate: string;
  driver: string;
  route: string;
  status: ActivityStatus;
  lastUpdated: string;
  eta: string;
}

export interface RouteCoordinate {
  latitude: number;
  longitude: number;
}

export interface RouteSegment {
  id: string;
  vehicleId: string;
  status: ActivityStatus;
  eta: string;
  polyline: RouteCoordinate[];
  startedAt: string;
}

export interface VehiclePosition {
  id: string;
  vehicleId: string;
  routeId: string;
  latitude: number;
  longitude: number;
  heading: number;
  speedKph: number;
  recordedAt: string;
}

export type MaintenanceStatus =
  | 'Scheduled'
  | 'Completed'
  | 'Overdue'
  | 'Pending';

export interface MaintenanceLog {
  id: string;
  vehicleId: string;
  type: string;
  status: MaintenanceStatus;
  dueDate: string;
  notes: string;
  updatedAt: string;
}
