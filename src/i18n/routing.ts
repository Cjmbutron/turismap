import { defineRouting } from "next-intl/routing";

// Para agregar un idioma: sumarlo aquí, crear messages/<codigo>.json
// y cargar sus traducciones en las tablas *_translations.
export const routing = defineRouting({
  locales: ["es", "en"],
  defaultLocale: "es",
});

export type Locale = (typeof routing.locales)[number];
