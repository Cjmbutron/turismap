"use client";

import dynamic from "next/dynamic";

// Único punto donde se elige el proveedor de mapa. Leaflet necesita el navegador (sin SSR).
const MapView = dynamic(() => import("./providers/leaflet/LeafletMap"), {
  ssr: false,
  loading: () => <div className="h-full w-full animate-pulse bg-[#ece9e3]" aria-hidden="true" />,
});

export default MapView;
