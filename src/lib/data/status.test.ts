import { describe, expect, it } from 'vitest';
import { statusColors, statusLabels } from './status';

describe('status metadata', () => {
  it('maps each activity status to a color and label', () => {
    const statuses = ['On Route', 'Idle', 'At Depot', 'Delayed'] as const;
    statuses.forEach((status) => {
      expect(statusColors[status]).toBeDefined();
      expect(statusLabels[status]).toBeDefined();
      expect(typeof statusColors[status]).toBe('string');
      expect(typeof statusLabels[status]).toBe('string');
    });
  });
});
