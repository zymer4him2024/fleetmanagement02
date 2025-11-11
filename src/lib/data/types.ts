// src/lib/data/types.ts
// Existing types...
export type VehicleStatus = 'On Route' | 'Idle' | 'At Depot' | 'Delayed';

export type AlertSeverity = 'critical' | 'high' | 'medium' | 'low';

export type KPI = {
  id: string;
  label: string;
  value: string;
  change: string;
  trend: 'up' | 'down' | 'neutral';
};

export type Alert = {
  id: string;
  vehicle: string;
  message: string;
  severity: AlertSeverity;
  timestamp: string;
  resolved: boolean;
};

export type Activity = {
  id: string;
  vehicle: string;
  driver: string;
  route: string;
  status: VehicleStatus;
  eta: string;
};

export type VehiclePosition = {
  id: string;
  vehicleId: string;
  routeId: string;
  latitude: number;
  longitude: number;
  speedKph: number;
  heading: number;
  recordedAt: string;
};

export type RouteSegment = {
  id: string;
  routeId: string;
  polyline: Array<{ latitude: number; longitude: number }>;
};

export type MaintenanceLog = {
  id: string;
  vehicleId: string;
  type: string;
  description: string;
  scheduledDate: string;
  completedDate?: string;
  status: 'scheduled' | 'in_progress' | 'completed' | 'overdue';
  cost?: number;
};

export type VehicleDetail = {
  id: string;
  vehicle: string;
  licensePlate: string;
  driver: string;
  route: string;
  status: VehicleStatus;
  eta: string;
  make?: string;
  model?: string;
  year?: number;
  vin?: string;
  mileage?: number;
};

// NEW: Company Profile type
export type CompanyProfile = {
  id: string;
  name: string;
  logoUrl: string;
  industry?: string;
  address?: string;
  phone?: string;
  email?: string;
  website?: string;
  updatedAt: string;
  updatedBy: string;
};

