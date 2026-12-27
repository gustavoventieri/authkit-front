const CELL = 64;

type Corner = "tl" | "tr" | "br" | "bl";

// Grade 3x3 que se repete: cada célula tem um quarto de círculo virado para um canto
const CELLS: ReadonlyArray<{ corner: Corner; opacity: number }> = [
  { corner: "tl", opacity: 0.8 },
  { corner: "br", opacity: 0.35 },
  { corner: "tr", opacity: 0.55 },
  { corner: "bl", opacity: 0.35 },
  { corner: "tr", opacity: 0.8 },
  { corner: "br", opacity: 0.55 },
  { corner: "br", opacity: 0.55 },
  { corner: "tl", opacity: 0.35 },
  { corner: "bl", opacity: 0.8 },
];

function quarter(x: number, y: number, corner: Corner) {
  const s = CELL;
  switch (corner) {
    case "tl":
      return `M${x},${y} H${x + s} A${s},${s} 0 0 1 ${x},${y + s} Z`;
    case "tr":
      return `M${x + s},${y} V${y + s} A${s},${s} 0 0 1 ${x},${y} Z`;
    case "br":
      return `M${x + s},${y + s} H${x} A${s},${s} 0 0 1 ${x + s},${y} Z`;
    case "bl":
      return `M${x},${y + s} V${y} A${s},${s} 0 0 1 ${x + s},${y + s} Z`;
  }
}

/** Alternativa ao AuthPattern: quartos de círculo em tons de bordô. */
export function AuthPatternArcs({ className }: { className?: string }) {
  const size = CELL * 3;
  return (
    <svg aria-hidden="true" className={className} xmlns="http://www.w3.org/2000/svg">
      <defs>
        <pattern id="auth-pattern-arcs" width={size} height={size} patternUnits="userSpaceOnUse">
          <g fill="var(--primary)">
            {CELLS.map((cell, index) => {
              const x = (index % 3) * CELL;
              const y = Math.floor(index / 3) * CELL;
              return <path key={index} d={quarter(x, y, cell.corner)} opacity={cell.opacity} />;
            })}
            <circle cx={CELL * 1.5} cy={CELL * 1.5} r={8} opacity={0.9} />
          </g>
        </pattern>
      </defs>
      <rect width="100%" height="100%" fill="url(#auth-pattern-arcs)" />
    </svg>
  );
}
