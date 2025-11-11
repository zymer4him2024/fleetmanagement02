import type { ActivityStatus } from './models';

export const statusColors: Record<ActivityStatus, string> = {
  'On Route': '#32D74B',
  Idle: '#64B5F6',
  'At Depot': '#FFCC00',
  Delayed: '#FF453A',
};

export const statusLabels: Record<ActivityStatus, string> = {
  'On Route': 'On route',
  Idle: 'Idle',
  'At Depot': 'At depot',
  Delayed: 'Delayed',
};
