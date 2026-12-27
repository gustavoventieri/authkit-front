const TILE = 120;
const ARM = 24;
const CORNERS = [
  [0, 0],
  [TILE, 0],
  [0, TILE],
  [TILE, TILE],
] as const;
const EDGES = [
  [TILE / 2, 0],
  [TILE / 2, TILE],
  [0, TILE / 2],
  [TILE, TILE / 2],
] as const;

function pinwheel(cx: number, cy: number) {
  return [
    { points: `${cx},${cy} ${cx - ARM},${cy - ARM} ${cx},${cy - ARM}`, opacity: 0.75 },
    { points: `${cx},${cy} ${cx + ARM},${cy - ARM} ${cx + ARM},${cy}`, opacity: 0.4 },
    { points: `${cx},${cy} ${cx + ARM},${cy + ARM} ${cx},${cy + ARM}`, opacity: 0.75 },
    { points: `${cx},${cy} ${cx - ARM},${cy + ARM} ${cx - ARM},${cy}`, opacity: 0.4 },
  ];
}

/** Padrão geométrico em tons de bordô; formas nas bordas do bloco se completam com os vizinhos. */
export function AuthPattern({ className }: { className?: string }) {
  return (
    <svg aria-hidden="true" className={className} xmlns="http://www.w3.org/2000/svg">
      <defs>
        <pattern id="auth-pattern" width={TILE} height={TILE} patternUnits="userSpaceOnUse">
          <g fill="var(--primary)">
            <polygon points="60,44 76,60 60,76 44,60" opacity={0.9} />
            {CORNERS.map(([x, y]) => (
              <g key={`${x}-${y}`}>
                <rect x={x - 16} y={y - 6} width={32} height={12} opacity={0.3} />
                <rect x={x - 6} y={y - 16} width={12} height={32} opacity={0.3} />
                <rect x={x - 6} y={y - 6} width={12} height={12} opacity={0.6} />
              </g>
            ))}
            {EDGES.flatMap(([x, y]) =>
              pinwheel(x, y).map((triangle, index) => (
                <polygon key={`${x}-${y}-${index}`} points={triangle.points} opacity={triangle.opacity} />
              )),
            )}
          </g>
        </pattern>
      </defs>
      <rect width="100%" height="100%" fill="url(#auth-pattern)" />
    </svg>
  );
}
