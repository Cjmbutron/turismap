# Pruebas automáticas de TURISMAP

Se ejecutan contra un servidor en marcha, preferiblemente con datos demo:

```bash
NEXT_PUBLIC_DEMO_DATA=true npm run build && npm start        # en una terminal
npm i --no-save playwright axe-core && npx playwright install chromium   # una sola vez
BASE_URL=http://localhost:3000 node qa/accesibilidad.js     # axe: WCAG 2.2 AA en 6 páginas × 2 tamaños
BASE_URL=http://localhost:3000 node qa/teclado.js           # Enter/Espacio/Escape en marcadores y vista previa
BASE_URL=http://localhost:3000 node qa/ubicacion.js         # ubicación: en La Paz, lejos y denegada
```

Base de datos (RLS): `supabase/tests/rls_test.sql` en una base PostgreSQL vacía (27 pruebas).
Los scripts de `qa/` no se instalan con el proyecto: son herramientas de revisión.
