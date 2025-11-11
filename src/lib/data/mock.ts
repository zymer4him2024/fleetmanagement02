import type {
  DashboardActivity,
  DashboardAlert,
  DashboardKpi,
} from './models';

export const mockKpis: DashboardKpi[] = [
  {
    id: 'utilization',
    label: 'Utilization',
    value: '92%',
    delta: { value: '+5.4%', tone: 'positive' },
  },
  {
    id: 'activeFleet',
    label: 'Active vehicles',
    value: '128',
    delta: { value: '−7 idle', tone: 'positive' },
  },
  {
    id: 'maintenanceDue',
    label: 'Maintenance due',
    value: '6',
    delta: { value: '+2 overdue', tone: 'negative' },
  },
  {
    id: 'fuelCost',
    label: 'Fuel cost (30d)',
    value: '$46.2K',
    delta: { value: '−4.1%', tone: 'positive' },
  },
];

export const mockAlerts: DashboardAlert[] = [
  {
    id: 'alert-1',
    title: 'Vehicle #42 needs service',
    description:
      'Brake inspection overdue by 320 miles. Assign maintenance slot before next route dispatch.',
    severity: 'critical',
    timestamp: '5m ago',
  },
  {
    id: 'alert-2',
    title: 'Route deviation detected',
    description: 'Driver Martinez departed planned route by 2.4 miles.',
    severity: 'high',
    timestamp: '12m ago',
  },
  {
    id: 'alert-3',
    title: 'Fuel efficiency drop',
    description:
      'Last 7-day average MPG down 8% vs. prior period for Region West.',
    severity: 'medium',
    timestamp: '35m ago',
  },
];

export const mockActivities: DashboardActivity[] = [
  {
    id: 'activity-1',
    vehicle: 'TX-204',
    driver: 'A. Martinez',
    route: 'Dallas → Austin',
    status: 'On Route',
    eta: '12:45 PM',
  },
  {
    id: 'activity-2',
    vehicle: 'CA-517',
    driver: 'B. Chen',
    route: 'San Jose → Sacramento',
    status: 'Delayed',
    eta: '1:20 PM (+18m)',
  },
  {
    id: 'activity-3',
    vehicle: 'NY-881',
    driver: 'D. Singh',
    route: 'Brooklyn → Albany',
    status: 'Idle',
    eta: '—',
  },
  {
    id: 'activity-4',
    vehicle: 'FL-112',
    driver: 'K. Johnson',
    route: 'Miami → Orlando',
    status: 'On Route',
    eta: '3:05 PM',
  },
];


