// Iconos de categoría. El nombre viene de categories.icon en la base de datos.
// Un icono desconocido usa "pin", así el mapa nunca queda sin marcador.
export const ICON_PATHS: Record<string, string> = {
  utensils: "M7 3v18M4 3v5a3 3 0 006 0V3M17 21V3c-3 2-3 8 0 10",
  coffee: "M4 9h13v6a5 5 0 01-5 5H9a5 5 0 01-5-5zM17 11h1a3 3 0 010 6h-1M8 3v3M12 3v3",
  wine: "M4 4h16l-8 9zM12 13v7M8 20h8",
  "andean-diamond": "M12 3l9 9-9 9-9-9zM12 8l4 4-4 4-4-4z",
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
