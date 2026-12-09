"use client";

import dynamic from "next/dynamic";

const CoordinatePicker = dynamic(() => import("./providers/leaflet/LeafletPicker"), {
  ssr: false,
  loading: () => <div className="h-72 w-full animate-pulse rounded-xl bg-[#ece9e3]" aria-hidden="true" />,
});

export default CoordinatePicker;
