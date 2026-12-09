import type { Metadata } from "next";
import "../globals.css";

export const metadata: Metadata = {
  title: "TURISMAP · Administración",
  robots: { index: false, follow: false },
};

export default function AdminRoot({ children }: { children: React.ReactNode }) {
  return (
    <html lang="es">
      <body>{children}</body>
    </html>
  );
}
