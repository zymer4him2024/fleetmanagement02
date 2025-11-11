import type { ReactNode } from 'react';
import { MetricTile } from './MetricTile';
import { useFleetTheme } from '../../lib/ui';
import type { DashboardKpi } from '../../lib/data/models';
import { Skeleton } from '../ui/Skeleton';

type GridItem = DashboardKpi & {
  icon?: ReactNode;
  trend?: ReactNode;
};

interface KpiGridProps {
  kpis: GridItem[];
  loading?: boolean;
}

export const KpiGrid = ({ kpis, loading = false }: KpiGridProps) => {
  const theme = useFleetTheme();

  const items = loading ? Array.from({ length: 4 }).map((_, index) => (
    <div key={`kpi-skeleton-${index}`} style={{ display: 'grid', gap: theme.spacePx(2) }}>
      <Skeleton height={16} width={80} />
      <Skeleton height={48} />
      <Skeleton height={16} width="60%" />
    </div>
  )) : kpis.map((kpi) => <MetricTile key={kpi.id} {...kpi} />);

  return (
    <div
      style={{
        display: 'grid',
        gap: theme.spacePx(4),
        gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
      }}
    >
      {items}
    </div>
  );
};
