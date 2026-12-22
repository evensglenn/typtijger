import { describe, expect, it } from 'vitest';
import { pathLine, pathPoints } from '../src/path';

describe('junglepad', () => {
  it('slingert heen en weer en blijft binnen het scherm', () => {
    const points = pathPoints([4, 5]);
    expect(points).toHaveLength(9);
    expect(points[0].x).toBeLessThan(points[3].x);
    expect(points[4].x).toBeGreaterThan(points[8].x);
    // Het einde van een rij ligt vlak boven het begin van de volgende
    expect(Math.abs(points[3].x - points[4].x)).toBeLessThan(10);
    expect(points.every(point => point.x >= 10 && point.x <= 90)).toBe(true);
  });

  it('tekent één doorlopende lijn door alle punten', () => {
    const line = pathLine(pathPoints([4, 5]));
    expect(line.match(/M/g)).toHaveLength(1);
    expect(line.match(/C/g)).toHaveLength(8);
  });
});
