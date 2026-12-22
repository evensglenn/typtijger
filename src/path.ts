// Vorm van het junglepad: rijen die heen en weer slingeren, van boven naar beneden.
// x in procent van de breedte, y in pixels, zodat het pad op elk scherm past.

export const ROW_HEIGHT = 132;
const TOP = 62;

export interface PathPoint {
  x: number;
  y: number;
}

/** Plaats van elke stap. `rows`: hoeveel stappen er op elke rij staan. */
export function pathPoints(rows: number[]): PathPoint[] {
  return rows.flatMap((count, row) =>
    Array.from({ length: count }, (_, i) => {
      const x = ((i + 0.5) / count) * 100;
      return {
        x: row % 2 === 0 ? x : 100 - x,
        // Lichte golf, zodat het een pad is en geen tabel
        y: TOP + row * ROW_HEIGHT + (i % 2 === 0 ? 6 : -6),
      };
    }),
  );
}

/** SVG-lijn door de eerste punten, met een ruime bocht aan het einde van elke rij */
export function pathLine(points: PathPoint[]): string {
  return points.map((point, i) => {
    if (i === 0) return `M ${point.x} ${point.y}`;
    const from = points[i - 1];
    if (point.y - from.y > ROW_HEIGHT / 2) {
      const edge = point.x > 50 ? 103 : -3;
      return `C ${edge} ${from.y}, ${edge} ${point.y}, ${point.x} ${point.y}`;
    }
    const middle = (from.x + point.x) / 2;
    return `C ${middle} ${from.y}, ${middle} ${point.y}, ${point.x} ${point.y}`;
  }).join(' ');
}
