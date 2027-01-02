/**
 * Emblemas dos apps (viewBox 0 0 96 96): "a" é a forma principal (fill-rule evenodd) e "b" o detalhe,
 * pintado em um tom secundário. Procurados pelo nome do app; quem não tem emblema mostra as iniciais.
 */
export type Emblem = { a: string; b: string };

/** Círculo como path (dois arcos), para compor emblemas com furos via evenodd. */
const circle = (x: number, y: number, r: number) =>
  `M${x - r} ${y}a${r} ${r} 0 1 0 ${2 * r} 0a${r} ${r} 0 1 0 ${-2 * r} 0Z`;

const EMBLEMS: Record<string, Emblem> = {
  aphrodite: {
    a: "M0 30A24 24 0 0 1 48 30V90A48 60 0 0 1 0 30Z",
    b: "M48 30A24 24 0 0 1 96 30A48 60 0 0 1 48 90Z",
  },
  apollo: { a: "M24 72A24 24 0 0 1 72 72ZM0 80H96V92H0Z", b: "M0 72A48 48 0 0 1 96 72H84A36 36 0 0 0 12 72Z" },
  ares: { a: circle(48, 48, 46) + "M48 16L78 76H62L48 46L34 76H18Z", b: "" },
  artemis: { a: "M84.5 23.4A44 44 0 1 0 84.5 72.6A32 32 0 1 1 84.5 23.4Z", b: "M42 45H76V35L95 48L76 61V51H42Z" },
  athena: {
    a:
      circle(24, 30, 24) +
      circle(24, 30, 14) +
      circle(24, 30, 7) +
      circle(72, 30, 24) +
      circle(72, 30, 14) +
      circle(72, 30, 7) +
      "M48 42L57 54L48 68L39 54Z",
    b: "M0 60H32L48 80L64 60H96A48 34 0 0 1 0 60Z",
  },
  demeter: {
    a: "M48 0A16 16 0 0 1 48 20A16 16 0 0 1 48 0ZM46 46A24 24 0 0 1 22 22H46ZM74 22A24 24 0 0 1 50 46V22ZM46 92A24 24 0 0 1 22 68H46ZM74 68A24 24 0 0 1 50 92V68Z",
    b: "M46 69A24 24 0 0 1 22 45H46ZM74 45A24 24 0 0 1 50 69V45Z",
  },
  dionysus: {
    a: "M48 20V0H70A22 20 0 0 1 48 20Z" + circle(20, 36, 13) + circle(76, 36, 13) + circle(34, 60, 13) + circle(48, 83, 13),
    b: circle(48, 36, 13) + circle(62, 60, 13),
  },
  hephaestus: {
    a: "M2 30H94V46H72A20 20 0 0 0 60 64V74H78V88H18V74H36V64A20 20 0 0 0 24 46A22 16 0 0 1 2 30Z",
    b: "M48 2A24 24 0 0 1 72 24H48ZM44 24H26A18 18 0 0 1 44 6Z",
  },
  hera: { a: "M4 74V22A22 30 0 0 0 48 22A22 30 0 0 0 92 22V74Z" + circle(48, 10, 7), b: "M4 80H92V92H4Z" },
  hermes: { a: "M4 8H94A28 28 0 0 1 66 36H4ZM4 68H52A22 22 0 0 1 30 90H4Z", b: "M4 40H74A24 24 0 0 1 50 64H4Z" },
  poseidon: {
    a: "M8 6H20V32A28 28 0 0 0 76 32V6H88V32A40 40 0 0 1 54 71.5V94H42V71.5A40 40 0 0 1 8 32Z",
    b: "M42 6H54V59H42Z",
  },
  zeus: { a: "M62 0L14 54H42L32 96L82 38H54Z", b: "" },
};

export function emblemFor(name: string): Emblem | null {
  return EMBLEMS[name.trim().toLowerCase()] ?? null;
}
