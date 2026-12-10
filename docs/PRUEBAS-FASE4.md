# TURISMAP · Informe de pruebas · Fase 4

Fecha: 2026-12-10 · Versión probada: entregable 6 + correcciones de esta fase · Entorno: Chromium (Playwright) con datos demo, sin acceso a los mosaicos de OpenStreetMap.

## Resultados

| Área | Prueba | Resultado |
|---|---|---|
| Accesibilidad | axe-core (WCAG 2.2 AA + buenas prácticas), 6 páginas × móvil y escritorio | 0 problemas en las 12 combinaciones (había 3 en el inicio; corregidos) |
| Accesibilidad | Lighthouse móvil, inicio y ficha | 100 / 100 |
| Rendimiento | Lighthouse móvil, inicio | 92 · FCP 0,8 s · LCP 0,8 s · TBT 350 ms · CLS 0 |
| Rendimiento | Lighthouse móvil, ficha | 99 · LCP 0,8 s · CLS 0 |
| Buenas prácticas | Lighthouse | 96 (el descuento es la consola: mosaicos bloqueados en el entorno de pruebas) |
| Pantallas | Sin desborde horizontal en 320, 360, 390, 768, 1024 y 1440 px (inicio, ficha, login) | Aprobado |
| Táctil | Todos los controles del inicio miden ≥ 44 × 44 px | Aprobado |
| Teclado | Orden de Tab lógico; foco visible; Enter y Espacio abren el lugar; Escape y botón cierran | Aprobado (había 1 fallo; corregido) |
| Ubicación | En La Paz, lejos de la ciudad, permiso denegado | Aprobado |
| Idiomas | 47 claves en ES y 47 en EN, sin textos sin traducir | Aprobado |
| Seguridad | 5 rutas del panel sin sesión redirigen al login; todas las acciones de servidor exigen rol | Aprobado |
| Seguridad | Pruebas de permisos de la base de datos (RLS) | 27 de 27 |
| Seguridad | Sin claves secretas en el código ni en el navegador; `npm audit` | 0 vulnerabilidades |
| Seguridad | Cabeceras HTTP | Añadidas (ver abajo) |
| Fotos | Subida simulada de 2 PNG de 8 MB | Salen como WebP ≈ 500 KB a 1600 px; rechaza archivos que no son imagen |

## Problemas encontrados y corregidos

1. Selector de idioma: el nombre accesible ("Español") no contenía el texto visible ("ES"). Ahora es "ES, Español".
2. El inicio no tenía región principal (`<main>`).
3. Enlace de atribución del mapa con contraste insuficiente (2,55:1). Ahora usa un azul más oscuro y subrayado.
4. **Teclado:** Enter sobre un marcador no abría la vista previa. Ahora funcionan Enter y Espacio, el foco pasa a la vista previa y Escape la cierra. Se añadió un botón "Cerrar vista previa".
5. Cabeceras de seguridad (`nosniff`, política de referencia, `X-Frame-Options`, permisos del navegador) y se ocultó `X-Powered-By`.

## Pendiente o con riesgo

| Tema | Detalle | Cuándo |
|---|---|---|
| SEO | Canonical, datos estructurados, vista al compartir: se dejó para después a pedido del propietario. Lighthouse marca la canonical porque `NEXT_PUBLIC_SITE_URL` no estaba definido en las pruebas. | Fase 5 / T14 |
| CSP | No hay Content-Security-Policy; Leaflet usa estilos en línea. | Fase 5 |
| ESLint | No hay ESLint configurado; solo TypeScript estricto. | Opcional |
| Mosaicos del mapa | OpenStreetMap no tiene garantía de servicio ni permite tráfico comercial intensivo. | Antes de los QR |
| Panel con Supabase real | Guardar lugares, categorías, publicar desde Pendientes y subir fotos se probaron con la API simulada, no con tu proyecto. | En cuanto pruebes en producción |
| Inicio de sesión | Sin límite de intentos propio; depende de los límites de Supabase Auth. | Revisar en Supabase |

## Pruebas manuales recomendadas en dispositivos reales

Marca cada una cuando la hagas.

- [ ] Android con Chrome: abrir `/es`, tocar un pin, "Cómo llegar" abre Google Maps con el destino.
- [ ] iPhone con Safari: lo mismo, y permitir y negar la ubicación.
- [ ] Mi ubicación dentro de La Paz y de El Alto (precisión y rapidez con GPS real).
- [ ] Conexión lenta (3G o datos móviles débiles): el mapa carga y la lista se puede usar.
- [ ] Mapa con mosaicos reales: los pines caen sobre la calle correcta (verifica 5 lugares conocidos).
- [ ] Escanear el QR del mapa impreso con tres teléfonos distintos.
- [ ] Panel: crear un lugar, subir una foto desde el celular, publicarlo y verlo en el sitio.
- [ ] Panel: entrar con un usuario "editor" y comprobar que no ve Categorías.
- [ ] Lector de pantalla (TalkBack o VoiceOver): recorrer el inicio y una ficha.
