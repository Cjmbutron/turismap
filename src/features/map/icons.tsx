// Iconos de categoría. El nombre viene de categories.icon en la base de datos.
// Un icono desconocido usa "pin", así el mapa nunca queda sin marcador.
export const ICON_PATHS: Record<string, string> = {
  utensils: "M7 3v18M4 3v5a3 3 0 006 0V3M17 21V3c-3 2-3 8 0 10",
  coffee: "M4 9h13v6a5 5 0 01-5 5H9a5 5 0 01-5-5zM17 11h1a3 3 0 010 6h-1M8 3v3M12 3v3",
  wine: "M4 4h16l-8 9zM12 13v7M8 20h8",
  "andean-diamond": "M12 3l9 9-9 9-9-9zM12 8l4 4-4 4-4-4z",
  bed: "M3 7v11M21 18v-5a3 3 0 00-3-3h-8v4M3 15h18M7 11a1 1 0 100-.01",
  bike: "M2 17.5a3.5 3.5 0 107 0 3.5 3.5 0 10-7 0M15 17.5a3.5 3.5 0 107 0 3.5 3.5 0 10-7 0M12 17.5V14l-3-3 4-3 2 3h2M15 5h.01",
  dumbbell: "M6.5 6.5v11M17.5 6.5v11M3 9v6M21 9v6M6.5 12h11",
  walk: "M13 4.5a1 1 0 100-.01M10 21l2-6 3 2v4M8 12l3-3 3 1 2 3 3 1M12 15l-1-6",
  car: "M3 13l2-5a2 2 0 011.9-1.5h10.2A2 2 0 0119 8l2 5v5H3zM3 13h18M7 16h.01M17 16h.01",
  bag: "M5 8h14l-1 12H6zM9 8V6a3 3 0 016 0v2",
  pin: "M12 21s-6-5.5-6-10a6 6 0 1112 0c0 4.5-6 10-6 10zM12 8v6",
};

export const iconPath = (name: string) => ICON_PATHS[name] ?? ICON_PATHS.pin;

export function CategoryIcon({ name, size = 18 }: { name: string; size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d={iconPath(name)} />
    </svg>
  );
}
