import type { CSSProperties, ReactNode } from 'react';
import { useFleetTheme } from '../../lib/ui';

interface SkeletonProps {
  width?: number | string;
  height?: number | string;
  borderRadius?: number | string;
  style?: CSSProperties;
  children?: ReactNode;
}

const shimmerAnimation = {
  background: 'linear-gradient(90deg, rgba(255,255,255,0.08) 0%, rgba(255,255,255,0.18) 50%, rgba(255,255,255,0.05) 100%)',
  backgroundSize: '400% 100%',
  animation: 'skeleton-shimmer 1.4s ease-in-out infinite',
} as const;

export const Skeleton = ({
  width = '100%',
  height = 16,
  borderRadius = 8,
  style,
  children,
}: SkeletonProps) => {
  const theme = useFleetTheme();

  return (
    <div
      style={{
        width,
        height,
        borderRadius,
        position: 'relative',
        overflow: 'hidden',
        backgroundColor: theme.tokens.color.surface.subdued,
        ...shimmerAnimation,
        ...style,
      }}
    >
      <style>
        {`@keyframes skeleton-shimmer {
          0% {
            background-position: 100% 0;
          }
          100% {
            background-position: -100% 0;
          }
        }`}
      </style>
      {children ?? null}
    </div>
  );
};
