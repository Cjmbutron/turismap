// Contrato del mapa, independiente del proveedor. El resto de la aplicación solo
// conoce estos tipos; para cambiar de Leaflet a otra librería se reemplaza la
// carpeta providers/ sin tocar pantallas.
/** Resultado de pedir la ubicación del visitante. "far": está fuera de La Paz y El Alto. */
export type LocationStatus = "searching" | "found" | "far" | "denied" | "unavailable";

export type MapMarker = {
  id: string;
  lat: number;
  lng: number;
  label: string;
  color: string;
  icon: string;
};

export type MapHandle = {
  zoomIn: () => void;
  zoomOut: () => void;
  /** Centra el mapa en la ubicación del visitante (pide permiso solo al llamarse) e informa el resultado. */
  locate: () => void;
  /** Vuelve a encuadrar todos los marcadores visibles. */
  reset: () => void;
};

export type MapViewProps = {
  markers: MapMarker[];
  selectedId: string | null;
  /** keyboard = true cuando se eligió con Enter o Espacio (para mover el foco a la vista previa) */
  onSelect: (id: string | null, opts?: { keyboard?: boolean }) => void;
  onLocationStatus?: (status: LocationStatus) => void;
  ref?: React.Ref<MapHandle>;
};

export const DEFAULT_CENTER: [number, number] = [-16.495, -68.133];
export const DEFAULT_ZOOM = 13;

export const mapConfig = {
  tileUrl: process.env.NEXT_PUBLIC_MAP_TILE_URL ?? "https://tile.openstreetmap.org/{z}/{x}/{y}.png",
  attribution: process.env.NEXT_PUBLIC_MAP_ATTRIBUTION ?? "© OpenStreetMap contributors",
};

// Selector de coordenadas del panel (mismo principio: independiente del proveedor)
export type CoordinatePickerProps = {
  lat: number | null;
  lng: number | null;
  onChange: (lat: number, lng: number) => void;
};
